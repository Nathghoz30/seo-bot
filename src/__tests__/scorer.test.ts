import { describe, it, expect } from "vitest";
import { calculateSEOScore } from "@/lib/scorer";
import { CrawlResult } from "@/types/seo";

function makeCrawl(overrides: Partial<CrawlResult> = {}): CrawlResult {
  return {
    url: "https://example.com",
    title: "Example Site - Best SEO Tools",
    metaDescription:
      "Discover the best SEO tools to improve your website ranking and visibility.",
    metaKeywords: "seo, tools, ranking",
    headings: {
      h1: ["Example Site"],
      h2: ["Features", "Pricing"],
      h3: ["Speed", "Reliability"],
    },
    images: { total: 5, withAlt: 5, withoutAlt: 0, list: [] },
    links: { internal: 10, external: 3, broken: [] },
    hasRobotsTxt: true,
    hasSitemap: true,
    canonicalUrl: "https://example.com",
    ogTags: { title: "Example", description: "Desc" },
    loadTime: 1500,
    wordCount: 800,
    statusCode: 200,
    ...overrides,
  };
}

describe("calculateSEOScore", () => {
  it("should return a perfect-ish score for a well-optimized page", () => {
    const result = calculateSEOScore(makeCrawl());
    expect(result.overall).toBeGreaterThanOrEqual(70);
    expect(result.categories.technical).toBeGreaterThanOrEqual(70);
    expect(result.categories.content).toBeGreaterThanOrEqual(70);
    expect(result.issues.length).toBeLessThan(5);
  });

  it("should penalize missing robots.txt", () => {
    const good = calculateSEOScore(makeCrawl({ hasRobotsTxt: true }));
    const bad = calculateSEOScore(makeCrawl({ hasRobotsTxt: false }));
    expect(bad.categories.technical).toBeLessThan(good.categories.technical);
    expect(bad.issues.some((i) => i.id === "no-robots")).toBe(true);
  });

  it("should penalize missing sitemap", () => {
    const good = calculateSEOScore(makeCrawl({ hasSitemap: true }));
    const bad = calculateSEOScore(makeCrawl({ hasSitemap: false }));
    expect(bad.categories.technical).toBeLessThan(good.categories.technical);
    expect(bad.issues.some((i) => i.id === "no-sitemap")).toBe(true);
  });

  it("should penalize missing title", () => {
    const bad = calculateSEOScore(makeCrawl({ title: "" }));
    expect(bad.issues.some((i) => i.id.includes("title"))).toBe(true);
  });

  it("should penalize missing meta description", () => {
    const bad = calculateSEOScore(makeCrawl({ metaDescription: "" }));
    expect(bad.issues.some((i) => i.id.includes("meta"))).toBe(true);
  });

  it("should penalize images without alt text", () => {
    const bad = calculateSEOScore(
      makeCrawl({
        images: { total: 5, withAlt: 0, withoutAlt: 5, list: [] },
      })
    );
    expect(bad.issues.some((i) => i.id.includes("alt") || i.id.includes("image"))).toBe(true);
  });

  it("should penalize slow load times", () => {
    const fast = calculateSEOScore(makeCrawl({ loadTime: 1000 }));
    const slow = calculateSEOScore(makeCrawl({ loadTime: 5000 }));
    expect(slow.categories.performance).toBeLessThan(fast.categories.performance);
  });

  it("should return scores between 0 and 100", () => {
    const worst = calculateSEOScore(
      makeCrawl({
        title: "",
        metaDescription: "",
        hasRobotsTxt: false,
        hasSitemap: false,
        headings: { h1: [], h2: [], h3: [] },
        images: { total: 10, withAlt: 0, withoutAlt: 10, list: [] },
        wordCount: 50,
        loadTime: 10000,
      })
    );
    expect(worst.overall).toBeGreaterThanOrEqual(0);
    expect(worst.overall).toBeLessThanOrEqual(100);
    expect(worst.categories.technical).toBeGreaterThanOrEqual(0);
    expect(worst.categories.content).toBeGreaterThanOrEqual(0);
  });
});
