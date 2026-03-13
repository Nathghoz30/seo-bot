import { GoogleGenerativeAI } from "@google/generative-ai";
import { CrawledPage, GeneratedPage, SiteStructure, CompetitorGap, SectionChoice } from "@/types/refonte";
import { AVAILABLE_TEMPLATES } from "./section-templates";
import { renderPage } from "./template-renderer";

/**
 * Tente de réparer un JSON malformé retourné par l'IA.
 * Gère : troncature, virgules trailing, strings non terminées, brackets manquants.
 */
function repairJson(raw: string): string {
  let json = raw.trim();

  // Retirer les backticks markdown si présents
  json = json.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```$/i, "").trim();

  // Si le JSON ne commence pas par {, chercher le premier {
  const firstBrace = json.indexOf("{");
  if (firstBrace > 0) {
    json = json.slice(firstBrace);
  }

  // Compter les accolades et crochets ouverts/fermés
  let inString = false;
  let escaped = false;
  let openBraces = 0;
  let openBrackets = 0;
  let lastValidPos = 0;

  for (let i = 0; i < json.length; i++) {
    const ch = json[i];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (ch === "\\") {
      escaped = true;
      continue;
    }

    if (ch === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (ch === "{") openBraces++;
    else if (ch === "}") openBraces--;
    else if (ch === "[") openBrackets++;
    else if (ch === "]") openBrackets--;

    // Tracker la dernière position valide (après un } ou ] qui balance)
    if (openBraces >= 0 && openBrackets >= 0) {
      lastValidPos = i;
    }
  }

  // Si on est coincé dans une string non terminée, fermer la string
  if (inString) {
    // Chercher la dernière quote valide et tronquer après
    // Ou simplement fermer la string
    json = json + '"';
    inString = false;
  }

  // Retirer les virgules trailing avant } ou ]
  json = json.replace(/,\s*([\]}])/g, "$1");

  // Recompter après les corrections
  openBraces = 0;
  openBrackets = 0;
  inString = false;
  escaped = false;

  for (let i = 0; i < json.length; i++) {
    const ch = json[i];
    if (escaped) { escaped = false; continue; }
    if (ch === "\\") { escaped = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === "{") openBraces++;
    else if (ch === "}") openBraces--;
    else if (ch === "[") openBrackets++;
    else if (ch === "]") openBrackets--;
  }

  // Fermer les brackets/braces manquants
  while (openBrackets > 0) {
    json += "]";
    openBrackets--;
  }
  while (openBraces > 0) {
    json += "}";
    openBraces--;
  }

  // Dernier nettoyage : retirer les virgules trailing
  json = json.replace(/,\s*([\]}])/g, "$1");

  return json;
}

/**
 * Tente de parser du JSON, avec réparation en cas d'échec.
 */
function safeJsonParse(raw: string): Record<string, unknown> {
  // Tentative 1 : parse direct après nettoyage basique
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    // Tentative 2 : réparation complète
    console.warn("JSON parse failed, attempting repair...");
  }

  try {
    const repaired = repairJson(raw);
    return JSON.parse(repaired);
  } catch {
    // Tentative 3 : extraction avec regex
    console.warn("JSON repair failed, attempting regex extraction...");
  }

  try {
    // Extraire juste le tableau sections si possible
    const sectionsMatch = raw.match(/"sections"\s*:\s*\[([\s\S]*?)\]\s*(?:,|\})/);
    const metaTitleMatch = raw.match(/"metaTitle"\s*:\s*"([^"]*?)"/);
    const metaDescMatch = raw.match(/"metaDescription"\s*:\s*"([^"]*?)"/);

    if (sectionsMatch) {
      // Essayer de parser les sections individuellement
      const sectionsStr = sectionsMatch[1];
      const sectionRegex = /\{\s*"template"\s*:\s*"([^"]+)"\s*,\s*"data"\s*:\s*(\{[\s\S]*?\})\s*\}/g;
      const sections: Array<{ template: string; data: Record<string, unknown> }> = [];

      let match;
      while ((match = sectionRegex.exec(sectionsStr)) !== null) {
        try {
          const data = JSON.parse(match[2]);
          sections.push({ template: match[1], data });
        } catch {
          // Skip cette section si elle est malformée
          console.warn(`Skipping malformed section: ${match[1]}`);
        }
      }

      if (sections.length > 0) {
        return {
          sections,
          metaTitle: metaTitleMatch?.[1] || "",
          metaDescription: metaDescMatch?.[1] || "",
          ogTitle: metaTitleMatch?.[1] || "",
          ogDescription: metaDescMatch?.[1] || "",
        };
      }
    }
  } catch {
    console.warn("Regex extraction also failed");
  }

  // Fallback ultime : retourner un objet vide avec sections vides
  throw new Error("Impossible de parser la réponse JSON de Gemini après plusieurs tentatives de réparation");
}

export async function redesignPage(
  apiKey: string,
  page: CrawledPage,
  siteStructure: SiteStructure,
  siteDescription: string,
  competitorGaps?: CompetitorGap[]
): Promise<GeneratedPage> {
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const otherPages = siteStructure.pages
    .filter((p) => p.path !== page.path)
    .map((p) => `- ${p.title} (${p.fileName})`)
    .join("\n");

  const headingsList = [
    ...page.headings.h1.map((h) => `H1: ${h}`),
    ...page.headings.h2.map((h) => `H2: ${h}`),
    ...page.headings.h3.slice(0, 5).map((h) => `H3: ${h}`),
  ].join("\n");

  const imagesList = page.images
    .slice(0, 15)
    .map((img) => `- images/${img.localName} (alt: "${img.alt || "Image"}")`)
    .join("\n");

  let gapsSection = "";
  if (competitorGaps && competitorGaps.length > 0) {
    const topGaps = competitorGaps
      .filter((g) => g.priority === "high" || g.priority === "medium")
      .slice(0, 5);
    if (topGaps.length > 0) {
      gapsSection = `
SUJETS MANQUANTS (trouvés chez les concurrents — intègre-les naturellement) :
${topGaps.map((g) => `- ${g.topic} (mots-clés: ${g.suggestedKeywords.join(", ")})`).join("\n")}`;
    }
  }

  const isHomepage = page.path === "/" || page.path === "";

  const prompt = `Tu es un architecte web expert. Tu dois concevoir la structure d'une page web en choisissant parmi des templates pré-construits et en fournissant le contenu pour chacun.

=== SITE ===
Nom: ${siteStructure.siteName}
Description: ${siteDescription || "Non disponible"}
Page: ${page.path} ${isHomepage ? "(PAGE D'ACCUEIL)" : ""}
Titre: ${page.title || "Sans titre"}

=== CONTENU ORIGINAL (PRÉSERVER ET ENRICHIR) ===
${page.bodyText.slice(0, 2500)}

=== STRUCTURE ORIGINALE ===
${headingsList || "Aucun heading"}

=== IMAGES DISPONIBLES ===
${imagesList || "Aucune image"}

=== AUTRES PAGES DU SITE ===
${otherPages || "Aucune"}
${gapsSection}

=== TEMPLATES DISPONIBLES ===
${AVAILABLE_TEMPLATES.map((t) => `"${t}"`).join(", ")}

Détails des templates et leurs champs data :

1. "hero-centered" → { title, subtitle, cta1Text, cta1Link, cta2Text, cta2Link }
2. "hero-split" → { title, subtitle, text, ctaText, ctaLink, imageSrc, imageAlt }
3. "features-grid" → { sectionTitle, subtitle, items: [{ icon (bi-xxx), title, text }] } (3-6 items, icônes: bi-check-circle, bi-lightning, bi-shield-check, bi-clock, bi-gear, bi-graph-up, bi-people, bi-star, bi-trophy, bi-heart, bi-tools, bi-phone, bi-envelope, bi-globe, bi-building, bi-camera, bi-palette, bi-code-slash)
4. "services-cards" → { sectionTitle, subtitle, items: [{ imageSrc, imageAlt, title, text, link, linkText }] }
5. "about-section" → { sectionTitle, text, bullets: ["..."], imageSrc, imageAlt, ctaText, ctaLink, imageRight: true/false }
6. "stats-counter" → { stats: [{ number, label, icon }], bgGradient: true/false }
7. "testimonials" → { sectionTitle, items: [{ quote, name, role, rating (1-5) }] }
8. "cta-gradient" → { title, text, buttonText, buttonLink }
9. "cta-simple" → { title, text, buttonText, buttonLink }
10. "faq-accordion" → { sectionTitle, items: [{ question, answer }] }
11. "contact-form" → { sectionTitle, text, address, email, phone, buttonText }
12. "gallery-grid" → { sectionTitle, images: [{ src, alt }] }
13. "pricing-table" → { sectionTitle, subtitle, plans: [{ name, price, period, features: [], ctaText, ctaLink, highlighted: true/false }] }
14. "team-grid" → { sectionTitle, members: [{ name, role, imageSrc, imageAlt }] }
15. "content-section" → { sectionTitle, blocks: [{ type: "heading"|"paragraph"|"list"|"alert"|"quote", content: "...", items: ["..."] }] }
16. "timeline" → { sectionTitle, items: [{ title, text, date }] }

=== RÈGLES ===
- Choisis 4 à 8 sections par page, dans un ordre logique
- ${isHomepage ? "La homepage DOIT commencer par hero-centered ou hero-split" : "Les pages internes commencent par hero-centered ou content-section avec un titre"}
- PRÉSERVE TOUT le contenu original — enrichis-le, ne le supprime pas
- Utilise les images disponibles dans les templates (imageSrc: "images/img-01-xxx.jpg")
- Pour les liens internes, utilise les fichiers des autres pages (ex: "services.html", "contact.html")
- Les textes doivent être professionnels, engageants et optimisés SEO
- Pour les icônes Bootstrap Icons, utilise le préfixe "bi-" (ex: "bi-check-circle")
- Ne mets PAS "bi bi-xxx" dans les données, juste "bi-xxx"
${gapsSection ? "- Intègre les sujets manquants dans des sections pertinentes (content-section, features-grid, faq-accordion)" : ""}

=== FORMAT JSON STRICT ===
{
  "sections": [
    { "template": "hero-centered", "data": { ... } },
    { "template": "features-grid", "data": { ... } },
    ...
  ],
  "metaTitle": "Meta title optimisé (50-60 caractères)",
  "metaDescription": "Meta description (150-160 caractères)",
  "ogTitle": "Titre Open Graph",
  "ogDescription": "Description Open Graph"
}

Réponds UNIQUEMENT avec le JSON valide, sans markdown ni backticks.
IMPORTANT: Assure-toi que le JSON est complet et valide. Pas de virgule trailing. Ferme bien tous les { } et [ ].`;

  // Fonction de génération avec retry
  const generate = async (attempt: number): Promise<Record<string, unknown>> => {
    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: attempt === 1 ? 0.7 : 0.4, // Température plus basse au retry
        maxOutputTokens: 8192, // Augmenté pour éviter troncature
        responseMimeType: "application/json",
      },
    });

    const responseText = result.response.text();
    return safeJsonParse(responseText);
  };

  // Tentative 1, puis retry si échec
  let parsed: Record<string, unknown>;
  try {
    parsed = await generate(1);
  } catch (firstError) {
    console.warn(`Génération tentative 1 échouée pour ${page.path}, retry...`, firstError);
    try {
      // Attendre 2s avant retry
      await new Promise((r) => setTimeout(r, 2000));
      parsed = await generate(2);
    } catch (secondError) {
      console.error(`Génération tentative 2 échouée pour ${page.path}`, secondError);
      // Fallback minimal : page avec un content-section basique
      parsed = {
        sections: [
          {
            template: "hero-centered",
            data: {
              title: page.title || page.headings.h1[0] || "Bienvenue",
              subtitle: page.metaDescription || "",
              cta1Text: "En savoir plus",
              cta1Link: "#content",
              cta2Text: "",
              cta2Link: "",
            },
          },
          {
            template: "content-section",
            data: {
              sectionTitle: page.headings.h2[0] || "Nos services",
              blocks: [
                { type: "paragraph", content: page.bodyText.slice(0, 1500) || "Contenu en cours de préparation." },
              ],
            },
          },
        ],
        metaTitle: page.title || "Page",
        metaDescription: page.metaDescription || "",
        ogTitle: page.title || "",
        ogDescription: page.metaDescription || "",
      };
    }
  }

  // Cast le résultat parsé
  const parsedSections = (parsed.sections || []) as Array<{ template: string; data: Record<string, unknown> }>;
  const metaTitle = (parsed.metaTitle as string) || page.title || "Page";
  const metaDesc = (parsed.metaDescription as string) || page.metaDescription || "";
  const ogTitle = (parsed.ogTitle as string) || metaTitle;
  const ogDesc = (parsed.ogDescription as string) || metaDesc;

  // Rendre les sections en HTML via nos templates
  const sections: SectionChoice[] = parsedSections;
  const htmlContent = renderPage(sections);

  // Determine file name from path
  const fileName =
    page.path === "/" || page.path === ""
      ? "index.html"
      : page.path
          .replace(/^\//, "")
          .replace(/\/$/, "")
          .replace(/\//g, "-")
          .replace(/[^a-zA-Z0-9-]/g, "") + ".html";

  // Titre de la page : premier heading du hero, ou titre original
  const firstSectionTitle = parsedSections[0]?.data?.title as string | undefined;

  return {
    originalUrl: page.url,
    path: page.path,
    fileName,
    title: firstSectionTitle || page.title || "Page",
    metaTitle,
    metaDescription: metaDesc,
    htmlContent,
    images: page.images,
    ogTags: {
      title: ogTitle,
      description: ogDesc,
      type: "website",
    },
  };
}
