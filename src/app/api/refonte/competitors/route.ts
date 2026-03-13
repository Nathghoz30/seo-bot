import { NextRequest, NextResponse } from "next/server";
import { analyzeCompetitor, findContentGaps } from "@/lib/content-gap";
import { CrawlResult } from "@/types/seo";
import { CompetitorGap } from "@/types/refonte";

export async function POST(request: NextRequest) {
  try {
    const { userUrl, userTitle, userHeadings, userMeta, competitorUrls } =
      await request.json();

    if (
      !competitorUrls ||
      !Array.isArray(competitorUrls) ||
      competitorUrls.length === 0
    ) {
      return NextResponse.json({ gaps: [] });
    }

    // Filtrer les URLs vides
    const validUrls = competitorUrls
      .filter((u: string) => u && u.trim().length > 0)
      .slice(0, 2); // max 2 concurrents

    if (validUrls.length === 0) {
      return NextResponse.json({ gaps: [] });
    }

    // Analyser chaque concurrent
    const competitorResults = await Promise.allSettled(
      validUrls.map((url: string) => analyzeCompetitor(url))
    );

    const competitors = competitorResults
      .filter((r) => r.status === "fulfilled")
      .map((r) => (r as PromiseFulfilledResult<Awaited<ReturnType<typeof analyzeCompetitor>>>).value);

    if (competitors.length === 0) {
      return NextResponse.json({ gaps: [] });
    }

    // Construire un pseudo CrawlResult pour findContentGaps
    const userCrawl: CrawlResult = {
      url: userUrl || "",
      title: userTitle || "",
      metaDescription: userMeta || "",
      headings: userHeadings || { h1: [], h2: [], h3: [] },
      images: { total: 0, withAlt: 0, withoutAlt: 0, list: [] },
      links: { internal: 0, external: 0, broken: [] },
      hasRobotsTxt: false,
      hasSitemap: false,
      ogTags: {},
      loadTime: 0,
      wordCount: 0,
      metaKeywords: "",
      canonicalUrl: "",
      statusCode: 200,
    };

    const gaps = findContentGaps(userCrawl, competitors);

    // Convertir en CompetitorGap simplifié
    const simplifiedGaps: CompetitorGap[] = gaps.map((g) => ({
      topic: g.topic,
      priority: g.priority,
      suggestedKeywords: g.suggestedKeywords,
    }));

    return NextResponse.json({ gaps: simplifiedGaps });
  } catch (error) {
    console.error("Competitor analysis error:", error);
    return NextResponse.json({ gaps: [] });
  }
}
