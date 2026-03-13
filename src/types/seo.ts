export interface CrawlResult {
  url: string;
  title: string;
  metaDescription: string;
  metaKeywords: string;
  headings: {
    h1: string[];
    h2: string[];
    h3: string[];
  };
  images: {
    total: number;
    withAlt: number;
    withoutAlt: number;
    list: { src: string; alt: string }[];
  };
  links: {
    internal: number;
    external: number;
    broken: string[];
  };
  hasRobotsTxt: boolean;
  hasSitemap: boolean;
  canonicalUrl: string | null;
  ogTags: Record<string, string>;
  loadTime: number;
  wordCount: number;
  statusCode: number;
}

export interface SEOScore {
  overall: number;
  categories: {
    technical: number;
    content: number;
    onPage: number;
    performance: number;
  };
  issues: SEOIssue[];
}

export interface SEOIssue {
  id: string;
  category: "critical" | "warning" | "info";
  title: string;
  description: string;
  fix: string;
}

export interface AnalysisResult {
  crawl: CrawlResult;
  score: SEOScore;
  keywords: KeywordSuggestion[];
  plan: SEOPlan;
  timestamp: string;
}

export interface KeywordSuggestion {
  keyword: string;
  relevance: number;
  difficulty: "easy" | "medium" | "hard";
  searchVolume: "low" | "medium" | "high";
  type: "short-tail" | "long-tail";
}

export interface SEOPlan {
  urgent: PlanAction[];
  shortTerm: PlanAction[];
  longTerm: PlanAction[];
}

export interface PlanAction {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  completed: boolean;
}
