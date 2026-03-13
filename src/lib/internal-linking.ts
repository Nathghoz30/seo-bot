import * as cheerio from "cheerio";

export interface InternalPage {
  url: string;
  title: string;
  headings: string[];
  keywords: string[];
}

export interface LinkSuggestion {
  fromPage: string;
  toPage: string;
  anchorText: string;
  context: string; // Where to add the link
  htmlCode: string;
  priority: "high" | "medium" | "low";
  reason: string;
}

export interface InternalLinkingResult {
  pages: InternalPage[];
  existingLinks: { from: string; to: string; anchor: string }[];
  suggestions: LinkSuggestion[];
  orphanPages: string[]; // Pages with no internal links pointing to them
}

export async function analyzeInternalLinking(
  baseUrl: string
): Promise<InternalLinkingResult> {
  if (!baseUrl.startsWith("http")) {
    baseUrl = "https://" + baseUrl;
  }

  const parsedBase = new URL(baseUrl);
  const origin = parsedBase.origin;

  // Step 1: Crawl the main page and discover internal links
  const discoveredUrls = new Set<string>([baseUrl]);
  const pages: InternalPage[] = [];
  const existingLinks: { from: string; to: string; anchor: string }[] = [];

  // Crawl main page first
  const mainPageData = await crawlPage(baseUrl, origin);
  if (mainPageData) {
    pages.push(mainPageData.page);
    mainPageData.links.forEach((link) => {
      existingLinks.push(link);
      if (link.to.startsWith(origin)) {
        discoveredUrls.add(link.to);
      }
    });
  }

  // Crawl discovered pages (limit to 10 to avoid abuse)
  const pagesToCrawl = [...discoveredUrls].filter((u) => u !== baseUrl).slice(0, 9);

  const crawlResults = await Promise.allSettled(
    pagesToCrawl.map((url) => crawlPage(url, origin))
  );

  crawlResults.forEach((result) => {
    if (result.status === "fulfilled" && result.value) {
      pages.push(result.value.page);
      result.value.links.forEach((link) => {
        existingLinks.push(link);
      });
    }
  });

  // Step 2: Find orphan pages (no incoming internal links)
  const linkedToPages = new Set(existingLinks.map((l) => normalizeUrl(l.to)));
  const orphanPages = pages
    .filter((p) => !linkedToPages.has(normalizeUrl(p.url)) && p.url !== baseUrl)
    .map((p) => p.url);

  // Step 3: Generate link suggestions
  const suggestions = generateLinkSuggestions(pages, existingLinks, origin);

  return {
    pages,
    existingLinks,
    suggestions,
    orphanPages,
  };
}

async function crawlPage(
  url: string,
  origin: string
): Promise<{
  page: InternalPage;
  links: { from: string; to: string; anchor: string }[];
} | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; SEOBot/1.0; +https://seo-bot.vercel.app)",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return null;

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $("title").text().trim();

    const headings: string[] = [];
    $("h1, h2, h3").each((_, el) => {
      const text = $(el).text().trim();
      if (text.length > 3) headings.push(text);
    });

    // Extract keywords from headings and title
    const keywords = extractPageKeywords(title, headings);

    // Extract internal links
    const links: { from: string; to: string; anchor: string }[] = [];
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href") || "";
      const anchor = $(el).text().trim();
      let absoluteUrl = "";

      try {
        if (href.startsWith("/")) {
          absoluteUrl = origin + href;
        } else if (href.startsWith(origin)) {
          absoluteUrl = href;
        } else {
          return; // Skip external links
        }

        if (absoluteUrl && anchor) {
          links.push({ from: url, to: absoluteUrl, anchor });
        }
      } catch {
        // Invalid URL, skip
      }
    });

    return {
      page: { url, title, headings, keywords },
      links,
    };
  } catch {
    return null;
  }
}

function generateLinkSuggestions(
  pages: InternalPage[],
  existingLinks: { from: string; to: string; anchor: string }[],
  origin: string
): LinkSuggestion[] {
  const suggestions: LinkSuggestion[] = [];
  const existingPairs = new Set(
    existingLinks.map((l) => `${normalizeUrl(l.from)}|${normalizeUrl(l.to)}`)
  );

  for (const sourcePage of pages) {
    for (const targetPage of pages) {
      if (sourcePage.url === targetPage.url) continue;

      const pairKey = `${normalizeUrl(sourcePage.url)}|${normalizeUrl(targetPage.url)}`;
      if (existingPairs.has(pairKey)) continue;

      // Check if source page mentions topics related to target page
      const relevance = calculateRelevance(sourcePage, targetPage);

      if (relevance.score > 0.3) {
        const anchorText = generateAnchorText(targetPage);
        suggestions.push({
          fromPage: sourcePage.url,
          toPage: targetPage.url,
          anchorText,
          context: `Dans la page "${sourcePage.title}", ajoutez un lien vers "${targetPage.title}"`,
          htmlCode: `<a href="${targetPage.url.replace(origin, "")}" title="${targetPage.title}">${anchorText}</a>`,
          priority: relevance.score > 0.7 ? "high" : relevance.score > 0.5 ? "medium" : "low",
          reason: relevance.reason,
        });
      }
    }
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  suggestions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return suggestions.slice(0, 15);
}

function calculateRelevance(
  source: InternalPage,
  target: InternalPage
): { score: number; reason: string } {
  let score = 0;
  const reasons: string[] = [];

  // Check keyword overlap
  const sourceKeywords = new Set(source.keywords.map((k) => k.toLowerCase()));
  const targetKeywords = target.keywords.map((k) => k.toLowerCase());

  const commonKeywords = targetKeywords.filter((k) => sourceKeywords.has(k));
  if (commonKeywords.length > 0) {
    score += 0.3 + commonKeywords.length * 0.1;
    reasons.push(`Mots-clés communs : ${commonKeywords.join(", ")}`);
  }

  // Check heading relevance
  const sourceHeadingText = source.headings.join(" ").toLowerCase();
  for (const keyword of target.keywords) {
    if (sourceHeadingText.includes(keyword.toLowerCase())) {
      score += 0.2;
      reasons.push(`Le heading source mentionne "${keyword}"`);
      break;
    }
  }

  // Check title relevance
  const sourceTitleWords = source.title.toLowerCase().split(/\s+/);
  const targetTitleWords = target.title.toLowerCase().split(/\s+/);
  const commonTitleWords = sourceTitleWords.filter(
    (w) => w.length > 4 && targetTitleWords.includes(w)
  );
  if (commonTitleWords.length > 0) {
    score += 0.2;
    reasons.push(`Titres liés thématiquement`);
  }

  // All pages should at least be loosely linked (base relevance for same site)
  score += 0.1;

  return {
    score: Math.min(score, 1),
    reason: reasons.length > 0 ? reasons.join(". ") : "Pages du même site",
  };
}

function generateAnchorText(page: InternalPage): string {
  // Use the most descriptive heading or title
  if (page.headings.length > 0) {
    const h1 = page.headings[0];
    if (h1.length <= 60) return h1;
    return h1.slice(0, 57) + "...";
  }

  // Fallback to title
  const titleParts = page.title.split(/[|\-–—]/);
  return titleParts[0].trim();
}

function extractPageKeywords(title: string, headings: string[]): string[] {
  const stopWords = new Set([
    "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou", "en",
    "au", "aux", "ce", "est", "sont", "pour", "par", "sur", "dans",
    "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of",
    "with", "by", "is", "are",
  ]);

  const text = [title, ...headings].join(" ");
  const words = text
    .toLowerCase()
    .replace(/[^\w\sàâäéèêëïîôùûüç'-]/gi, "")
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));

  return [...new Set(words)].slice(0, 15);
}

function normalizeUrl(url: string): string {
  return url.replace(/\/+$/, "").replace(/\?.*$/, "");
}
