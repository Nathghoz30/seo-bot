"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Loader2,
  Plus,
  X,
  TrendingUp,
  AlertCircle,
  Lightbulb,
} from "lucide-react";
import { ContentGapResult } from "@/lib/content-gap";

interface ContentGapViewProps {
  userUrl: string;
  onGenerateArticle?: (topic: string, keywords: string[]) => void;
}

export function ContentGapView({ userUrl, onGenerateArticle }: ContentGapViewProps) {
  const [competitors, setCompetitors] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ContentGapResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const addCompetitor = () => {
    if (competitors.length < 5) {
      setCompetitors([...competitors, ""]);
    }
  };

  const removeCompetitor = (index: number) => {
    setCompetitors(competitors.filter((_, i) => i !== index));
  };

  const updateCompetitor = (index: number, value: string) => {
    const updated = [...competitors];
    updated[index] = value;
    setCompetitors(updated);
  };

  const analyze = async () => {
    const validCompetitors = competitors.filter((c) => c.trim().length > 0);
    if (validCompetitors.length === 0) {
      setError("Ajoutez au moins un concurrent");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/content-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: userUrl,
          competitors: validCompetitors,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'analyse");
    } finally {
      setLoading(false);
    }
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
      {/* Competitor Input */}
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Entrez les URLs de vos concurrents pour identifier les sujets
          qu&apos;ils couvrent mais pas vous.
        </p>

        {competitors.map((comp, i) => (
          <div key={i} className="flex gap-2">
            <Input
              placeholder={`concurrent${i + 1}.com`}
              value={comp}
              onChange={(e) => updateCompetitor(i, e.target.value)}
              disabled={loading}
            />
            {competitors.length > 1 && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => removeCompetitor(i)}
                disabled={loading}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        ))}

        <div className="flex gap-2">
          {competitors.length < 5 && (
            <Button variant="outline" size="sm" onClick={addCompetitor} disabled={loading}>
              <Plus className="h-4 w-4 mr-1" />
              Ajouter un concurrent
            </Button>
          )}
          <Button onClick={analyze} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyse en cours...
              </>
            ) : (
              <>
                <TrendingUp className="h-4 w-4 mr-2" />
                Analyser les écarts
              </>
            )}
          </Button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          {/* Competitors Summary */}
          <div className="space-y-2">
            <h4 className="font-semibold text-sm">
              Concurrents analysés ({result.competitors.length})
            </h4>
            <div className="flex flex-wrap gap-2">
              {result.competitors.map((comp, i) => (
                <Badge key={i} variant="secondary">
                  {new URL(comp.url).hostname} ({comp.wordCount} mots)
                </Badge>
              ))}
            </div>
          </div>

          {/* Content Gaps */}
          {result.gaps.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Lightbulb className="h-8 w-8 mx-auto mb-2" />
              <p>Aucun écart de contenu détecté. Votre site couvre bien les sujets de vos concurrents !</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">
                {result.gaps.length} écart(s) de contenu détecté(s)
              </h4>

              {result.gaps.map((gap, i) => (
                <Card key={i}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge className={getPriorityColor(gap.priority)}>
                            {gap.priority === "high"
                              ? "Priorité haute"
                              : gap.priority === "medium"
                                ? "Priorité moyenne"
                                : "Priorité basse"}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            Couvert par {gap.foundIn.length} concurrent(s)
                          </span>
                        </div>

                        <h5 className="font-semibold">{gap.topic}</h5>
                        <p className="text-sm text-muted-foreground">
                          Titre suggéré : <em>{gap.suggestedTitle}</em>
                        </p>

                        <div className="flex flex-wrap gap-1">
                          {gap.suggestedKeywords.map((kw, j) => (
                            <Badge key={j} variant="outline" className="text-xs">
                              {kw}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {onGenerateArticle && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            onGenerateArticle(gap.topic, gap.suggestedKeywords)
                          }
                        >
                          <Lightbulb className="h-3 w-3 mr-1" />
                          Générer
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
