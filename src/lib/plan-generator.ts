import { CrawlResult, SEOScore, SEOPlan, PlanAction } from "@/types/seo";

export function generateSEOPlan(
  crawl: CrawlResult,
  score: SEOScore
): SEOPlan {
  const urgent: PlanAction[] = [];
  const shortTerm: PlanAction[] = [];
  const longTerm: PlanAction[] = [];

  // === URGENT (Fix immediately) ===

  if (!crawl.title || crawl.title.length === 0) {
    urgent.push({
      id: "fix-title",
      title: "Ajouter une balise title",
      description:
        "Créez un title de 50-60 caractères avec votre mot-clé principal. Exemple : 'Mot-clé Principal - Votre Marque'",
      priority: "high",
      completed: false,
    });
  }

  if (!crawl.metaDescription) {
    urgent.push({
      id: "fix-meta",
      title: "Ajouter une meta description",
      description:
        "Rédigez une description de 150-160 caractères qui résume votre page et incite au clic. Incluez votre mot-clé principal et un appel à l'action.",
      priority: "high",
      completed: false,
    });
  }

  if (crawl.headings.h1.length === 0) {
    urgent.push({
      id: "fix-h1",
      title: "Ajouter une balise H1",
      description:
        "Ajoutez une H1 unique contenant votre mot-clé principal. Elle doit décrire clairement le contenu de la page.",
      priority: "high",
      completed: false,
    });
  }

  if (!crawl.hasRobotsTxt) {
    urgent.push({
      id: "fix-robots",
      title: "Créer un fichier robots.txt",
      description:
        "Créez un fichier robots.txt à la racine de votre site. Contenu minimal :\nUser-agent: *\nAllow: /\nSitemap: " +
        crawl.url.replace(/\/[^/]*$/, "/sitemap.xml"),
      priority: "high",
      completed: false,
    });
  }

  if (!crawl.hasSitemap) {
    urgent.push({
      id: "fix-sitemap",
      title: "Créer un sitemap XML",
      description:
        "Générez un sitemap.xml listant toutes vos URLs importantes avec leurs dates de dernière modification. Soumettez-le ensuite dans Google Search Console.",
      priority: "high",
      completed: false,
    });
  }

  if (!crawl.url.startsWith("https")) {
    urgent.push({
      id: "fix-https",
      title: "Passer en HTTPS",
      description:
        "Installez un certificat SSL (gratuit avec Let's Encrypt) et redirigez tout le trafic HTTP vers HTTPS. C'est un facteur de classement Google.",
      priority: "high",
      completed: false,
    });
  }

  // === SHORT TERM (1-30 days) ===

  if (crawl.images.withoutAlt > 0) {
    shortTerm.push({
      id: "fix-alt",
      title: "Optimiser les attributs alt des images",
      description: `${crawl.images.withoutAlt} image(s) n'ont pas d'attribut alt. Ajoutez une description pertinente à chaque image incluant des mots-clés naturellement.`,
      priority: "medium",
      completed: false,
    });
  }

  if (Object.keys(crawl.ogTags).length === 0) {
    shortTerm.push({
      id: "fix-og",
      title: "Ajouter les balises Open Graph",
      description:
        "Ajoutez og:title, og:description, og:image, og:url et og:type pour contrôler l'affichage de vos pages sur les réseaux sociaux.",
      priority: "medium",
      completed: false,
    });
  }

  if (crawl.wordCount < 600) {
    shortTerm.push({
      id: "enrich-content",
      title: "Enrichir le contenu de la page",
      description: `Votre page ne contient que ${crawl.wordCount} mots. Visez 1000-1500 mots minimum avec du contenu utile : FAQ, guides, témoignages, descriptions détaillées.`,
      priority: "high",
      completed: false,
    });
  }

  if (crawl.links.internal < 5) {
    shortTerm.push({
      id: "add-internal-links",
      title: "Améliorer le maillage interne",
      description:
        "Ajoutez des liens vers vos pages les plus importantes avec des textes d'ancrage descriptifs contenant des mots-clés.",
      priority: "medium",
      completed: false,
    });
  }

  if (!crawl.canonicalUrl) {
    shortTerm.push({
      id: "fix-canonical",
      title: "Ajouter les balises canonical",
      description:
        'Ajoutez <link rel="canonical" href="URL"> dans le <head> de chaque page pour éviter les problèmes de contenu dupliqué.',
      priority: "medium",
      completed: false,
    });
  }

  shortTerm.push({
    id: "setup-gsc",
    title: "Configurer Google Search Console",
    description:
      "Vérifiez votre site dans Google Search Console pour suivre les performances de recherche, soumettre votre sitemap et identifier les erreurs d'indexation.",
    priority: "high",
    completed: false,
  });

  shortTerm.push({
    id: "setup-analytics",
    title: "Installer Google Analytics",
    description:
      "Installez GA4 pour suivre le trafic, les sources de visiteurs et le comportement des utilisateurs sur votre site.",
    priority: "medium",
    completed: false,
  });

  // === LONG TERM (30-90 days) ===

  longTerm.push({
    id: "content-strategy",
    title: "Créer une stratégie de contenu",
    description:
      "Publiez régulièrement du contenu de qualité (blog, guides, études de cas) ciblant vos mots-clés. Visez 2-4 articles par mois minimum.",
    priority: "high",
    completed: false,
  });

  longTerm.push({
    id: "backlinks",
    title: "Développer les backlinks",
    description:
      "Obtenez des liens depuis des sites de qualité : guest posting, partenariats, annuaires professionnels, relations presse.",
    priority: "high",
    completed: false,
  });

  longTerm.push({
    id: "local-seo",
    title: "Optimiser le SEO local",
    description:
      "Si applicable, créez/optimisez votre fiche Google My Business, inscrivez-vous dans les annuaires locaux et obtenez des avis clients.",
    priority: "medium",
    completed: false,
  });

  longTerm.push({
    id: "schema-markup",
    title: "Implémenter les données structurées (Schema.org)",
    description:
      "Ajoutez des données structurées (JSON-LD) pour aider Google à comprendre votre contenu : Organisation, Article, FAQ, Produit, etc.",
    priority: "medium",
    completed: false,
  });

  longTerm.push({
    id: "core-web-vitals",
    title: "Optimiser les Core Web Vitals",
    description:
      "Améliorez LCP, FID et CLS en optimisant les images, le JavaScript et la stabilité visuelle de vos pages.",
    priority: "medium",
    completed: false,
  });

  return { urgent, shortTerm, longTerm };
}
