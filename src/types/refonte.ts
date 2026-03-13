export interface CrawledImage {
  src: string; // URL absolue de l'image originale
  alt: string;
  localName: string; // nom du fichier local dans le ZIP (ex: "img-01-logo.jpg")
}

export interface CrawledPage {
  url: string;
  path: string;
  title: string;
  metaDescription: string;
  headings: { h1: string[]; h2: string[]; h3: string[] };
  bodyText: string;
  images: CrawledImage[];
  internalLinks: string[];
  externalLinks: string[];
  ogTags: Record<string, string>;
  wordCount: number;
}

export interface SiteCrawlResult {
  baseUrl: string;
  pages: CrawledPage[];
  totalPages: number;
  totalDiscovered: number;
  siteName: string;
  siteDescription: string;
  crawlDuration: number;
}

export interface SectionChoice {
  template: string;
  data: Record<string, unknown>;
}

export interface GeneratedPage {
  originalUrl: string;
  path: string;
  fileName: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  htmlContent: string;
  images: CrawledImage[];
  ogTags: {
    title: string;
    description: string;
    type: string;
  };
}

export interface RefonteProgress {
  phase: "idle" | "crawling" | "analyzing" | "generating" | "packaging" | "done" | "error";
  currentStep: number;
  totalSteps: number;
  currentPageUrl?: string;
  message: string;
  pagesGenerated: GeneratedPage[];
  error?: string;
}

export interface SiteStructure {
  siteName: string;
  pages: { path: string; title: string; fileName: string }[];
}

export interface CompetitorGap {
  topic: string;
  priority: "high" | "medium" | "low";
  suggestedKeywords: string[];
}
