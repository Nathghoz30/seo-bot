import { describe, it, expect } from "vitest";
import { extractKeywords } from "@/lib/keywords";
import { CrawlResult } from "@/types/seo";

function makeCrawl(overrides: Partial<CrawlResult> = {}): CrawlResult {
  return {
    url: "https://example.com",
    title: "Agence Web Paris - Création de Sites Internet",
    metaDescription:
      "Agence web spécialisée dans la création de sites internet et le référencement naturel SEO à Paris.",
    metaKeywords: "agence web, création site, SEO, Paris",
    headings: {
      h1: ["Votre agence web à Paris"],
      h2: ["Création de sites web", "Référencement SEO", "Nos réalisations"],
      h3: [],
    },
    images: { total: 3, withAlt: 3, withoutAlt: 0, list: [] },
    links: { internal: 5, external: 2, broken: [] },
    hasRobotsTxt: true,
    hasSitemap: true,
    canonicalUrl: "https://example.com",
    ogTags: {},
    loadTime: 1200,
    wordCount: 600,
    statusCode: 200,
    ...overrides,
  };
}

describe("extractKeywords", () => {
  it("should extract keywords from the page", () => {
    const keywords = extractKeywords(makeCrawl());
    expect(keywords.length).toBeGreaterThan(0);
  });

  it("should return keywords with required properties", () => {
    const keywords = extractKeywords(makeCrawl());
    keywords.forEach((kw) => {
      expect(kw).toHaveProperty("keyword");
      expect(kw).toHaveProperty("relevance");
      expect(kw).toHaveProperty("difficulty");
      expect(kw).toHaveProperty("searchVolume");
      expect(kw).toHaveProperty("type");
      expect(["easy", "medium", "hard"]).toContain(kw.difficulty);
      expect(["low", "medium", "high"]).toContain(kw.searchVolume);
      expect(["short-tail", "long-tail"]).toContain(kw.type);
    });
  });

  it("should not return duplicate keywords", () => {
    const keywords = extractKeywords(makeCrawl());
    const lowerKeywords = keywords.map((k) => k.keyword.toLowerCase());
    const unique = new Set(lowerKeywords);
    expect(unique.size).toBe(lowerKeywords.length);
  });

  it("should handle empty content gracefully", () => {
    const keywords = extractKeywords(
      makeCrawl({
        title: "",
        metaDescription: "",
        metaKeywords: "",
        headings: { h1: [], h2: [], h3: [] },
      })
    );
    // Should not throw, may return empty
    expect(Array.isArray(keywords)).toBe(true);
  });

  it("should return relevance scores between 0 and 100", () => {
    const keywords = extractKeywords(makeCrawl());
    keywords.forEach((kw) => {
      expect(kw.relevance).toBeGreaterThanOrEqual(0);
      expect(kw.relevance).toBeLessThanOrEqual(100);
    });
  });
});
