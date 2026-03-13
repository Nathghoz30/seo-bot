import { NextRequest, NextResponse } from "next/server";
import { analyzeInternalLinking } from "@/lib/internal-linking";

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        { error: "URL requise" },
        { status: 400 }
      );
    }

    const result = await analyzeInternalLinking(url);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Internal linking error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Erreur lors de l'analyse du maillage interne",
      },
      { status: 500 }
    );
  }
}
