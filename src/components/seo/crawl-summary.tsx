"use client";

import { CrawlResult } from "@/types/seo";
import {
  Globe,
  FileText,
  Image,
  Link2,
  Clock,
  Shield,
  Map,
  Tag,
} from "lucide-react";

interface CrawlSummaryProps {
  crawl: CrawlResult;
}

export function CrawlSummary({ crawl }: CrawlSummaryProps) {
  const items = [
    {
      icon: <Globe className="h-4 w-4" />,
      label: "Status",
      value: `HTTP ${crawl.statusCode}`,
      ok: crawl.statusCode === 200,
    },
    {
      icon: <FileText className="h-4 w-4" />,
      label: "Title",
      value: crawl.title || "Manquant",
      ok: !!crawl.title,
    },
    {
      icon: <Tag className="h-4 w-4" />,
      label: "Meta Description",
      value: crawl.metaDescription
        ? `${crawl.metaDescription.length} car.`
        : "Manquante",
      ok: !!crawl.metaDescription,
    },
    {
      icon: <FileText className="h-4 w-4" />,
      label: "Mots",
      value: crawl.wordCount.toLocaleString(),
      ok: crawl.wordCount >= 300,
    },
    {
      icon: <Image className="h-4 w-4" />,
      label: "Images",
      value: `${crawl.images.total} (${crawl.images.withAlt} avec alt)`,
      ok: crawl.images.withoutAlt === 0,
    },
    {
      icon: <Link2 className="h-4 w-4" />,
      label: "Liens",
      value: `${crawl.links.internal} int. / ${crawl.links.external} ext.`,
      ok: crawl.links.internal >= 3,
    },
    {
      icon: <Shield className="h-4 w-4" />,
      label: "robots.txt",
      value: crawl.hasRobotsTxt ? "Présent" : "Manquant",
      ok: crawl.hasRobotsTxt,
    },
    {
      icon: <Map className="h-4 w-4" />,
      label: "Sitemap",
      value: crawl.hasSitemap ? "Présent" : "Manquant",
      ok: crawl.hasSitemap,
    },
    {
      icon: <Clock className="h-4 w-4" />,
      label: "Temps de chargement",
      value: `${(crawl.loadTime / 1000).toFixed(2)}s`,
      ok: crawl.loadTime < 2000,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {items.map((item) => (
        <div
          key={item.label}
          className={`flex items-center gap-3 rounded-lg border p-3 ${
            item.ok
              ? "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30"
              : "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30"
          }`}
        >
          <div
            className={
              item.ok
                ? "text-green-600 dark:text-green-400"
                : "text-red-600 dark:text-red-400"
            }
          >
            {item.icon}
          </div>
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="text-sm font-medium truncate">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
