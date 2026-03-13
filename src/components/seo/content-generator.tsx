"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  FileText,
  Tag,
  RefreshCw,
  Copy,
  Check,
  Key,
  ExternalLink,
} from "lucide-react";
import { GeneratedArticle, GeneratedMetaTags } from "@/lib/ai-generator";
import { CrawlResult, KeywordSuggestion } from "@/types/seo";

interface ContentGeneratorProps {
  crawl: CrawlResult;
  keywords: KeywordSuggestion[];
  initialTopic?: string;
  initialKeywords?: string[];
}

export function ContentGenerator({
  crawl,
  keywords,
  initialTopic,
  initialKeywords,
}: ContentGeneratorProps) {
  const [apiKey, setApiKey] = useState("");
  const [topic, setTopic] = useState(initialTopic || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [article, setArticle] = useState<GeneratedArticle | null>(null);
  const [metaTags, setMetaTags] = useState<GeneratedMetaTags | null>(null);
  const [rewrittenPage, setRewrittenPage] = useState<GeneratedArticle | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const selectedKeywords = initialKeywords || keywords.slice(0, 5).map((k) => k.keyword);

  const copyToClipboard = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const handleGenerateArticle = async () => {
    if (!apiKey) {
      setError("Entrez votre clé API Groq (gratuite)");
      return;
    }
    if (!topic) {
      setError("Entrez un sujet pour l'article");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "article",
          apiKey,
          topic,
          keywords: selectedKeywords,
          siteContext: `Site: ${crawl.url}, Titre: ${crawl.title}`,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setArticle(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de génération");
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateMeta = async () => {
    if (!apiKey) {
      setError("Entrez votre clé API Groq (gratuite)");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "meta",
          apiKey,
          pageUrl: crawl.url,
          currentTitle: crawl.title,
          currentDescription: crawl.metaDescription,
          pageContent: [crawl.title, crawl.metaDescription, ...crawl.headings.h1, ...crawl.headings.h2].join(" "),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMetaTags(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de génération");
    } finally {
      setLoading(false);
    }
  };

  const handleRewritePage = async () => {
    if (!apiKey) {
      setError("Entrez votre clé API Groq (gratuite)");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "rewrite",
          apiKey,
          pageUrl: crawl.url,
          currentContent: [
            crawl.title,
            crawl.metaDescription,
            ...crawl.headings.h1,
            ...crawl.headings.h2,
            ...crawl.headings.h3,
          ].join("\n"),
          targetKeywords: selectedKeywords,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setRewrittenPage(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de génération");
    } finally {
      setLoading(false);
    }
  };

  const CopyButton = ({ text, id }: { text: string; id: string }) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => copyToClipboard(text, id)}
      className="h-8"
    >
      {copied === id ? (
        <Check className="h-3 w-3 mr-1 text-green-500" />
      ) : (
        <Copy className="h-3 w-3 mr-1" />
      )}
      {copied === id ? "Copié !" : "Copier"}
    </Button>
  );

  return (
    <div className="space-y-6">
      {/* API Key */}
      <div className="space-y-2 rounded-lg border bg-muted/30 p-4">
        <div className="flex items-center gap-2 text-sm font-medium">
          <Key className="h-4 w-4" />
          Clé API Groq (gratuite)
        </div>
        <div className="flex gap-2">
          <Input
            type="password"
            placeholder="gsk_..."
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            className="font-mono text-sm"
          />
          <a
            href="https://console.groq.com/keys"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="sm" className="whitespace-nowrap h-9">
              <ExternalLink className="h-3 w-3 mr-1" />
              Obtenir
            </Button>
          </a>
        </div>
        <p className="text-xs text-muted-foreground">
          Groq offre une IA gratuite (Llama 3.3 70B). Créez un compte et
          générez une clé API en 30 secondes.
        </p>
      </div>

      {error && (
        <div className="text-red-600 text-sm bg-red-50 dark:bg-red-950/30 rounded-lg p-3">
          {error}
        </div>
      )}

      {/* Generation Tabs */}
      <Tabs defaultValue="article">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="article">
            <FileText className="h-4 w-4 mr-1 hidden sm:block" />
            Article SEO
          </TabsTrigger>
          <TabsTrigger value="meta">
            <Tag className="h-4 w-4 mr-1 hidden sm:block" />
            Meta Tags
          </TabsTrigger>
          <TabsTrigger value="rewrite">
            <RefreshCw className="h-4 w-4 mr-1 hidden sm:block" />
            Réécriture
          </TabsTrigger>
        </TabsList>

        {/* Article Generation */}
        <TabsContent value="article" className="space-y-4">
          <div className="space-y-3">
            <Input
              placeholder="Sujet de l'article (ex: Guide complet du SEO local)"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <div className="flex flex-wrap gap-1">
              <span className="text-xs text-muted-foreground mr-1">
                Mots-clés utilisés :
              </span>
              {selectedKeywords.map((kw, i) => (
                <Badge key={i} variant="outline" className="text-xs">
                  {kw}
                </Badge>
              ))}
            </div>
            <Button onClick={handleGenerateArticle} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <FileText className="h-4 w-4 mr-2" />
              )}
              Générer l&apos;article
            </Button>
          </div>

          {article && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{article.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {article.wordCount} mots | Meta: {article.metaTitle}
                  </p>
                </div>
                <CopyButton text={article.content} id="article" />
              </CardHeader>
              <CardContent>
                <div className="mb-4 space-y-2 rounded-lg bg-muted/50 p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-medium">Meta Title</p>
                      <p className="text-sm">{article.metaTitle}</p>
                    </div>
                    <CopyButton text={article.metaTitle} id="meta-title" />
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-medium">Meta Description</p>
                      <p className="text-sm">{article.metaDescription}</p>
                    </div>
                    <CopyButton text={article.metaDescription} id="meta-desc" />
                  </div>
                </div>
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Meta Tags Generation */}
        <TabsContent value="meta" className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Générez des meta tags optimisés basés sur le contenu actuel de votre page.
            </p>
            <Button onClick={handleGenerateMeta} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Tag className="h-4 w-4 mr-2" />
              )}
              Générer les meta tags
            </Button>
          </div>

          {metaTags && (
            <div className="space-y-3">
              {[
                { label: "Meta Title", value: metaTags.title, id: "gen-title" },
                { label: "Meta Description", value: metaTags.description, id: "gen-desc" },
                { label: "OG Title", value: metaTags.ogTitle, id: "gen-og-title" },
                { label: "OG Description", value: metaTags.ogDescription, id: "gen-og-desc" },
              ].map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between rounded-lg border p-3"
                >
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">
                      {item.label}
                    </p>
                    <p className="text-sm mt-1">{item.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {item.value.length} caractères
                    </p>
                  </div>
                  <CopyButton text={item.value} id={item.id} />
                </div>
              ))}

              {/* HTML Code to copy */}
              <div className="rounded-lg border p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-muted-foreground">
                    Code HTML complet
                  </p>
                  <CopyButton
                    text={`<title>${metaTags.title}</title>\n<meta name="description" content="${metaTags.description}" />\n<meta property="og:title" content="${metaTags.ogTitle}" />\n<meta property="og:description" content="${metaTags.ogDescription}" />\n<meta property="og:type" content="${metaTags.ogType}" />`}
                    id="gen-html"
                  />
                </div>
                <pre className="text-xs bg-muted rounded p-2 overflow-x-auto">
{`<title>${metaTags.title}</title>
<meta name="description" content="${metaTags.description}" />
<meta property="og:title" content="${metaTags.ogTitle}" />
<meta property="og:description" content="${metaTags.ogDescription}" />
<meta property="og:type" content="${metaTags.ogType}" />`}
                </pre>
              </div>
            </div>
          )}
        </TabsContent>

        {/* Page Rewrite */}
        <TabsContent value="rewrite" className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Réécrivez le contenu de votre page avec une version optimisée pour
              le SEO, basée sur vos mots-clés.
            </p>
            <Button onClick={handleRewritePage} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4 mr-2" />
              )}
              Réécrire la page
            </Button>
          </div>

          {rewrittenPage && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">
                    {rewrittenPage.title}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {rewrittenPage.wordCount} mots
                  </p>
                </div>
                <CopyButton text={rewrittenPage.content} id="rewrite" />
              </CardHeader>
              <CardContent>
                <div className="mb-4 space-y-2 rounded-lg bg-muted/50 p-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-medium">Meta Title</p>
                      <p className="text-sm">{rewrittenPage.metaTitle}</p>
                    </div>
                    <CopyButton text={rewrittenPage.metaTitle} id="rw-title" />
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-medium">Meta Description</p>
                      <p className="text-sm">
                        {rewrittenPage.metaDescription}
                      </p>
                    </div>
                    <CopyButton text={rewrittenPage.metaDescription} id="rw-desc" />
                  </div>
                </div>
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: rewrittenPage.content }}
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
