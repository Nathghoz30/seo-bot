import { NextRequest, NextResponse } from "next/server";
import { redesignPage } from "@/lib/page-redesigner";
import { CrawledPage, SiteStructure, CompetitorGap } from "@/types/refonte";

export async function POST(request: NextRequest) {
  try {
    const { apiKey, page, siteStructure, siteDescription, competitorGaps } =
      await request.json();

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "Clé API Gemini requise" },
        { status: 400 }
      );
    }

    if (!page || !siteStructure) {
      return NextResponse.json(
        { error: "Données de page et structure du site requises" },
        { status: 400 }
      );
    }

    const crawledPage = page as CrawledPage;
    const structure = siteStructure as SiteStructure;
    const gaps = (competitorGaps as CompetitorGap[]) || undefined;

    const generatedPage = await redesignPage(
      apiKey,
      crawledPage,
      structure,
      siteDescription || "",
      gaps
    );

    return NextResponse.json(generatedPage);
  } catch (error) {
    console.error("Refonte generate error:", error);

    const errorMessage =
      error instanceof Error ? error.message : "Erreur de génération";

    const isRateLimit =
      errorMessage.includes("429") ||
      errorMessage.includes("rate") ||
      errorMessage.includes("limit") ||
      errorMessage.includes("quota") ||
      errorMessage.includes("RESOURCE_EXHAUSTED");

    return NextResponse.json(
      {
        error: isRateLimit
          ? "Rate limit Gemini atteint. Réessai automatique dans quelques secondes..."
          : errorMessage,
        retryable: isRateLimit,
      },
      { status: isRateLimit ? 429 : 500 }
    );
  }
}
