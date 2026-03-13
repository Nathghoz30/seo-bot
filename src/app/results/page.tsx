"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import { AnalysisResult } from "@/types/seo";
import { ScoreCircle } from "@/components/seo/score-circle";
import { IssuesList } from "@/components/seo/issues-list";
import { KeywordsTable } from "@/components/seo/keywords-table";
import { SEOPlanView } from "@/components/seo/seo-plan";
import { CrawlSummary } from "@/components/seo/crawl-summary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ContentGapView } from "@/components/seo/content-gap";
import { ContentGenerator } from "@/components/seo/content-generator";
import { InternalLinkingView } from "@/components/seo/internal-linking";
import { WidgetEmbed } from "@/components/seo/widget-embed";
import { PDFExport } from "@/components/seo/pdf-export";
import { RefonteView } from "@/components/seo/refonte-view";
import { SerpSimulator } from "@/components/seo/serp-simulator";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthButton } from "@/components/auth-button";
import { saveToHistory } from "@/lib/history";
import { saveToCloud } from "@/lib/supabase-history";
import {
  ArrowLeft,
  Search,
  Target,
  FileText,
  ClipboardList,
  Loader2,
  TrendingUp,
  Sparkles,
  Link2,
  Code,
  Download,
  Wand2,
  Eye,
} from "lucide-react";
import Link from "next/link";

function ResultsContent() {
  const searchParams = useSearchParams();
  const url = searchParams.get("url");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [generatorTopic, setGeneratorTopic] = useState("");
  const [generatorKeywords, setGeneratorKeywords] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (!url) {
      setError("Aucune URL fournie");
      setLoading(false);
      return;
    }

    const analyze = async () => {
      setLoading(true);
      setError(null);
      setProgress(10);

      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 8, 90));
      }, 500);

      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Erreur lors de l'analyse");
        }

        setResult(data);
        setProgress(100);

        // Sauvegarder dans l'historique (local + cloud)
        saveToHistory(data);
        saveToCloud(data).catch(() => {});
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Erreur lors de l'analyse"
        );
      } finally {
        clearInterval(progressInterval);
        setLoading(false);
      }
    };

    analyze();
  }, [url]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-6 max-w-md mx-auto px-4">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <div>
            <h2 className="text-2xl font-bold mb-2">Analyse en cours...</h2>
            <p className="text-muted-foreground">
              Crawl de <span className="font-mono text-sm">{url}</span>
            </p>
          </div>
          <Progress value={progress} className="w-full" />
          <p className="text-sm text-muted-foreground">
            {progress < 30
              ? "Connexion au site..."
              : progress < 60
                ? "Analyse du contenu..."
                : progress < 80
                  ? "Calcul du score SEO..."
                  : "Génération des recommandations..."}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md mx-auto px-4">
          <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center mx-auto">
            <span className="text-3xl">!</span>
          </div>
          <h2 className="text-2xl font-bold">Erreur</h2>
          <p className="text-muted-foreground">{error}</p>
          <Link href="/">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Réessayer
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span className="font-bold text-xl">
              SEO<span className="text-primary">Bot</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground font-mono hidden sm:block">
              {result.crawl.url}
            </p>
            <AuthButton />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Score Overview */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <ScoreCircle
                score={result.score.overall}
                size={200}
                label="Score global"
              />
              <div className="grid grid-cols-2 gap-6 flex-1">
                <ScoreCircle
                  score={result.score.categories.technical}
                  size={100}
                  label="Technique"
                />
                <ScoreCircle
                  score={result.score.categories.content}
                  size={100}
                  label="Contenu"
                />
                <ScoreCircle
                  score={result.score.categories.onPage}
                  size={100}
                  label="On-Page"
                />
                <ScoreCircle
                  score={result.score.categories.performance}
                  size={100}
                  label="Performance"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="overflow-x-auto">
            <TabsList className="inline-flex w-auto min-w-full sm:grid sm:grid-cols-11">
              <TabsTrigger value="overview" className="gap-1 text-xs">
                <Search className="h-3.5 w-3.5 hidden sm:block" />
                Aperçu
              </TabsTrigger>
              <TabsTrigger value="plan" className="gap-1 text-xs">
                <ClipboardList className="h-3.5 w-3.5 hidden sm:block" />
                Plan
              </TabsTrigger>
              <TabsTrigger value="keywords" className="gap-1 text-xs">
                <Target className="h-3.5 w-3.5 hidden sm:block" />
                Mots-clés
              </TabsTrigger>
              <TabsTrigger value="issues" className="gap-1 text-xs">
                <FileText className="h-3.5 w-3.5 hidden sm:block" />
                Problèmes
              </TabsTrigger>
              <TabsTrigger value="content-gap" className="gap-1 text-xs">
                <TrendingUp className="h-3.5 w-3.5 hidden sm:block" />
                Écarts
              </TabsTrigger>
              <TabsTrigger value="generate" className="gap-1 text-xs">
                <Sparkles className="h-3.5 w-3.5 hidden sm:block" />
                Contenu IA
              </TabsTrigger>
              <TabsTrigger value="serp" className="gap-1 text-xs">
                <Eye className="h-3.5 w-3.5 hidden sm:block" />
                SERP
              </TabsTrigger>
              <TabsTrigger value="linking" className="gap-1 text-xs">
                <Link2 className="h-3.5 w-3.5 hidden sm:block" />
                Maillage
              </TabsTrigger>
              <TabsTrigger value="widget" className="gap-1 text-xs">
                <Code className="h-3.5 w-3.5 hidden sm:block" />
                Widget
              </TabsTrigger>
              <TabsTrigger value="pdf" className="gap-1 text-xs">
                <Download className="h-3.5 w-3.5 hidden sm:block" />
                PDF
              </TabsTrigger>
              <TabsTrigger value="refonte" className="gap-1 text-xs">
                <Wand2 className="h-3.5 w-3.5 hidden sm:block" />
                Refonte
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <CardTitle>Résumé du crawl</CardTitle>
              </CardHeader>
              <CardContent>
                <CrawlSummary crawl={result.crawl} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plan">
            <Card>
              <CardHeader>
                <CardTitle>Plan d&apos;action SEO</CardTitle>
              </CardHeader>
              <CardContent>
                <SEOPlanView plan={result.plan} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="keywords">
            <Card>
              <CardHeader>
                <CardTitle>Mots-clés recommandés</CardTitle>
              </CardHeader>
              <CardContent>
                <KeywordsTable keywords={result.keywords} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="issues">
            <Card>
              <CardHeader>
                <CardTitle>Problèmes détectés</CardTitle>
              </CardHeader>
              <CardContent>
                <IssuesList issues={result.score.issues} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content-gap">
            <Card>
              <CardHeader>
                <CardTitle>Content Gap Detector</CardTitle>
              </CardHeader>
              <CardContent>
                <ContentGapView
                  userUrl={result.crawl.url}
                  onGenerateArticle={(topic, keywords) => {
                    setGeneratorTopic(topic);
                    setGeneratorKeywords(keywords);
                    setActiveTab("generate");
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="generate">
            <Card>
              <CardHeader>
                <CardTitle>Génération de contenu IA</CardTitle>
              </CardHeader>
              <CardContent>
                <ContentGenerator
                  crawl={result.crawl}
                  keywords={result.keywords}
                  initialTopic={generatorTopic}
                  initialKeywords={generatorKeywords.length > 0 ? generatorKeywords : undefined}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="serp">
            <Card>
              <CardHeader>
                <CardTitle>SERP Simulator — Aperçu Google</CardTitle>
              </CardHeader>
              <CardContent>
                <SerpSimulator crawl={result.crawl} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="linking">
            <Card>
              <CardHeader>
                <CardTitle>Auto-Maillage Interne</CardTitle>
              </CardHeader>
              <CardContent>
                <InternalLinkingView userUrl={result.crawl.url} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="widget">
            <Card>
              <CardHeader>
                <CardTitle>Widget SEO Embarquable</CardTitle>
              </CardHeader>
              <CardContent>
                <WidgetEmbed
                  siteUrl={result.crawl.url}
                  appOrigin={typeof window !== "undefined" ? window.location.origin : ""}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pdf">
            <Card>
              <CardHeader>
                <CardTitle>Export PDF White-Label</CardTitle>
              </CardHeader>
              <CardContent>
                <PDFExport result={result} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="refonte">
            <Card>
              <CardHeader>
                <CardTitle>Refonte Complète Automatique</CardTitle>
              </CardHeader>
              <CardContent>
                <RefonteView userUrl={result.crawl.url} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin" />
        </div>
      }
    >
      <ResultsContent />
    </Suspense>
  );
}
