import * as cheerio from "cheerio";
import { CrawlResult } from "@/types/seo";

export interface CompetitorAnalysis {
  url: string;
  title: string;
  keywords: string[];
  headings: string[];
  topics: string[];
  wordCount: number;
}

export interface ContentGap {
  topic: string;
  foundIn: string[]; // competitor URLs that cover this topic
  missingFrom: string; // user's site
  priority: "high" | "medium" | "low";
  suggestedTitle: string;
  suggestedKeywords: string[];
}

export interface ContentGapResult {
  userSite: {
    url: string;
    topics: string[];
    keywords: string[];
  };
  competitors: CompetitorAnalysis[];
  gaps: ContentGap[];
}

export async function analyzeCompetitor(url: string): Promise<CompetitorAnalysis> {
  if (!url.startsWith("http")) {
    url = "https://" + url;
  }

  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; SEOBot/1.0; +https://seo-bot.vercel.app)",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(15000),
  });

  const html = await response.text();
  const $ = cheerio.load(html);

  const title = $("title").text().trim();

  // Extract all headings as topics
  const headings: string[] = [];
  $("h1, h2, h3").each((_, el) => {
    const text = $(el).text().trim();
    if (text.length > 3 && text.length < 200) {
      headings.push(text);
    }
  });

  // Extract keywords from content
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;
  const keywords = extractTopKeywords(bodyText);

  // Extract topics from headings and meta
  const metaDesc = $('meta[name="description"]').attr("content") || "";
  const topics = extractTopics(headings, metaDesc, title);

  return {
    url,
    title,
    keywords,
    headings,
    topics,
    wordCount,
  };
}

export function findContentGaps(
  userCrawl: CrawlResult,
  competitors: CompetitorAnalysis[]
): ContentGap[] {
  const gaps: ContentGap[] = [];

  // Extract user's topics
  const userTopics = new Set<string>();
  const userKeywords = new Set<string>();

  [...userCrawl.headings.h1, ...userCrawl.headings.h2, ...userCrawl.headings.h3].forEach((h) => {
    extractTopics([h], "", "").forEach((t) => userTopics.add(t.toLowerCase()));
  });

  const userText = [
    userCrawl.title,
    userCrawl.metaDescription,
    ...userCrawl.headings.h1,
    ...userCrawl.headings.h2,
  ].join(" ");
  extractTopKeywords(userText).forEach((k) => userKeywords.add(k.toLowerCase()));

  // Find topics covered by competitors but not by user
  const competitorTopicMap = new Map<string, string[]>();

  competitors.forEach((comp) => {
    comp.topics.forEach((topic) => {
      const normalized = topic.toLowerCase();
      // Check if user covers this topic
      const userCovers = [...userTopics].some(
        (ut) => ut.includes(normalized) || normalized.includes(ut)
      );

      if (!userCovers) {
        if (!competitorTopicMap.has(normalized)) {
          competitorTopicMap.set(normalized, []);
        }
        competitorTopicMap.get(normalized)!.push(comp.url);
      }
    });

    // Also check keywords
    comp.keywords.forEach((keyword) => {
      const normalized = keyword.toLowerCase();
      if (!userKeywords.has(normalized) && keyword.split(" ").length >= 2) {
        if (!competitorTopicMap.has(normalized)) {
          competitorTopicMap.set(normalized, []);
        }
        if (!competitorTopicMap.get(normalized)!.includes(comp.url)) {
          competitorTopicMap.get(normalized)!.push(comp.url);
        }
      }
    });
  });

  // Convert to ContentGap array, prioritize by number of competitors covering the topic
  competitorTopicMap.forEach((urls, topic) => {
    const priority: ContentGap["priority"] =
      urls.length >= 3 ? "high" : urls.length >= 2 ? "medium" : "low";

    gaps.push({
      topic: capitalize(topic),
      foundIn: urls,
      missingFrom: userCrawl.url,
      priority,
      suggestedTitle: generateSuggestedTitle(topic, userCrawl.title),
      suggestedKeywords: generateRelatedKeywords(topic),
    });
  });

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  gaps.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return gaps.slice(0, 15);
}

function extractTopKeywords(text: string): string[] {
  const stopWords = new Set([
    "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou", "en",
    "au", "aux", "ce", "ces", "est", "sont", "a", "à", "avec", "pour",
    "par", "sur", "dans", "qui", "que", "ne", "pas", "plus", "se", "son",
    "sa", "ses", "nous", "vous", "ils", "elles", "leur", "mon", "ma",
    "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of",
    "with", "by", "is", "are", "was", "were", "be", "been", "has", "have",
    "it", "its", "this", "that", "from", "as", "but", "not", "your", "our",
    "all", "can", "will", "just", "more", "also", "than", "other", "into",
    "could", "would", "should", "about", "been", "each", "which", "their",
    "there", "when", "how", "what", "where", "who", "why",
  ]);

  const words = text
    .toLowerCase()
    .replace(/[^\w\sàâäéèêëïîôùûüç'-]/gi, "")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));

  // Count frequency
  const freq = new Map<string, number>();
  words.forEach((w) => freq.set(w, (freq.get(w) || 0) + 1));

  // Get bigrams
  for (let i = 0; i < words.length - 1; i++) {
    const bigram = `${words[i]} ${words[i + 1]}`;
    freq.set(bigram, (freq.get(bigram) || 0) + 1);
  }

  // Sort by frequency and return top
  return [...freq.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);
}

function extractTopics(headings: string[], metaDesc: string, title: string): string[] {
  const topics: string[] = [];

  // From headings
  headings.forEach((h) => {
    const cleaned = h.replace(/[^\w\sàâäéèêëïîôùûüç'-]/gi, "").trim();
    if (cleaned.length > 5 && cleaned.length < 100) {
      topics.push(cleaned);
    }
  });

  // From title segments
  if (title) {
    title.split(/[|\-–—]/).forEach((segment) => {
      const trimmed = segment.trim();
      if (trimmed.length > 5) {
        topics.push(trimmed);
      }
    });
  }

  return [...new Set(topics)];
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateSuggestedTitle(topic: string, siteTitle: string): string {
  const brand = siteTitle.split(/[|\-–—]/).pop()?.trim() || "";
  const capitalizedTopic = capitalize(topic);
  const templates = [
    `${capitalizedTopic} : Guide Complet`,
    `Tout Savoir sur ${capitalizedTopic}`,
    `${capitalizedTopic} - Conseils et Bonnes Pratiques`,
  ];
  const title = templates[Math.floor(Math.random() * templates.length)];
  return brand ? `${title} | ${brand}` : title;
}

function generateRelatedKeywords(topic: string): string[] {
  const words = topic.split(" ");
  const keywords = [topic];

  if (words.length >= 2) {
    keywords.push(`${topic} guide`);
    keywords.push(`meilleur ${topic}`);
    keywords.push(`comment ${topic}`);
  }
  if (words.length === 1) {
    keywords.push(`${topic} définition`);
    keywords.push(`${topic} exemple`);
    keywords.push(`${topic} avis`);
  }

  return keywords;
}
