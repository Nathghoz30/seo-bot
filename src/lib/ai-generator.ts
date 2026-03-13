import Groq from "groq-sdk";

const getGroqClient = (apiKey: string) =>
  new Groq({ apiKey, dangerouslyAllowBrowser: false });

export interface GeneratedArticle {
  title: string;
  metaTitle: string;
  metaDescription: string;
  content: string; // HTML content
  wordCount: number;
  targetKeywords: string[];
}

export interface GeneratedMetaTags {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogType: string;
}

export async function generateArticle(
  apiKey: string,
  topic: string,
  keywords: string[],
  siteContext: string,
  language: string = "fr"
): Promise<GeneratedArticle> {
  const groq = getGroqClient(apiKey);

  const prompt = `Tu es un expert en rédaction SEO. Génère un article complet et optimisé pour le référencement sur le sujet suivant.

Sujet : ${topic}
Mots-clés à intégrer naturellement : ${keywords.join(", ")}
Contexte du site : ${siteContext}
Langue : ${language === "fr" ? "Français" : "English"}

Règles :
- L'article doit faire entre 1200 et 1800 mots
- Utilise une structure avec H1, H2, H3 (en balises HTML)
- Intègre les mots-clés naturellement (densité ~1-2%)
- Ajoute une introduction engageante et une conclusion avec appel à l'action
- Utilise des listes à puces quand c'est pertinent
- Le ton doit être professionnel mais accessible
- Optimise pour l'intention de recherche informationnelle
- Ajoute des paragraphes courts (max 3-4 phrases)

Format de sortie en JSON strict :
{
  "title": "Le titre H1 de l'article",
  "metaTitle": "Le meta title (50-60 caractères)",
  "metaDescription": "La meta description (150-160 caractères)",
  "content": "Le contenu HTML complet de l'article avec balises h2, h3, p, ul, li, strong",
  "targetKeywords": ["mot-clé 1", "mot-clé 2", "mot-clé 3"]
}

Réponds UNIQUEMENT avec le JSON, sans texte avant ou après.`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    temperature: 0.7,
    max_tokens: 4096,
    response_format: { type: "json_object" },
  });

  const responseText = completion.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(responseText);

  const wordCount = (parsed.content || "")
    .replace(/<[^>]*>/g, "")
    .split(/\s+/)
    .filter((w: string) => w.length > 0).length;

  return {
    title: parsed.title || topic,
    metaTitle: parsed.metaTitle || `${topic} - Guide Complet`,
    metaDescription: parsed.metaDescription || `Découvrez tout sur ${topic}. Guide complet et conseils pratiques.`,
    content: parsed.content || "",
    wordCount,
    targetKeywords: parsed.targetKeywords || keywords,
  };
}

export async function generateMetaTags(
  apiKey: string,
  pageUrl: string,
  currentTitle: string,
  currentDescription: string,
  pageContent: string
): Promise<GeneratedMetaTags> {
  const groq = getGroqClient(apiKey);

  const truncatedContent = pageContent.slice(0, 2000);

  const prompt = `Tu es un expert SEO. Génère des meta tags optimisés pour cette page web.

URL : ${pageUrl}
Title actuel : ${currentTitle || "Aucun"}
Description actuelle : ${currentDescription || "Aucune"}
Extrait du contenu : ${truncatedContent}

Règles :
- Meta title : 50-60 caractères, mot-clé principal en premier
- Meta description : 150-160 caractères, persuasive avec appel à l'action
- Inclus les balises Open Graph

Format JSON strict :
{
  "title": "meta title optimisé",
  "description": "meta description optimisée",
  "ogTitle": "titre Open Graph",
  "ogDescription": "description Open Graph",
  "ogType": "website"
}

Réponds UNIQUEMENT avec le JSON.`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    temperature: 0.5,
    max_tokens: 1024,
    response_format: { type: "json_object" },
  });

  const responseText = completion.choices[0]?.message?.content || "{}";
  return JSON.parse(responseText);
}

export async function rewritePage(
  apiKey: string,
  pageUrl: string,
  currentContent: string,
  targetKeywords: string[]
): Promise<GeneratedArticle> {
  const groq = getGroqClient(apiKey);

  const truncatedContent = currentContent.slice(0, 3000);

  const prompt = `Tu es un expert en rédaction SEO. Réécris et optimise le contenu de cette page web pour améliorer son référencement.

URL : ${pageUrl}
Mots-clés cibles : ${targetKeywords.join(", ")}
Contenu actuel (extrait) : ${truncatedContent}

Règles :
- Garde le sens et l'intention du contenu original
- Améliore la structure avec des H2/H3 pertinents
- Intègre les mots-clés naturellement
- Enrichis le contenu (vise 1000-1500 mots minimum)
- Améliore la lisibilité (paragraphes courts, listes)
- Ajoute un appel à l'action en conclusion

Format JSON strict :
{
  "title": "Nouveau titre H1 optimisé",
  "metaTitle": "Meta title (50-60 car.)",
  "metaDescription": "Meta description (150-160 car.)",
  "content": "Contenu HTML réécrit avec h2, h3, p, ul, li, strong",
  "targetKeywords": ["mot-clé 1", "mot-clé 2"]
}

Réponds UNIQUEMENT avec le JSON.`;

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    temperature: 0.7,
    max_tokens: 4096,
    response_format: { type: "json_object" },
  });

  const responseText = completion.choices[0]?.message?.content || "{}";
  const parsed = JSON.parse(responseText);

  const wordCount = (parsed.content || "")
    .replace(/<[^>]*>/g, "")
    .split(/\s+/)
    .filter((w: string) => w.length > 0).length;

  return {
    title: parsed.title || "Page Optimisée",
    metaTitle: parsed.metaTitle || "",
    metaDescription: parsed.metaDescription || "",
    content: parsed.content || "",
    wordCount,
    targetKeywords: parsed.targetKeywords || targetKeywords,
  };
}
