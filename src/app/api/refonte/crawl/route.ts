import { NextRequest, NextResponse } from "next/server";
import { crawlEntireSite } from "@/lib/site-crawler";

export const maxDuration = 60; // Allow longer crawls on Vercel

export async function POST(request: NextRequest) {
  try {
    const { url, maxPages } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL requise" },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url.startsWith("http") ? url : `https://${url}`);
    } catch {
      return NextResponse.json(
        { error: "URL invalide" },
        { status: 400 }
      );
    }

    const normalizedUrl = url.startsWith("http") ? url : `https://${url}`;
    const pages = Math.min(Math.max(1, maxPages || 20), 20);

    const result = await crawlEntireSite(normalizedUrl, pages);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Refonte crawl error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors du crawl du site",
      },
      { status: 500 }
    );
  }
}
