import { Metadata } from "next";
import Link from "next/link";
import { Globe, ArrowLeft, ChevronDown } from "lucide-react";

export const metadata: Metadata = {
  title: "FAQ - SEOBot | Questions fréquentes",
  description:
    "Retrouvez les réponses aux questions fréquentes sur SEOBot : fonctionnement, coût, API, données analysées et plus encore.",
  openGraph: {
    title: "FAQ - SEOBot",
    description: "Toutes les réponses à vos questions sur l'outil d'analyse SEO gratuit SEOBot.",
    type: "website",
  },
};

const faqs = [
  {
    q: "SEOBot est-il vraiment gratuit ?",
    a: "Oui, SEOBot est 100% gratuit. L'audit SEO, le plan d'action, la recherche de mots-clés, le SERP simulator et le maillage interne sont disponibles sans aucun coût. Seules les fonctionnalités de génération IA (articles, refonte) nécessitent une clé API gratuite de Groq ou Gemini.",
  },
  {
    q: "Comment fonctionne l'analyse SEO ?",
    a: "SEOBot crawle votre site web et analyse plus de 20 facteurs SEO : balises meta, structure des headings, images, liens internes/externes, robots.txt, sitemap, temps de chargement, etc. Un score de 0 à 100 est calculé avec des recommandations priorisées.",
  },
  {
    q: "Quelles données sont analysées ?",
    a: "SEOBot analyse uniquement les données publiques de votre site : le HTML, les meta tags, la structure des pages, les images et les liens. Aucune donnée personnelle n'est collectée ni stockée sur nos serveurs.",
  },
  {
    q: "Comment obtenir une clé API pour la génération de contenu ?",
    a: "Pour la génération d'articles et meta tags, vous pouvez obtenir une clé API Groq gratuite sur console.groq.com. Pour la fonctionnalité de refonte, utilisez une clé API Gemini gratuite sur aistudio.google.com. Les deux offrent un quota gratuit généreux.",
  },
  {
    q: "Le Content Gap Detector, comment ça marche ?",
    a: "Le Content Gap Detector compare le contenu de votre site avec celui de vos concurrents. Il identifie les sujets et mots-clés que vos concurrents couvrent mais que vous ne traitez pas encore, et vous suggère du contenu à créer pour combler ces lacunes.",
  },
  {
    q: "Qu'est-ce que la Refonte Complète Automatique ?",
    a: "La refonte automatique crawle votre site, récupère tout le contenu et les images, puis utilise l'IA Gemini pour sélectionner parmi 16 templates Bootstrap 5 professionnels. Le résultat est un ZIP prêt à déployer avec un design moderne et responsive.",
  },
  {
    q: "Mes données sont-elles sauvegardées ?",
    a: "Les analyses sont sauvegardées localement dans votre navigateur (localStorage). Rien n'est envoyé à un serveur externe. Vous pouvez supprimer votre historique à tout moment depuis la page d'accueil.",
  },
  {
    q: "Puis-je utiliser SEOBot pour plusieurs sites ?",
    a: "Absolument ! Vous pouvez analyser autant de sites que vous le souhaitez. L'historique conserve vos 20 dernières analyses pour un accès rapide.",
  },
  {
    q: "Le widget SEO embarquable, c'est quoi ?",
    a: "Le widget est un petit badge que vous pouvez intégrer sur votre site pour afficher votre score SEO en temps réel. Il se met à jour automatiquement et montre à vos visiteurs que vous prenez le SEO au sérieux.",
  },
  {
    q: "Comment fonctionne l'auto-maillage interne ?",
    a: "L'outil analyse les pages de votre site et identifie les opportunités de liens internes. Il vous suggère quelles pages relier entre elles, avec les textes d'ancre optimaux à utiliser pour maximiser le transfert de PageRank.",
  },
];

export default function FAQPage() {
  // Structured data - FAQPage
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.a,
      },
    })),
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
            <Link href="/about" className="hover:text-foreground transition">
              À propos
            </Link>
            <Link href="/faq" className="text-foreground font-medium">
              FAQ
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-16 max-w-3xl">
        {/* Breadcrumb */}
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à l&apos;accueil
        </Link>

        <h1 className="text-4xl font-bold mb-4">Questions fréquentes</h1>
        <p className="text-muted-foreground mb-10">
          Tout ce que vous devez savoir sur SEOBot et ses fonctionnalités.
        </p>

        {/* FAQ Accordion */}
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="group border rounded-lg">
              <summary className="flex items-center justify-between cursor-pointer px-5 py-4 font-medium hover:bg-muted/50 transition rounded-lg list-none">
                <span>{faq.q}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180 shrink-0 ml-2" />
              </summary>
              <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                {faq.a}
              </div>
            </details>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <p className="text-muted-foreground mb-4">
            Vous avez d&apos;autres questions ?
          </p>
          <Link href="/">
            <button className="px-6 py-2.5 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition">
              Tester SEOBot gratuitement
            </button>
          </Link>
        </div>
      </main>

      <footer className="border-t py-8 mt-16">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          SEOBot - Outil d&apos;analyse SEO gratuit.
        </div>
      </footer>
    </div>
  );
}
