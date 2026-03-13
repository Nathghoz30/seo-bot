"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Download,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Wand2,
  Globe,
  FileCode,
  Package,
  RotateCcw,
  Search,
  ImageIcon,
} from "lucide-react";
import {
  SiteCrawlResult,
  GeneratedPage,
  RefonteProgress,
  SiteStructure,
  CrawledPage,
  CompetitorGap,
} from "@/types/refonte";
import { buildSiteZip, downloadZip } from "@/lib/zip-builder";

interface RefonteViewProps {
  userUrl: string;
}

export function RefonteView({ userUrl }: RefonteViewProps) {
  const [apiKey, setApiKey] = useState("");
  const [competitor1, setCompetitor1] = useState("");
  const [competitor2, setCompetitor2] = useState("");
  const [progress, setProgress] = useState<RefonteProgress>({
    phase: "idle",
    currentStep: 0,
    totalSteps: 0,
    message: "",
    pagesGenerated: [],
  });
  const [crawlResult, setCrawlResult] = useState<SiteCrawlResult | null>(null);
  const [competitorGaps, setCompetitorGaps] = useState<CompetitorGap[]>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [imageCount, setImageCount] = useState(0);

  const sleep = (ms: number) =>
    new Promise((resolve) => setTimeout(resolve, ms));

  const generatePageWithRetry = useCallback(
    async (
      page: CrawledPage,
      siteStructure: SiteStructure,
      siteDescription: string,
      gaps: CompetitorGap[],
      maxRetries: number = 3
    ): Promise<GeneratedPage> => {
      for (let attempt = 0; attempt < maxRetries; attempt++) {
        try {
          const res = await fetch("/api/refonte/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              apiKey,
              page,
              siteStructure,
              siteDescription,
              competitorGaps: gaps.length > 0 ? gaps : undefined,
            }),
          });

          const data = await res.json();

          if (res.status === 429) {
            const waitTime = (attempt + 1) * 5000;
            setProgress((prev) => ({
              ...prev,
              message: `Rate limit, pause ${waitTime / 1000}s (${attempt + 1}/${maxRetries})...`,
            }));
            await sleep(waitTime);
            continue;
          }

          if (!res.ok) throw new Error(data.error);
          return data as GeneratedPage;
        } catch (error) {
          if (attempt === maxRetries - 1) throw error;
          await sleep(3000);
        }
      }
      throw new Error("Échec après plusieurs tentatives");
    },
    [apiKey]
  );

  const startRefonte = async () => {
    if (!apiKey.trim()) {
      setProgress((prev) => ({
        ...prev,
        phase: "error",
        error: "Veuillez entrer votre clé API Groq",
      }));
      return;
    }

    try {
      // === PHASE 1: Crawl du site ===
      setProgress({
        phase: "crawling",
        currentStep: 0,
        totalSteps: 1,
        message: "Crawl du site en cours... Découverte des pages et images...",
        pagesGenerated: [],
      });

      const crawlRes = await fetch("/api/refonte/crawl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: userUrl, maxPages: 20 }),
      });

      const crawlData = await crawlRes.json();
      if (!crawlRes.ok)
        throw new Error(crawlData.error || "Erreur lors du crawl");

      const siteCrawl = crawlData as SiteCrawlResult;
      setCrawlResult(siteCrawl);

      // Compter les images totales
      const totalImages = siteCrawl.pages.reduce((acc, p) => acc + p.images.length, 0);
      setImageCount(totalImages);

      // Build site structure for navigation
      const siteStructure: SiteStructure = {
        siteName: siteCrawl.siteName,
        pages: siteCrawl.pages.map((p) => ({
          path: p.path,
          title: p.title || "Page",
          fileName:
            p.path === "/" || p.path === ""
              ? "index.html"
              : p.path
                  .replace(/^\//, "")
                  .replace(/\/$/, "")
                  .replace(/\//g, "-")
                  .replace(/[^a-zA-Z0-9-]/g, "") + ".html",
        })),
      };

      // === PHASE 2: Analyse concurrentielle (optionnel) ===
      let gaps: CompetitorGap[] = [];
      const competitorUrls = [competitor1, competitor2].filter((u) => u.trim());

      if (competitorUrls.length > 0) {
        setProgress({
          phase: "analyzing",
          currentStep: 0,
          totalSteps: 1,
          message: `Analyse de ${competitorUrls.length} concurrent(s)... Détection des écarts de contenu...`,
          pagesGenerated: [],
        });

        try {
          const homepage = siteCrawl.pages.find(
            (p) => p.path === "/" || p.path === ""
          ) || siteCrawl.pages[0];

          const gapRes = await fetch("/api/refonte/competitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              userUrl: userUrl,
              userTitle: homepage?.title || "",
              userHeadings: homepage?.headings || { h1: [], h2: [], h3: [] },
              userMeta: homepage?.metaDescription || "",
              competitorUrls,
            }),
          });

          const gapData = await gapRes.json();
          gaps = gapData.gaps || [];
          setCompetitorGaps(gaps);
        } catch {
          // Si l'analyse échoue, on continue sans les gaps
          console.warn("Competitor analysis failed, continuing without gaps");
        }
      }

      // === PHASE 3: Génération IA page par page ===
      const totalPages = siteCrawl.pages.length;
      const generatedPages: GeneratedPage[] = [];

      for (let i = 0; i < totalPages; i++) {
        const page = siteCrawl.pages[i];

        setProgress({
          phase: "generating",
          currentStep: i + 1,
          totalSteps: totalPages,
          currentPageUrl: page.path,
          message: `Redesign IA (${i + 1}/${totalPages}) : ${page.title || page.path}`,
          pagesGenerated: [...generatedPages],
        });

        const generated = await generatePageWithRetry(
          page,
          siteStructure,
          siteCrawl.siteDescription,
          gaps
        );

        generatedPages.push(generated);

        // Pause entre les pages (rate limit Groq)
        if (i < totalPages - 1) {
          setProgress({
            phase: "generating",
            currentStep: i + 1,
            totalSteps: totalPages,
            message: `Page ${i + 1}/${totalPages} terminée ✓ Pause...`,
            pagesGenerated: [...generatedPages],
          });
          await sleep(3000);
        }
      }

      // === PHASE 4: Assemblage ZIP + téléchargement images ===
      setProgress({
        phase: "packaging",
        currentStep: totalPages,
        totalSteps: totalPages,
        message: "Assemblage du ZIP et téléchargement des images...",
        pagesGenerated: generatedPages,
      });

      const blob = await buildSiteZip(
        generatedPages,
        siteStructure,
        siteCrawl.baseUrl,
        (msg) => {
          setProgress((prev) => ({ ...prev, message: msg }));
        }
      );
      setZipBlob(blob);

      // Done!
      setProgress({
        phase: "done",
        currentStep: totalPages,
        totalSteps: totalPages,
        message: "Refonte terminée ! Votre site Bootstrap 5 est prêt.",
        pagesGenerated: generatedPages,
      });
    } catch (error) {
      setProgress((prev) => ({
        ...prev,
        phase: "error",
        error:
          error instanceof Error ? error.message : "Erreur lors de la refonte",
      }));
    }
  };

  const handleDownload = () => {
    if (zipBlob && crawlResult) {
      downloadZip(zipBlob, crawlResult.siteName);
    }
  };

  const reset = () => {
    setProgress({
      phase: "idle",
      currentStep: 0,
      totalSteps: 0,
      message: "",
      pagesGenerated: [],
    });
    setCrawlResult(null);
    setCompetitorGaps([]);
    setZipBlob(null);
    setImageCount(0);
  };

  const progressPercent =
    progress.totalSteps > 0
      ? Math.round((progress.currentStep / progress.totalSteps) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {/* Introduction */}
      <div className="rounded-lg border border-purple-200 bg-purple-50 dark:border-purple-900 dark:bg-purple-950/30 p-4">
        <div className="flex items-start gap-3">
          <Wand2 className="h-5 w-5 text-purple-500 mt-0.5 shrink-0" />
          <div>
            <h4 className="font-semibold text-sm mb-1">
              Refonte Complète Automatique v3
            </h4>
            <p className="text-sm text-muted-foreground">
              Crawle votre site + concurrents, récupère les images, analyse les
              écarts de contenu, puis utilise <strong>Gemini AI</strong> pour choisir parmi 16
              templates Bootstrap 5 professionnels. ZIP prêt à déployer.
            </p>
          </div>
        </div>
      </div>

      {/* Config Form */}
      {progress.phase === "idle" && (
        <Card>
          <CardContent className="pt-6 space-y-5">
            {/* API Key */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Clé API Gemini (gratuite)
              </label>
              <Input
                type="password"
                placeholder="AIza..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Obtenez votre clé sur{" "}
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  aistudio.google.com
                </a>
              </p>
            </div>

            {/* Site URL */}
            <div className="rounded-lg bg-muted p-3 space-y-1">
              <p className="text-sm font-medium">Site à refondre :</p>
              <p className="text-sm font-mono text-primary">{userUrl}</p>
            </div>

            {/* Competitors */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Search className="h-4 w-4 text-muted-foreground" />
                <label className="text-sm font-medium">
                  Concurrents (optionnel — améliore le contenu)
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  type="text"
                  placeholder="concurrent1.com"
                  value={competitor1}
                  onChange={(e) => setCompetitor1(e.target.value)}
                />
                <Input
                  type="text"
                  placeholder="concurrent2.com"
                  value={competitor2}
                  onChange={(e) => setCompetitor2(e.target.value)}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Les sujets couverts par vos concurrents mais absents de votre
                site seront intégrés automatiquement dans la refonte.
              </p>
            </div>

            {/* Start Button */}
            <Button
              onClick={startRefonte}
              disabled={!apiKey.trim()}
              className="w-full"
              size="lg"
            >
              <Wand2 className="h-4 w-4 mr-2" />
              Lancer la refonte complète
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              ⏱ Durée estimée : 3 à 7 minutes (crawl + IA + images)
            </p>
          </CardContent>
        </Card>
      )}

      {/* Progress */}
      {progress.phase !== "idle" && (
        <div className="space-y-4">
          {/* Phase indicators */}
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm flex-wrap gap-1">
                  <PhaseStep
                    icon={<Globe className="h-4 w-4" />}
                    label="Crawl"
                    active={progress.phase === "crawling"}
                    done={["analyzing", "generating", "packaging", "done"].includes(progress.phase)}
                  />
                  <div className="flex-1 h-px bg-border mx-1 min-w-[8px]" />
                  {(competitor1.trim() || competitor2.trim()) && (
                    <>
                      <PhaseStep
                        icon={<Search className="h-4 w-4" />}
                        label="Concurrents"
                        active={progress.phase === "analyzing"}
                        done={["generating", "packaging", "done"].includes(progress.phase)}
                      />
                      <div className="flex-1 h-px bg-border mx-1 min-w-[8px]" />
                    </>
                  )}
                  <PhaseStep
                    icon={<FileCode className="h-4 w-4" />}
                    label="Redesign IA"
                    active={progress.phase === "generating"}
                    done={["packaging", "done"].includes(progress.phase)}
                  />
                  <div className="flex-1 h-px bg-border mx-1 min-w-[8px]" />
                  <PhaseStep
                    icon={<Package className="h-4 w-4" />}
                    label="ZIP + Images"
                    active={progress.phase === "packaging"}
                    done={progress.phase === "done"}
                  />
                  <div className="flex-1 h-px bg-border mx-1 min-w-[8px]" />
                  <PhaseStep
                    icon={<Download className="h-4 w-4" />}
                    label="Terminé"
                    active={false}
                    done={progress.phase === "done"}
                  />
                </div>

                {/* Progress bar for generating phase */}
                {progress.phase === "generating" && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{progress.message}</span>
                      <span>{progressPercent}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* Status messages for other phases */}
                {(progress.phase === "crawling" || progress.phase === "analyzing" || progress.phase === "packaging") && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {progress.message}
                  </div>
                )}

                {progress.phase === "done" && (
                  <div className="flex items-center gap-2 text-sm text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                    {progress.message}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Error */}
          {progress.phase === "error" && (
            <div className="rounded-lg border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30 p-4">
              <div className="flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-red-700 dark:text-red-400">
                    Erreur
                  </p>
                  <p className="text-sm text-red-600 dark:text-red-300">
                    {progress.error}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={reset}
                className="mt-3"
              >
                <RotateCcw className="h-3 w-3 mr-1" />
                Recommencer
              </Button>
            </div>
          )}

          {/* Competitor Gaps */}
          {competitorGaps.length > 0 && (
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-semibold text-sm mb-3">
                  🔍 Écarts détectés vs concurrents ({competitorGaps.length} sujets)
                </h4>
                <div className="flex flex-wrap gap-2">
                  {competitorGaps.slice(0, 8).map((gap, i) => (
                    <Badge
                      key={i}
                      variant={gap.priority === "high" ? "destructive" : "secondary"}
                      className="text-xs"
                    >
                      {gap.topic}
                    </Badge>
                  ))}
                  {competitorGaps.length > 8 && (
                    <Badge variant="outline" className="text-xs">
                      +{competitorGaps.length - 8} autres
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Ces sujets seront intégrés dans le contenu redesigné.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Crawl Results */}
          {crawlResult && (
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-semibold text-sm mb-3">
                  📊 Résultat du crawl
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-lg font-bold">
                      {crawlResult.totalPages}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Pages crawlées
                    </p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-lg font-bold">
                      {crawlResult.totalDiscovered}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Découvertes
                    </p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-lg font-bold text-primary">
                      {progress.pagesGenerated.length}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Redesignées
                    </p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-lg font-bold text-orange-500">
                      <ImageIcon className="h-4 w-4 inline mr-1" />
                      {imageCount}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Images
                    </p>
                  </div>
                  <div className="rounded-lg border p-2 text-center">
                    <p className="text-lg font-bold">
                      {(crawlResult.crawlDuration / 1000).toFixed(1)}s
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Durée crawl
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Pages List */}
          {crawlResult && crawlResult.pages.length > 0 && (
            <Card>
              <CardContent className="pt-4">
                <h4 className="font-semibold text-sm mb-3">
                  📄 Pages du site
                </h4>
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {crawlResult.pages.map((page, i) => {
                    const isGenerated = progress.pagesGenerated.some(
                      (g) => g.path === page.path
                    );
                    const isCurrent =
                      progress.phase === "generating" &&
                      progress.currentPageUrl === page.path;

                    return (
                      <div
                        key={i}
                        className={`flex items-center gap-3 p-2 rounded-lg text-sm ${
                          isCurrent
                            ? "bg-primary/10 border border-primary/20"
                            : isGenerated
                              ? "bg-green-50 dark:bg-green-950/20"
                              : "bg-muted/50"
                        }`}
                      >
                        {isGenerated ? (
                          <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0" />
                        ) : isCurrent ? (
                          <Loader2 className="h-4 w-4 text-primary animate-spin shrink-0" />
                        ) : (
                          <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">
                            {page.title || "Sans titre"}
                          </p>
                          <p className="text-xs text-muted-foreground font-mono truncate">
                            {page.path}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {page.images.length > 0 && (
                            <Badge variant="outline" className="text-xs">
                              <ImageIcon className="h-3 w-3 mr-1" />
                              {page.images.length}
                            </Badge>
                          )}
                          <Badge variant="secondary" className="text-xs">
                            {page.wordCount} mots
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Download */}
          {progress.phase === "done" && zipBlob && (
            <Card className="border-green-200 dark:border-green-900">
              <CardContent className="pt-6 text-center space-y-4">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30">
                  <CheckCircle2 className="h-8 w-8 text-green-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">
                    Votre site Bootstrap 5 est prêt !
                  </h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    {progress.pagesGenerated.length} pages redesignées avec
                    Bootstrap 5, {imageCount} images récupérées, sitemap et robots.txt
                    {competitorGaps.length > 0 && `, ${competitorGaps.length} sujets concurrentiels intégrés`}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={handleDownload}
                    size="lg"
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger le ZIP (
                    {(zipBlob.size / 1024).toFixed(0)} Ko)
                  </Button>
                  <Button variant="outline" size="lg" onClick={reset}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Nouvelle refonte
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Extrayez le ZIP et ouvrez index.html dans votre navigateur
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

// --- Sub-component ---

function PhaseStep({
  icon,
  label,
  active,
  done,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  done: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
        done
          ? "text-green-600 bg-green-50 dark:bg-green-950/30"
          : active
            ? "text-primary bg-primary/10"
            : "text-muted-foreground"
      }`}
    >
      {done ? <CheckCircle2 className="h-3.5 w-3.5" /> : icon}
      {label}
    </div>
  );
}
