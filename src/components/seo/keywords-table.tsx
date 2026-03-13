"use client";

import { KeywordSuggestion } from "@/types/seo";
import { Badge } from "@/components/ui/badge";

interface KeywordsTableProps {
  keywords: KeywordSuggestion[];
}

export function KeywordsTable({ keywords }: KeywordsTableProps) {
  const getDifficultyColor = (d: KeywordSuggestion["difficulty"]) => {
    switch (d) {
      case "easy":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    }
  };

  const getVolumeColor = (v: KeywordSuggestion["searchVolume"]) => {
    switch (v) {
      case "high":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "medium":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "low":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="pb-3 font-semibold">Mot-clé</th>
            <th className="pb-3 font-semibold">Pertinence</th>
            <th className="pb-3 font-semibold">Difficulté</th>
            <th className="pb-3 font-semibold">Volume</th>
            <th className="pb-3 font-semibold">Type</th>
          </tr>
        </thead>
        <tbody>
          {keywords.map((kw, i) => (
            <tr key={i} className="border-b last:border-0">
              <td className="py-3 font-medium">{kw.keyword}</td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-16 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${kw.relevance}%` }}
                    />
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {kw.relevance}%
                  </span>
                </div>
              </td>
              <td className="py-3">
                <Badge
                  variant="secondary"
                  className={getDifficultyColor(kw.difficulty)}
                >
                  {kw.difficulty === "easy"
                    ? "Facile"
                    : kw.difficulty === "medium"
                      ? "Moyen"
                      : "Difficile"}
                </Badge>
              </td>
              <td className="py-3">
                <Badge
                  variant="secondary"
                  className={getVolumeColor(kw.searchVolume)}
                >
                  {kw.searchVolume === "high"
                    ? "Élevé"
                    : kw.searchVolume === "medium"
                      ? "Moyen"
                      : "Faible"}
                </Badge>
              </td>
              <td className="py-3">
                <Badge variant="outline">
                  {kw.type === "long-tail" ? "Longue traîne" : "Courte traîne"}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
