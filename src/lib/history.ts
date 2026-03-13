import { AnalysisResult } from "@/types/seo";

export interface AnalysisHistoryEntry {
  id: string;
  url: string;
  score: number;
  issuesCount: number;
  timestamp: string;
  result: AnalysisResult;
}

const STORAGE_KEY = "seobot-history";
const MAX_ENTRIES = 20;

export function getHistory(): AnalysisHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveToHistory(result: AnalysisResult): void {
  if (typeof window === "undefined") return;
  try {
    const history = getHistory();
    const entry: AnalysisHistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      url: result.crawl.url,
      score: result.score.overall,
      issuesCount: result.score.issues.length,
      timestamp: result.timestamp || new Date().toISOString(),
      result,
    };

    // Dédupliquer par URL — garder le plus récent
    const filtered = history.filter((e) => e.url !== entry.url);
    filtered.unshift(entry);

    // Limiter à MAX_ENTRIES
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(filtered.slice(0, MAX_ENTRIES))
    );
  } catch {
    // localStorage plein ou indisponible
    console.warn("Could not save to history");
  }
}

export function deleteFromHistory(id: string): void {
  if (typeof window === "undefined") return;
  const history = getHistory();
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(history.filter((e) => e.id !== id))
  );
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(STORAGE_KEY);
}
