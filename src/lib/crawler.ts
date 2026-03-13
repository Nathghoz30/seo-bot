import * as cheerio from "cheerio";
import { CrawlResult } from "@/types/seo";

export async function crawlUrl(url: string): Promise<CrawlResult> {
  const startTime = Date.now();

  // Normalize URL
  if (!url.startsWith("http")) {
    url = "https://" + url;
  }

  const parsedUrl = new URL(url);
  const baseUrl = parsedUrl.origin;

  // Fetch the page
  const response = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; SEOBot/1.0; +https://seo-bot.vercel.app)",
    },
    redirect: "follow",
  });

  const html = await response.text();
  const $ = cheerio.load(html);
  const loadTime = Date.now() - startTime;

  // Extract title
  const title = $("title").text().trim();

  // Extract meta tags
  const metaDescription =
    $('meta[name="description"]').attr("content") || "";
  const metaKeywords = $('meta[name="keywords"]').attr("content") || "";
  const canonicalUrl =
    $('link[rel="canonical"]').attr("href") || null;

  // Extract headings
  const headings = {
    h1: $("h1")
      .map((_, el) => $(el).text().trim())
      .get(),
    h2: $("h2")
      .map((_, el) => $(el).text().trim())
      .get(),
    h3: $("h3")
      .map((_, el) => $(el).text().trim())
      .get(),
  };

  // Extract images
  const imageList: { src: string; alt: string }[] = [];
  $("img").each((_, el) => {
    imageList.push({
      src: $(el).attr("src") || "",
      alt: $(el).attr("alt") || "",
    });
  });

  const images = {
    total: imageList.length,
    withAlt: imageList.filter((img) => img.alt.length > 0).length,
    withoutAlt: imageList.filter((img) => img.alt.length === 0).length,
    list: imageList.slice(0, 20), // Limit to 20
  };

  // Extract links
  const allLinks: string[] = [];
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (href) allLinks.push(href);
  });

  const internalLinks = allLinks.filter(
    (link) =>
      link.startsWith("/") ||
      link.startsWith(baseUrl) ||
      (!link.startsWith("http") && !link.startsWith("mailto:") && !link.startsWith("#"))
  );
  const externalLinks = allLinks.filter(
    (link) => link.startsWith("http") && !link.startsWith(baseUrl)
  );

  // Extract OG tags
  const ogTags: Record<string, string> = {};
  $('meta[property^="og:"]').each((_, el) => {
    const property = $(el).attr("property") || "";
    const content = $(el).attr("content") || "";
    ogTags[property] = content;
  });

  // Word count (body text)
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();
  const wordCount = bodyText.split(" ").filter((w) => w.length > 0).length;

  // Check robots.txt
  let hasRobotsTxt = false;
  try {
    const robotsRes = await fetch(`${baseUrl}/robots.txt`, {
      signal: AbortSignal.timeout(5000),
    });
    hasRobotsTxt = robotsRes.ok && (await robotsRes.text()).length > 0;
  } catch {
    hasRobotsTxt = false;
  }

  // Check sitemap
  let hasSitemap = false;
  try {
    const sitemapRes = await fetch(`${baseUrl}/sitemap.xml`, {
      signal: AbortSignal.timeout(5000),
    });
    if (sitemapRes.ok) {
      const sitemapText = await sitemapRes.text();
      hasSitemap = sitemapText.includes("<urlset") || sitemapText.includes("<sitemapindex");
    }
    if (!hasSitemap) {
      const indexRes = await fetch(`${baseUrl}/sitemap_index.xml`, {
        signal: AbortSignal.timeout(5000),
      });
      hasSitemap = indexRes.ok;
    }
  } catch {
    hasSitemap = false;
  }

  return {
    url,
    title,
    metaDescription,
    metaKeywords,
    headings,
    images,
    links: {
      internal: internalLinks.length,
      external: externalLinks.length,
      broken: [], // Would need async checking
    },
    hasRobotsTxt,
    hasSitemap,
    canonicalUrl,
    ogTags,
    loadTime,
    wordCount,
    statusCode: response.status,
  };
}
