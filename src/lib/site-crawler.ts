import * as cheerio from "cheerio";
import { CrawledPage, CrawledImage, SiteCrawlResult } from "@/types/refonte";

let globalImageCounter = 0;

export async function crawlEntireSite(
  baseUrl: string,
  maxPages: number = 20
): Promise<SiteCrawlResult> {
  const startTime = Date.now();
  globalImageCounter = 0;

  if (!baseUrl.startsWith("http")) {
    baseUrl = "https://" + baseUrl;
  }

  const parsedBase = new URL(baseUrl);
  const origin = parsedBase.origin;

  const visited = new Set<string>();
  const queue: string[] = [baseUrl];
  const pages: CrawledPage[] = [];
  const seenPaths = new Set<string>(); // Anti-doublon par path normalisé

  // BFS crawl
  while (queue.length > 0 && pages.length < maxPages) {
    // Take a batch of up to 3 URLs
    const batch = queue.splice(0, Math.min(3, maxPages - pages.length));

    const results = await Promise.allSettled(
      batch
        .filter((url) => {
          const normalized = normalizeUrl(url);
          if (visited.has(normalized)) return false;
          visited.add(normalized);
          return true;
        })
        .map((url) => crawlSinglePage(url, origin))
    );

    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        const { page, discoveredLinks } = result.value;

        // Anti-doublon par path normalisé
        const normalizedPath = normalizePagePath(page.path);
        if (seenPaths.has(normalizedPath)) continue;
        seenPaths.add(normalizedPath);

        pages.push(page);

        // Add new links to queue
        for (const link of discoveredLinks) {
          const normalized = normalizeUrl(link);
          if (!visited.has(normalized) && link.startsWith(origin)) {
            queue.push(link);
          }
        }
      }
    }

    // Small delay between batches
    if (queue.length > 0 && pages.length < maxPages) {
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  // Extract site info from homepage
  const homepage = pages.find((p) => normalizePagePath(p.path) === "/") || pages[0];
  const siteName = extractSiteName(homepage);
  const siteDescription = homepage?.metaDescription || "";

  return {
    baseUrl: origin,
    pages,
    totalPages: pages.length,
    totalDiscovered: visited.size,
    siteName,
    siteDescription,
    crawlDuration: Date.now() - startTime,
  };
}

async function crawlSinglePage(
  url: string,
  origin: string
): Promise<{
  page: CrawledPage;
  discoveredLinks: string[];
} | null> {
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; SEOBot/1.0; +https://seo-bot.vercel.app)",
      },
      redirect: "follow",
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) return null;

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) return null;

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $("title").text().trim();
    const metaDescription =
      $('meta[name="description"]').attr("content") || "";

    // Headings
    const headings = {
      h1: $("h1").map((_, el) => $(el).text().trim()).get(),
      h2: $("h2").map((_, el) => $(el).text().trim()).get(),
      h3: $("h3").map((_, el) => $(el).text().trim()).get(),
    };

    // Extract body text (remove nav, footer, scripts)
    const $clone = cheerio.load(html);
    $clone("script, style, nav, footer, header, aside, [role='navigation'], noscript").remove();
    const bodyText = $clone("main, article, .content, [role='main'], body")
      .first()
      .text()
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 3000);

    const wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;

    // Images - résoudre en URLs absolues avec noms locaux
    const images: CrawledImage[] = [];
    const seenImageSrcs = new Set<string>();
    $("img").each((_, el) => {
      const rawSrc = $(el).attr("src") || "";
      const alt = $(el).attr("alt") || "";
      if (!rawSrc || rawSrc.startsWith("data:")) return;

      try {
        // Résoudre en URL absolue
        const absoluteSrc = new URL(rawSrc, url).href;
        if (seenImageSrcs.has(absoluteSrc)) return;
        seenImageSrcs.add(absoluteSrc);

        // Générer un nom local unique
        const ext = getImageExtension(absoluteSrc);
        const safeName = alt
          .toLowerCase()
          .replace(/[^a-z0-9]/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "")
          .slice(0, 30);
        globalImageCounter++;
        const localName = `img-${String(globalImageCounter).padStart(2, "0")}-${safeName || "image"}.${ext}`;

        images.push({ src: absoluteSrc, alt, localName });
      } catch {
        // URL invalide, skip
      }
    });

    // Links
    const internalLinks: string[] = [];
    const externalLinks: string[] = [];
    const discoveredLinks: string[] = [];

    $("a[href]").each((_, el) => {
      const href = $(el).attr("href") || "";
      try {
        let absoluteUrl = "";
        if (href.startsWith("/") && !href.startsWith("//")) {
          absoluteUrl = origin + href;
        } else if (href.startsWith(origin)) {
          absoluteUrl = href;
        } else if (href.startsWith("http")) {
          externalLinks.push(href);
          return;
        } else if (!href.startsWith("#") && !href.startsWith("mailto:") && !href.startsWith("tel:") && !href.startsWith("javascript:")) {
          absoluteUrl = new URL(href, url).href;
        }

        if (absoluteUrl && absoluteUrl.startsWith(origin)) {
          // Only HTML pages, not assets
          const cleanUrl = absoluteUrl.split("#")[0].split("?")[0];
          if (
            !cleanUrl.match(/\.(jpg|jpeg|png|gif|svg|webp|pdf|zip|css|js|ico|woff|woff2|ttf|eot|mp4|mp3|avi|mov)$/i)
          ) {
            internalLinks.push(cleanUrl);
            discoveredLinks.push(cleanUrl);
          }
        }
      } catch {
        // Invalid URL, skip
      }
    });

    // OG tags
    const ogTags: Record<string, string> = {};
    $('meta[property^="og:"]').each((_, el) => {
      ogTags[$(el).attr("property") || ""] = $(el).attr("content") || "";
    });

    // Calculate path
    const parsedUrl = new URL(url);
    const path = parsedUrl.pathname || "/";

    return {
      page: {
        url,
        path,
        title,
        metaDescription,
        headings,
        bodyText,
        images: images.slice(0, 30), // max 30 images par page
        internalLinks: [...new Set(internalLinks)],
        externalLinks: [...new Set(externalLinks)].slice(0, 10),
        ogTags,
        wordCount,
      },
      discoveredLinks: [...new Set(discoveredLinks)],
    };
  } catch {
    return null;
  }
}

function extractSiteName(page: CrawledPage | undefined): string {
  if (!page) return "Mon Site";

  // Try OG site_name
  if (page.ogTags["og:site_name"]) return page.ogTags["og:site_name"];

  // Try to extract from title (usually "Page Title | Site Name" or "Page Title - Site Name")
  const titleParts = page.title.split(/[|\-–—]/);
  if (titleParts.length > 1) {
    return titleParts[titleParts.length - 1].trim();
  }

  // Fallback to domain
  try {
    return new URL(page.url).hostname.replace("www.", "");
  } catch {
    return "Mon Site";
  }
}

/**
 * Normalise un path pour détecter les doublons :
 * /, /index, /index.html, /index.php, vide → tous identiques "/"
 * /about/, /about, /about/index.html → tous identiques "/about"
 */
function normalizePagePath(path: string): string {
  let p = path
    .toLowerCase()
    .replace(/\/+$/, "") // retire les trailing slashes
    .replace(/\?.*$/, "") // retire les query strings
    .replace(/#.*$/, ""); // retire les fragments

  // Retirer les index.* à la fin
  p = p.replace(/\/index\.(html?|php|asp|aspx|jsp)$/i, "");
  p = p.replace(/\/index$/i, "");

  // Path vide = racine
  if (p === "" || p === "/") return "/";

  // S'assurer que ça commence par /
  if (!p.startsWith("/")) p = "/" + p;

  return p;
}

function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    const path = normalizePagePath(u.pathname);
    return `${u.origin}${path}`;
  } catch {
    return url
      .replace(/\/+$/, "")
      .replace(/\?.*$/, "")
      .replace(/#.*$/, "")
      .toLowerCase();
  }
}

function getImageExtension(urlStr: string): string {
  try {
    const pathname = new URL(urlStr).pathname;
    const match = pathname.match(/\.(jpg|jpeg|png|gif|svg|webp|avif|ico|bmp)$/i);
    if (match) return match[1].toLowerCase();
  } catch {
    // ignore
  }
  return "jpg"; // default
}
