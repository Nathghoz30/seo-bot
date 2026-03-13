"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ThemeToggle } from "@/components/theme-toggle";
import { AuthButton } from "@/components/auth-button";
import { useHistory } from "@/hooks/use-history";
import {
  Search,
  Zap,
  Target,
  FileText,
  Link2,
  BarChart3,
  ArrowRight,
  Globe,
  Wand2,
  History,
  Trash2,
  ExternalLink,
  Eye,
  Clock,
} from "lucide-react";
import Link from "next/link";

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const { history, remove, clear } = useHistory();
  const router = useRouter();

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setLoading(true);
    router.push(`/results?url=${encodeURIComponent(url.trim())}`);
  };

  const handleDelete = (id: string) => {
    remove(id);
  };

  const handleClear = () => {
    clear();
  };

  const scoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const scoreBg = (score: number) => {
    if (score >= 80) return "bg-green-100 dark:bg-green-950";
    if (score >= 50) return "bg-yellow-100 dark:bg-yellow-950";
    return "bg-red-100 dark:bg-red-950";
  };

  const features = [
    {
      icon: <BarChart3 className="h-6 w-6" />,
      title: "Audit complet",
      desc: "Score SEO détaillé avec analyse technique, contenu et performance.",
    },
    {
      icon: <Target className="h-6 w-6" />,
      title: "Mots-clés intelligents",
      desc: "Suggestions de mots-clés basées sur votre contenu et votre thématique.",
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Contenu prêt à publier",
      desc: "Articles SEO complets générés par IA, optimisés pour vos mots-clés.",
    },
    {
      icon: <Search className="h-6 w-6" />,
      title: "Content Gap Detector",
      desc: "Identifie les sujets que vos concurrents couvrent mais pas vous.",
    },
    {
      icon: <Link2 className="h-6 w-6" />,
      title: "Auto-Maillage",
      desc: "Plan de liens internes optimisé avec les ancres exactes à utiliser.",
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Plan d'action",
      desc: "Checklist priorisée à 30/60/90 jours pour améliorer votre classement.",
    },
    {
      icon: <Eye className="h-6 w-6" />,
      title: "SERP Simulator",
      desc: "Prévisualisez votre site tel qu'il apparaît dans les résultats Google.",
    },
    {
      icon: <Wand2 className="h-6 w-6" />,
      title: "Refonte Complète IA",
      desc: "Redesign automatique de tout votre site avec templates Bootstrap 5 professionnels.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">
              SEO<span className="text-primary">Bot</span>
            </span>
          </div>
          <nav className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition">
                Fonctionnalités
              </a>
              <a href="#how" className="hover:text-foreground transition">
                Comment ça marche
              </a>
              <Link href="/about" className="hover:text-foreground transition">
                À propos
              </Link>
              <Link href="/faq" className="hover:text-foreground transition">
                FAQ
              </Link>
            </div>
            <AuthButton />
            <ThemeToggle />
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container mx-auto px-4 py-20 md:py-32">
        <div className="max-w-3xl mx-auto text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Analysez votre SEO
              <br />
              <span className="text-primary">en 30 secondes</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
              Entrez votre URL et obtenez un audit SEO complet, un plan
              d&apos;action personnalisé et du contenu optimisé prêt à publier.
              100% gratuit.
            </p>
          </div>

          {/* URL Input */}
          <form
            onSubmit={handleAnalyze}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
          >
            <div className="relative flex-1">
              <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pl-10 h-12 text-base"
                disabled={loading}
              />
            </div>
            <Button
              type="submit"
              size="lg"
              className="h-12 px-8"
              disabled={!url.trim() || loading}
            >
              {loading ? (
                "Analyse..."
              ) : (
                <>
                  Analyser
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="text-sm text-muted-foreground">
            Aucune inscription requise. Résultats instantanés.
          </p>
        </div>
      </section>

      {/* Historique */}
      {history.length > 0 && (
        <section className="container mx-auto px-4 pb-16">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">Analyses récentes</h2>
                <span className="text-xs text-muted-foreground">
                  ({history.length})
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5 mr-1" />
                Tout effacer
              </Button>
            </div>

            <div className="grid gap-3">
              {history.slice(0, 5).map((entry) => (
                <Card
                  key={entry.id}
                  className="hover:shadow-md transition-shadow"
                >
                  <CardContent className="py-3 px-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div
                          className={`h-10 w-10 rounded-lg ${scoreBg(entry.score)} flex items-center justify-center font-bold text-sm ${scoreColor(entry.score)} shrink-0`}
                        >
                          {entry.score}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm truncate">
                            {entry.url}
                          </p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {new Date(entry.timestamp).toLocaleDateString(
                                "fr-FR",
                                {
                                  day: "numeric",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }
                              )}
                            </span>
                            <span>
                              {entry.issuesCount} problème
                              {entry.issuesCount > 1 ? "s" : ""}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Link
                          href={`/results?url=${encodeURIComponent(entry.url)}`}
                        >
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDelete(entry.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {history.length > 5 && (
              <p className="text-center text-xs text-muted-foreground mt-3">
                + {history.length - 5} autre{history.length - 5 > 1 ? "s" : ""}{" "}
                analyse{history.length - 5 > 1 ? "s" : ""}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Features */}
      <section id="features" className="container mx-auto px-4 py-20 border-t">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">
            Tout ce qu&apos;il faut pour dominer Google
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Un outil complet qui analyse, recommande et génère du contenu
            optimisé pour votre site.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {features.map((feature, i) => (
            <Card key={i} className="hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                  {feature.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="container mx-auto px-4 py-20 border-t">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Comment ça marche</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {[
            {
              step: "1",
              title: "Entrez votre URL",
              desc: "Collez simplement l'adresse de votre site web.",
            },
            {
              step: "2",
              title: "Analyse automatique",
              desc: "Notre bot crawle votre site et analyse 20+ facteurs SEO.",
            },
            {
              step: "3",
              title: "Résultats & Actions",
              desc: "Recevez votre score, un plan d'action et du contenu optimisé.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center space-y-3">
              <div className="h-12 w-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-lg font-bold mx-auto">
                {item.step}
              </div>
              <h3 className="font-semibold text-lg">{item.title}</h3>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>
            SEOBot - Outil d&apos;analyse SEO gratuit. Propulsé par
            l&apos;intelligence artificielle.
          </p>
        </div>
      </footer>
    </div>
  );
}
