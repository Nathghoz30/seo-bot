"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Loader2,
  Link2,
  Copy,
  Check,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { InternalLinkingResult } from "@/lib/internal-linking";

interface InternalLinkingViewProps {
  userUrl: string;
}

export function InternalLinkingView({ userUrl }: InternalLinkingViewProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InternalLinkingResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const analyze = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/internal-linking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: userUrl }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'analyse");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async (code: string, id: string) => {
    await navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      default:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Analysez le maillage interne de votre site et obtenez des suggestions
          de liens à ajouter avec le code HTML prêt à copier.
        </p>
        <Button onClick={analyze} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Analyse en cours (crawl de plusieurs pages)...
            </>
          ) : (
            <>
              <Link2 className="h-4 w-4 mr-2" />
              Analyser le maillage interne
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 dark:bg-red-950/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold">{result.pages.length}</p>
              <p className="text-xs text-muted-foreground">Pages crawlées</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold">{result.existingLinks.length}</p>
              <p className="text-xs text-muted-foreground">Liens existants</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold text-primary">
                {result.suggestions.length}
              </p>
              <p className="text-xs text-muted-foreground">Suggestions</p>
            </div>
            <div className="rounded-lg border p-3 text-center">
              <p className="text-2xl font-bold text-orange-500">
                {result.orphanPages.length}
              </p>
              <p className="text-xs text-muted-foreground">Pages orphelines</p>
            </div>
          </div>

          {/* Orphan Pages Warning */}
          {result.orphanPages.length > 0 && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/30 p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                <h4 className="font-semibold text-sm">
                  Pages orphelines détectées
                </h4>
              </div>
              <p className="text-sm text-muted-foreground mb-2">
                Ces pages n&apos;ont aucun lien interne pointant vers elles.
                Google aura du mal à les découvrir.
              </p>
              <div className="space-y-1">
                {result.orphanPages.map((page, i) => (
                  <p key={i} className="text-sm font-mono truncate">
                    {page}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Link Suggestions */}
          {result.suggestions.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-semibold">
                Suggestions de liens internes
              </h4>

              {result.suggestions.map((suggestion, i) => (
                <Card key={i}>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <Badge className={getPriorityColor(suggestion.priority)}>
                          {suggestion.priority === "high"
                            ? "Priorité haute"
                            : suggestion.priority === "medium"
                              ? "Priorité moyenne"
                              : "Priorité basse"}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 text-sm">
                        <span className="font-mono text-xs truncate max-w-[200px]">
                          {new URL(suggestion.fromPage).pathname || "/"}
                        </span>
                        <ArrowRight className="h-3 w-3 shrink-0 text-muted-foreground" />
                        <span className="font-mono text-xs truncate max-w-[200px]">
                          {new URL(suggestion.toPage).pathname || "/"}
                        </span>
                      </div>

                      <p className="text-sm text-muted-foreground">
                        {suggestion.reason}
                      </p>

                      <div className="flex items-center gap-2 rounded-md bg-muted p-2">
                        <code className="text-xs flex-1 overflow-x-auto">
                          {suggestion.htmlCode}
                        </code>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0 h-7"
                          onClick={() => copyCode(suggestion.htmlCode, `link-${i}`)}
                        >
                          {copied === `link-${i}` ? (
                            <Check className="h-3 w-3 text-green-500" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {result.suggestions.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Link2 className="h-8 w-8 mx-auto mb-2" />
              <p>Votre maillage interne semble bien optimisé !</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
