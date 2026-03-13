import { CrawlResult, KeywordSuggestion } from "@/types/seo";

export function extractKeywords(crawl: CrawlResult): KeywordSuggestion[] {
  const keywords: KeywordSuggestion[] = [];
  const seen = new Set<string>();

  // Extract from title
  if (crawl.title) {
    const titleWords = extractMeaningfulPhrases(crawl.title);
    titleWords.forEach((phrase) => {
      if (!seen.has(phrase.toLowerCase())) {
        seen.add(phrase.toLowerCase());
        keywords.push({
          keyword: phrase,
          relevance: 95,
          difficulty: "medium",
          searchVolume: "medium",
          type: phrase.split(" ").length > 2 ? "long-tail" : "short-tail",
        });
      }
    });
  }

  // Extract from meta description
  if (crawl.metaDescription) {
    const metaPhrases = extractMeaningfulPhrases(crawl.metaDescription);
    metaPhrases.forEach((phrase) => {
      if (!seen.has(phrase.toLowerCase())) {
        seen.add(phrase.toLowerCase());
        keywords.push({
          keyword: phrase,
          relevance: 80,
          difficulty: "medium",
          searchVolume: "medium",
          type: phrase.split(" ").length > 2 ? "long-tail" : "short-tail",
        });
      }
    });
  }

  // Extract from H1
  crawl.headings.h1.forEach((h1) => {
    const phrases = extractMeaningfulPhrases(h1);
    phrases.forEach((phrase) => {
      if (!seen.has(phrase.toLowerCase())) {
        seen.add(phrase.toLowerCase());
        keywords.push({
          keyword: phrase,
          relevance: 90,
          difficulty: "medium",
          searchVolume: "medium",
          type: phrase.split(" ").length > 2 ? "long-tail" : "short-tail",
        });
      }
    });
  });

  // Extract from H2s
  crawl.headings.h2.forEach((h2) => {
    const phrases = extractMeaningfulPhrases(h2);
    phrases.forEach((phrase) => {
      if (!seen.has(phrase.toLowerCase())) {
        seen.add(phrase.toLowerCase());
        keywords.push({
          keyword: phrase,
          relevance: 70,
          difficulty: "easy",
          searchVolume: "low",
          type: phrase.split(" ").length > 2 ? "long-tail" : "short-tail",
        });
      }
    });
  });

  // Extract from meta keywords if available
  if (crawl.metaKeywords) {
    crawl.metaKeywords.split(",").forEach((kw) => {
      const trimmed = kw.trim();
      if (trimmed && !seen.has(trimmed.toLowerCase())) {
        seen.add(trimmed.toLowerCase());
        keywords.push({
          keyword: trimmed,
          relevance: 85,
          difficulty: "medium",
          searchVolume: "medium",
          type: trimmed.split(" ").length > 2 ? "long-tail" : "short-tail",
        });
      }
    });
  }

  // Sort by relevance
  keywords.sort((a, b) => b.relevance - a.relevance);

  return keywords.slice(0, 20);
}

function extractMeaningfulPhrases(text: string): string[] {
  const stopWords = new Set([
    "le", "la", "les", "de", "du", "des", "un", "une", "et", "ou", "en",
    "au", "aux", "ce", "ces", "est", "sont", "a", "à", "avec", "pour",
    "par", "sur", "dans", "qui", "que", "ne", "pas", "plus", "se", "son",
    "sa", "ses", "nous", "vous", "ils", "elles", "leur", "mon", "ma",
    "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of",
    "with", "by", "is", "are", "was", "were", "be", "been", "has", "have",
    "it", "its", "this", "that", "from", "as", "but", "not", "your", "our",
    "|", "-", "–", "—",
  ]);

  // Clean and split text
  const words = text
    .replace(/[|–—]/g, " ")
    .replace(/[^\w\sàâäéèêëïîôùûüç'-]/gi, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w.toLowerCase()));

  const phrases: string[] = [];

  // Single meaningful words
  words.forEach((word) => {
    if (word.length > 3) {
      phrases.push(word);
    }
  });

  // 2-word combinations
  for (let i = 0; i < words.length - 1; i++) {
    phrases.push(`${words[i]} ${words[i + 1]}`);
  }

  // 3-word combinations (long tail)
  for (let i = 0; i < words.length - 2; i++) {
    phrases.push(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
  }

  return [...new Set(phrases)];
}
