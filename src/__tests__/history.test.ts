import { describe, it, expect, beforeEach, vi } from "vitest";
import { getHistory, saveToHistory, deleteFromHistory, clearHistory } from "@/lib/history";
import { AnalysisResult } from "@/types/seo";

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(globalThis, "localStorage", { value: localStorageMock });

function makeResult(url: string, score: number): AnalysisResult {
  return {
    crawl: {
      url,
      title: "Test",
      metaDescription: "Test desc",
      metaKeywords: "",
      headings: { h1: [], h2: [], h3: [] },
      images: { total: 0, withAlt: 0, withoutAlt: 0, list: [] },
      links: { internal: 0, external: 0, broken: [] },
      hasRobotsTxt: true,
      hasSitemap: true,
      canonicalUrl: null,
      ogTags: {},
      loadTime: 1000,
      wordCount: 500,
      statusCode: 200,
    },
    score: {
      overall: score,
      categories: { technical: 80, content: 70, onPage: 75, performance: 90 },
      issues: [],
    },
    keywords: [],
    plan: { urgent: [], shortTerm: [], longTerm: [] },
    timestamp: new Date().toISOString(),
  };
}

describe("history", () => {
  beforeEach(() => {
    localStorageMock.clear();
  });

  it("should return empty array when no history", () => {
    expect(getHistory()).toEqual([]);
  });

  it("should save and retrieve an analysis", () => {
    saveToHistory(makeResult("https://example.com", 85));
    const history = getHistory();
    expect(history).toHaveLength(1);
    expect(history[0].url).toBe("https://example.com");
    expect(history[0].score).toBe(85);
  });

  it("should deduplicate by URL (keep most recent)", () => {
    saveToHistory(makeResult("https://example.com", 70));
    saveToHistory(makeResult("https://example.com", 90));
    const history = getHistory();
    expect(history).toHaveLength(1);
    expect(history[0].score).toBe(90);
  });

  it("should keep entries ordered (most recent first)", () => {
    saveToHistory(makeResult("https://a.com", 60));
    saveToHistory(makeResult("https://b.com", 70));
    saveToHistory(makeResult("https://c.com", 80));
    const history = getHistory();
    expect(history[0].url).toBe("https://c.com");
    expect(history[2].url).toBe("https://a.com");
  });

  it("should delete an entry by id", () => {
    saveToHistory(makeResult("https://example.com", 85));
    const history = getHistory();
    deleteFromHistory(history[0].id);
    expect(getHistory()).toHaveLength(0);
  });

  it("should clear all history", () => {
    saveToHistory(makeResult("https://a.com", 60));
    saveToHistory(makeResult("https://b.com", 70));
    clearHistory();
    expect(getHistory()).toHaveLength(0);
  });

  it("should limit to 20 entries", () => {
    for (let i = 0; i < 25; i++) {
      saveToHistory(makeResult(`https://site-${i}.com`, 50 + i));
    }
    expect(getHistory()).toHaveLength(20);
  });
});
