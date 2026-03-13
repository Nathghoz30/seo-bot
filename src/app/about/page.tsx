import { Metadata } from "next";
import Link from "next/link";
import { Globe, ArrowLeft, BarChart3, Target, Sparkles, Zap, Link2, Wand2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "À propos - SEOBot | Outil d'analyse SEO gratuit",
  description:
    "Découvrez SEOBot, l'outil gratuit d'analyse SEO propulsé par l'IA. Audit complet, plan d'action personnalisé, génération de contenu et refonte automatique.",
  openGraph: {
    title: "À propos de SEOBot",
    description: "L'outil SEO gratuit propulsé par l'IA pour analyser, optimiser et transformer votre site web.",
    type: "website",
  },
};

export default function AboutPage() {
  const capabilities = [
    {
      icon: <BarChart3 className="h-5 w-5" />,
      title: "Audit SEO complet",
      desc: "Analyse technique, contenu, on-page et performance avec un score détaillé sur 100.",
    },
    {
      icon: <Target className="h-5 w-5" />,
      title: "Recherche de mots-clés",
      desc: "Suggestions intelligentes basées sur votre contenu et votre secteur d'activité.",
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      title: "Génération IA",
      desc: "Articles, meta tags et réécriture de pages optimisés pour le référencement.",
    },
    {
      icon: <Zap className="h-5 w-5" />,
      title: "Plan d'action SEO",
      desc: "Checklist priorisée à 30, 60 et 90 jours pour améliorer votre classement.",
    },
    {
      icon: <Link2 className="h-5 w-5" />,
      title: "Maillage interne",
      desc: "Suggestions de liens internes avec les ancres optimales à utiliser.",
    },
    {
      icon: <Wand2 className="h-5 w-5" />,
      title: "Refonte automatique",
      desc: "Redesign complet de votre site avec des templates Bootstrap 5 professionnels.",
    },
  ];

  // Structured data - Organization
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SEOBot",
    applicationCategory: "WebApplication",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "EUR",
    },
    description:
      "Outil gratuit d'analyse SEO avec audit complet, plan d'action personnalisé et contenu IA.",
  };

  return (
    <div className="min-h-screen bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl">
              SEO<span className="text-primary">Bot</span>
            </span>
          </Link>
          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/about" className="text-foreground font-medium">
              À propos
            </Link>
            <Link href="/faq" className="hover:text-foreground transition">
              FAQ
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 max-w-4xl">
        {/* Breadcrumb */}
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à l&apos;accueil
        </Link>

        {/* Hero */}
        <div className="space-y-4 mb-12">
          <h1 className="text-4xl font-bold">À propos de SEOBot</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            SEOBot est un outil d&apos;analyse SEO gratuit et complet, propulsé par
            l&apos;intelligence artificielle. Il vous permet d&apos;auditer votre site,
            d&apos;obtenir un plan d&apos;action personnalisé et de générer du contenu
            optimisé en quelques secondes.
          </p>
        </div>

        {/* Pourquoi SEOBot */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Pourquoi SEOBot ?</h2>
          <div className="space-y-4 text-muted-foreground">
            <p>
              Le référencement naturel est un levier essentiel pour la visibilité en
              ligne, mais les outils professionnels sont souvent coûteux et complexes.
              SEOBot rend l&apos;analyse SEO accessible à tous : entrepreneurs, freelances,
              développeurs et agences.
            </p>
            <p>
              Notre approche combine l&apos;analyse technique approfondie avec
              l&apos;intelligence artificielle pour fournir des recommandations concrètes et
              actionnables, sans jargon inutile.
            </p>
          </div>
        </section>

        {/* Fonctionnalités */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Nos fonctionnalités</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {capabilities.map((cap, i) => (
              <Card key={i}>
                <CardContent className="pt-5 pb-5">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      {cap.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{cap.title}</h3>
                      <p className="text-sm text-muted-foreground">{cap.desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Stack technique */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold mb-4">Stack technique</h2>
          <div className="flex flex-wrap gap-2">
            {[
              "Next.js",
              "TypeScript",
              "Tailwind CSS",
              "Gemini AI",
              "Groq / Llama",
              "Bootstrap 5",
              "shadcn/ui",
              "Cheerio",
            ].map((tech) => (
              <span
                key={tech}
                className="px-3 py-1.5 bg-muted rounded-full text-sm font-medium"
              >
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="text-center py-8">
          <h2 className="text-2xl font-bold mb-4">Prêt à analyser votre site ?</h2>
          <Link href="/">
            <Button size="lg" className="px-8">
              Lancer une analyse gratuite
            </Button>
          </Link>
        </section>
      </main>

      <footer className="border-t py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          SEOBot - Outil d&apos;analyse SEO gratuit.
        </div>
      </footer>
    </div>
  );
}
