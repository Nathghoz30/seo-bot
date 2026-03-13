import { CrawlResult, SEOScore, SEOIssue } from "@/types/seo";

export function calculateSEOScore(crawl: CrawlResult): SEOScore {
  const issues: SEOIssue[] = [];
  let technicalScore = 100;
  let contentScore = 100;
  let onPageScore = 100;
  let performanceScore = 100;

  // === TECHNICAL CHECKS ===

  // robots.txt
  if (!crawl.hasRobotsTxt) {
    technicalScore -= 15;
    issues.push({
      id: "no-robots",
      category: "critical",
      title: "Fichier robots.txt manquant",
      description:
        "Votre site n'a pas de fichier robots.txt, ce qui empêche Google de comprendre quelles pages indexer.",
      fix: 'Créez un fichier robots.txt à la racine de votre site avec au minimum :\nUser-agent: *\nAllow: /\nSitemap: https://votresite.com/sitemap.xml',
    });
  }

  // sitemap.xml
  if (!crawl.hasSitemap) {
    technicalScore -= 15;
    issues.push({
      id: "no-sitemap",
      category: "critical",
      title: "Sitemap XML manquant",
      description:
        "Aucun sitemap.xml trouvé. Google utilise le sitemap pour découvrir vos pages plus efficacement.",
      fix: "Générez un sitemap.xml listant toutes vos pages importantes et soumettez-le dans Google Search Console.",
    });
  }

  // Canonical URL
  if (!crawl.canonicalUrl) {
    technicalScore -= 5;
    issues.push({
      id: "no-canonical",
      category: "warning",
      title: "Balise canonical manquante",
      description:
        "La balise canonical aide Google à identifier la version principale de votre page en cas de contenu dupliqué.",
      fix: 'Ajoutez <link rel="canonical" href="URL_DE_LA_PAGE" /> dans le <head> de chaque page.',
    });
  }

  // HTTPS
  if (!crawl.url.startsWith("https")) {
    technicalScore -= 20;
    issues.push({
      id: "no-https",
      category: "critical",
      title: "Site non sécurisé (pas de HTTPS)",
      description:
        "Google pénalise les sites sans HTTPS. C'est un facteur de classement direct.",
      fix: "Installez un certificat SSL (gratuit avec Let's Encrypt) et redirigez tout le trafic HTTP vers HTTPS.",
    });
  }

  // Status code
  if (crawl.statusCode !== 200) {
    technicalScore -= 25;
    issues.push({
      id: "bad-status",
      category: "critical",
      title: `Code HTTP ${crawl.statusCode}`,
      description: `Votre page retourne un code ${crawl.statusCode} au lieu de 200. Cela peut empêcher l'indexation.`,
      fix: "Vérifiez la configuration de votre serveur et assurez-vous que la page retourne un code 200.",
    });
  }

  // === CONTENT CHECKS ===

  // Title
  if (!crawl.title) {
    contentScore -= 25;
    issues.push({
      id: "no-title",
      category: "critical",
      title: "Balise title manquante",
      description:
        "La balise <title> est le facteur on-page le plus important pour le SEO.",
      fix: "Ajoutez une balise <title> unique de 50-60 caractères incluant votre mot-clé principal.",
    });
  } else if (crawl.title.length < 30) {
    contentScore -= 10;
    issues.push({
      id: "title-short",
      category: "warning",
      title: "Title trop court",
      description: `Votre title fait ${crawl.title.length} caractères. Google recommande entre 50 et 60 caractères.`,
      fix: "Allongez votre title en ajoutant des mots-clés secondaires ou votre nom de marque.",
    });
  } else if (crawl.title.length > 60) {
    contentScore -= 5;
    issues.push({
      id: "title-long",
      category: "info",
      title: "Title trop long",
      description: `Votre title fait ${crawl.title.length} caractères. Il sera tronqué dans Google (max ~60).`,
      fix: "Raccourcissez votre title à 60 caractères maximum en gardant les mots-clés importants en début.",
    });
  }

  // Meta description
  if (!crawl.metaDescription) {
    contentScore -= 15;
    issues.push({
      id: "no-meta-desc",
      category: "critical",
      title: "Meta description manquante",
      description:
        "Sans meta description, Google génère un extrait automatique souvent peu attractif.",
      fix: "Ajoutez une meta description de 150-160 caractères, persuasive et incluant vos mots-clés.",
    });
  } else if (crawl.metaDescription.length < 120) {
    contentScore -= 5;
    issues.push({
      id: "meta-desc-short",
      category: "warning",
      title: "Meta description trop courte",
      description: `Votre meta description fait ${crawl.metaDescription.length} caractères (recommandé: 150-160).`,
      fix: "Enrichissez votre meta description pour utiliser tout l'espace disponible dans les résultats Google.",
    });
  }

  // H1
  if (crawl.headings.h1.length === 0) {
    contentScore -= 20;
    issues.push({
      id: "no-h1",
      category: "critical",
      title: "Aucune balise H1",
      description:
        "La balise H1 indique à Google le sujet principal de votre page. Elle est essentielle.",
      fix: "Ajoutez une seule balise H1 en haut de votre page, contenant votre mot-clé principal.",
    });
  } else if (crawl.headings.h1.length > 1) {
    contentScore -= 10;
    issues.push({
      id: "multiple-h1",
      category: "warning",
      title: `${crawl.headings.h1.length} balises H1 détectées`,
      description:
        "Il est recommandé de n'avoir qu'une seule balise H1 par page pour un signal SEO clair.",
      fix: "Gardez une seule H1 et convertissez les autres en H2.",
    });
  }

  // Word count
  if (crawl.wordCount < 300) {
    contentScore -= 20;
    issues.push({
      id: "thin-content",
      category: "critical",
      title: "Contenu trop mince",
      description: `Seulement ${crawl.wordCount} mots détectés. Google considère les pages avec peu de contenu comme de faible qualité.`,
      fix: "Enrichissez votre contenu pour atteindre au minimum 800-1000 mots avec du contenu utile et unique.",
    });
  } else if (crawl.wordCount < 600) {
    contentScore -= 10;
    issues.push({
      id: "low-content",
      category: "warning",
      title: "Contenu insuffisant",
      description: `${crawl.wordCount} mots détectés. Les pages bien classées ont généralement 1000+ mots.`,
      fix: "Ajoutez du contenu pertinent : FAQ, témoignages, descriptions détaillées, guides...",
    });
  }

  // === ON-PAGE CHECKS ===

  // Images without alt
  if (crawl.images.withoutAlt > 0) {
    const penalty = Math.min(crawl.images.withoutAlt * 3, 20);
    onPageScore -= penalty;
    issues.push({
      id: "images-no-alt",
      category: "warning",
      title: `${crawl.images.withoutAlt} image(s) sans attribut alt`,
      description:
        "Les attributs alt aident Google à comprendre vos images et améliorent l'accessibilité.",
      fix: "Ajoutez un attribut alt descriptif et incluant des mots-clés pertinents à chaque image.",
    });
  }

  // No images at all
  if (crawl.images.total === 0) {
    onPageScore -= 10;
    issues.push({
      id: "no-images",
      category: "info",
      title: "Aucune image détectée",
      description:
        "Les images enrichissent le contenu et peuvent apparaître dans Google Images, apportant du trafic supplémentaire.",
      fix: "Ajoutez des images pertinentes avec des attributs alt optimisés.",
    });
  }

  // OG tags
  if (Object.keys(crawl.ogTags).length === 0) {
    onPageScore -= 10;
    issues.push({
      id: "no-og-tags",
      category: "warning",
      title: "Balises Open Graph manquantes",
      description:
        "Les balises OG contrôlent l'apparence de vos liens sur les réseaux sociaux (Facebook, LinkedIn...).",
      fix: "Ajoutez les balises og:title, og:description, og:image et og:url dans le <head>.",
    });
  }

  // Internal links
  if (crawl.links.internal < 3) {
    onPageScore -= 15;
    issues.push({
      id: "few-internal-links",
      category: "warning",
      title: "Peu de liens internes",
      description: `Seulement ${crawl.links.internal} lien(s) interne(s). Le maillage interne aide Google à découvrir et comprendre vos pages.`,
      fix: "Ajoutez des liens vers vos autres pages importantes avec des textes d'ancrage descriptifs.",
    });
  }

  // === PERFORMANCE CHECKS ===

  if (crawl.loadTime > 3000) {
    performanceScore -= 25;
    issues.push({
      id: "slow-load",
      category: "critical",
      title: `Temps de chargement élevé (${(crawl.loadTime / 1000).toFixed(1)}s)`,
      description:
        "Google pénalise les sites lents. Un temps de chargement idéal est sous 2 secondes.",
      fix: "Optimisez vos images, activez la compression GZIP, utilisez un CDN et minimisez le JavaScript.",
    });
  } else if (crawl.loadTime > 2000) {
    performanceScore -= 10;
    issues.push({
      id: "moderate-load",
      category: "warning",
      title: `Temps de chargement moyen (${(crawl.loadTime / 1000).toFixed(1)}s)`,
      description:
        "Le temps de chargement pourrait être amélioré pour une meilleure expérience utilisateur.",
      fix: "Envisagez de compresser les images et d'utiliser le lazy loading.",
    });
  }

  // Clamp scores
  technicalScore = Math.max(0, Math.min(100, technicalScore));
  contentScore = Math.max(0, Math.min(100, contentScore));
  onPageScore = Math.max(0, Math.min(100, onPageScore));
  performanceScore = Math.max(0, Math.min(100, performanceScore));

  const overall = Math.round(
    technicalScore * 0.3 +
      contentScore * 0.3 +
      onPageScore * 0.25 +
      performanceScore * 0.15
  );

  // Sort issues by severity
  const severityOrder = { critical: 0, warning: 1, info: 2 };
  issues.sort((a, b) => severityOrder[a.category] - severityOrder[b.category]);

  return {
    overall,
    categories: {
      technical: technicalScore,
      content: contentScore,
      onPage: onPageScore,
      performance: performanceScore,
    },
    issues,
  };
}
