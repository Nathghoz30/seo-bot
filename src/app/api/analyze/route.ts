import { NextRequest, NextResponse } from "next/server";
import { crawlUrl } from "@/lib/crawler";
import { calculateSEOScore } from "@/lib/scorer";
import { extractKeywords } from "@/lib/keywords";
import { generateSEOPlan } from "@/lib/plan-generator";
import { AnalysisResult } from "@/types/seo";
import { checkRateLimit, getClientIP } from "@/lib/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting : 10 analyses par minute par IP
    const ip = getClientIP(request.headers);
    const rl = checkRateLimit(`analyze:${ip}`, { maxRequests: 10, windowSeconds: 60 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de requêtes. Réessayez dans quelques secondes." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
      );
    }

    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL requise" },
        { status: 400 }
      );
    }

    // Validate URL format
    let normalizedUrl = url.trim();
    if (!normalizedUrl.startsWith("http")) {
      normalizedUrl = "https://" + normalizedUrl;
    }

    try {
      new URL(normalizedUrl);
    } catch {
      return NextResponse.json(
        { error: "URL invalide. Vérifiez le format." },
        { status: 400 }
      );
    }

    // Crawl the site
    const crawl = await crawlUrl(normalizedUrl);

    // Calculate SEO score
    const score = calculateSEOScore(crawl);

    // Extract keywords
    const keywords = extractKeywords(crawl);

    // Generate SEO plan
    const plan = generateSEOPlan(crawl, score);

    const result: AnalysisResult = {
      crawl,
      score,
      keywords,
      plan,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("Analysis error:", error);
    const message =
      error instanceof Error ? error.message : "Erreur inconnue";
    return NextResponse.json(
      {
        error: `Impossible d'analyser ce site : ${message}`,
      },
      { status: 500 }
    );
  }
}
