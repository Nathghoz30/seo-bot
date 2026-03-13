import { NextRequest, NextResponse } from "next/server";
import { generateArticle, generateMetaTags, rewritePage } from "@/lib/ai-generator";
import { checkRateLimit, getClientIP } from "@/lib/rate-limiter";

export async function POST(request: NextRequest) {
  try {
    // Rate limiting : 20 générations par minute par IP
    const ip = getClientIP(request.headers);
    const rl = checkRateLimit(`generate:${ip}`, { maxRequests: 20, windowSeconds: 60 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Trop de requêtes. Réessayez dans quelques secondes." },
        { status: 429, headers: { "Retry-After": String(Math.ceil((rl.resetAt - Date.now()) / 1000)) } }
      );
    }

    const body = await request.json();
    const { type, apiKey } = body;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Clé API Groq requise. Obtenez-la gratuitement sur console.groq.com" },
        { status: 400 }
      );
    }

    switch (type) {
      case "article": {
        const { topic, keywords, siteContext } = body;
        if (!topic) {
          return NextResponse.json({ error: "Sujet requis" }, { status: 400 });
        }
        const article = await generateArticle(
          apiKey,
          topic,
          keywords || [],
          siteContext || "",
          "fr"
        );
        return NextResponse.json(article);
      }

      case "meta": {
        const { pageUrl, currentTitle, currentDescription, pageContent } = body;
        if (!pageUrl) {
          return NextResponse.json({ error: "URL requise" }, { status: 400 });
        }
        const meta = await generateMetaTags(
          apiKey,
          pageUrl,
          currentTitle || "",
          currentDescription || "",
          pageContent || ""
        );
        return NextResponse.json(meta);
      }

      case "rewrite": {
        const { pageUrl, currentContent, targetKeywords } = body;
        if (!pageUrl) {
          return NextResponse.json({ error: "URL requise" }, { status: 400 });
        }
        const rewritten = await rewritePage(
          apiKey,
          pageUrl,
          currentContent || "",
          targetKeywords || []
        );
        return NextResponse.json(rewritten);
      }

      default:
        return NextResponse.json(
          { error: "Type invalide. Utilisez: article, meta, rewrite" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Generate error:", error);
    const message = error instanceof Error ? error.message : "Erreur inconnue";

    if (message.includes("Invalid API Key") || message.includes("401")) {
      return NextResponse.json(
        { error: "Clé API Groq invalide. Vérifiez votre clé sur console.groq.com" },
        { status: 401 }
      );
    }

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
