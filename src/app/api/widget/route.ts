import { NextRequest, NextResponse } from "next/server";
import { crawlUrl } from "@/lib/crawler";
import { calculateSEOScore } from "@/lib/scorer";

export async function GET(request: NextRequest) {
  const url = request.nextUrl.searchParams.get("url");
  const format = request.nextUrl.searchParams.get("format") || "json";

  if (!url) {
    return NextResponse.json({ error: "URL requise" }, { status: 400 });
  }

  try {
    const crawl = await crawlUrl(url);
    const score = calculateSEOScore(crawl);

    if (format === "svg") {
      // Return an SVG badge
      const color =
        score.overall >= 80
          ? "#22c55e"
          : score.overall >= 60
            ? "#eab308"
            : score.overall >= 40
              ? "#f97316"
              : "#ef4444";

      const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="32" viewBox="0 0 120 32">
  <rect width="120" height="32" rx="6" fill="#1a1a2e"/>
  <text x="8" y="21" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#ffffff">SEO Score</text>
  <rect x="80" y="4" width="34" height="24" rx="4" fill="${color}"/>
  <text x="97" y="21" font-family="Arial,sans-serif" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">${score.overall}</text>
</svg>`;

      return new NextResponse(svg, {
        headers: {
          "Content-Type": "image/svg+xml",
          "Cache-Control": "public, max-age=3600",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    if (format === "js") {
      // Return embeddable JavaScript widget
      const color =
        score.overall >= 80
          ? "#22c55e"
          : score.overall >= 60
            ? "#eab308"
            : score.overall >= 40
              ? "#f97316"
              : "#ef4444";

      const grade =
        score.overall >= 90
          ? "A+"
          : score.overall >= 80
            ? "A"
            : score.overall >= 70
              ? "B"
              : score.overall >= 60
                ? "C"
                : score.overall >= 50
                  ? "D"
                  : "F";

      const js = `(function(){
  var c=document.getElementById('seobot-widget');
  if(!c)return;
  c.innerHTML='<div style="display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:8px;background:#1a1a2e;font-family:Arial,sans-serif;cursor:pointer;text-decoration:none;color:#fff" onclick="window.open(\\'${request.nextUrl.origin}/results?url=${encodeURIComponent(url)}\\',\\'_blank\\')">'
    +'<div style="text-align:center">'
    +'<div style="font-size:10px;opacity:0.7">SEO Score</div>'
    +'<div style="font-size:20px;font-weight:bold;color:${color}">${score.overall}</div>'
    +'<div style="font-size:9px;opacity:0.5">Grade ${grade}</div>'
    +'</div>'
    +'<div style="width:1px;height:30px;background:rgba(255,255,255,0.2)"></div>'
    +'<div style="text-align:center">'
    +'<div style="font-size:9px;opacity:0.7">Tech ${score.categories.technical}</div>'
    +'<div style="font-size:9px;opacity:0.7">Content ${score.categories.content}</div>'
    +'<div style="font-size:9px;opacity:0.7">On-Page ${score.categories.onPage}</div>'
    +'</div>'
    +'<div style="font-size:8px;opacity:0.4">by SEOBot</div>'
    +'</div>';
})();`;

      return new NextResponse(js, {
        headers: {
          "Content-Type": "application/javascript",
          "Cache-Control": "public, max-age=3600",
          "Access-Control-Allow-Origin": "*",
        },
      });
    }

    // Default JSON format
    return NextResponse.json(
      {
        url,
        score: score.overall,
        grade:
          score.overall >= 90
            ? "A+"
            : score.overall >= 80
              ? "A"
              : score.overall >= 70
                ? "B"
                : score.overall >= 60
                  ? "C"
                  : score.overall >= 50
                    ? "D"
                    : "F",
        categories: score.categories,
        issueCount: score.issues.length,
      },
      {
        headers: {
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Erreur" },
      { status: 500 }
    );
  }
}
