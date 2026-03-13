import { NextRequest, NextResponse } from "next/server";
import { crawlUrl } from "@/lib/crawler";
import { analyzeCompetitor, findContentGaps } from "@/lib/content-gap";
import { checkRateLimit, getClientIP } from "@/lib/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting : 10 analyses gap par minute par IP
    const ip = getClientIP(request.headers);
    const rl = checkRateLimit(`content-gap:${ip}`, { maxRequests: 10, windowSeconds: 60 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de requêtes. Réessayez dans quelques secondes." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
      );
    }

    const { url, competitors } = await request.json();

    if (!url || !competitors || !Array.isArray(competitors) || competitors.length === 0) {
      return NextResponse.json(
        { error: "URL et au moins un concurrent requis" },
        { status: 400 }
      );
    }

    // Crawl user's site
    const userCrawl = await crawlUrl(url);

    // Analyze competitors in parallel
    const competitorResults = await Promise.allSettled(
      competitors.slice(0, 5).map((compUrl: string) => analyzeCompetitor(compUrl))
    );

    const successfulCompetitors = competitorResults
      .filter((r) => r.status === "fulfilled")
      .map((r) => (r as PromiseFulfilledResult<Awaited<ReturnType<typeof analyzeCompetitor>>>).value);

    if (successfulCompetitors.length === 0) {
      return NextResponse.json(
        { error: "Impossible d'analyser les concurrents. Vérifiez les URLs." },
        { status: 400 }
      );
    }

    // Find content gaps
    const gaps = findContentGaps(userCrawl, successfulCompetitors);

    return NextResponse.json({
      userSite: {
        url: userCrawl.url,
        topics: [
          ...userCrawl.headings.h1,
          ...userCrawl.headings.h2,
        ],
        keywords: userCrawl.metaKeywords
          ? userCrawl.metaKeywords.split(",").map((k) => k.trim())
          : [],
      },
      competitors: successfulCompetitors,
      gaps,
    });
  } catch (error) {
    console.error("Content gap error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur inconnue" },
      { status: 500 }
    );
  }
}
