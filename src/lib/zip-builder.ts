"use client";

import JSZip from "jszip";
import { GeneratedPage, SiteStructure, CrawledImage } from "@/types/refonte";
import {
  generateCustomCSS,
  generateMainJS,
  buildFullHtmlPage,
  generateSitemap,
  generateRobotsTxt,
} from "./site-template";

/**
 * Télécharge une image et retourne son contenu en ArrayBuffer
 * Timeout de 8s par image, retourne null si échec
 */
async function downloadImage(imageUrl: string): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(imageUrl, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

/**
 * Assemble toutes les pages générées dans un ZIP téléchargeable
 * Inclut les images téléchargées depuis le site original
 * Exécuté côté client (navigateur)
 */
export async function buildSiteZip(
  pages: GeneratedPage[],
  siteStructure: SiteStructure,
  baseUrl: string,
  onProgress?: (message: string) => void
): Promise<Blob> {
  const zip = new JSZip();
  const root = zip.folder("site-redesign");

  if (!root) throw new Error("Impossible de créer le dossier ZIP");

  // 1. CSS (Bootstrap est via CDN, on ajoute juste le custom)
  const cssFolder = root.folder("css");
  cssFolder?.file("custom.css", generateCustomCSS());

  // 2. JavaScript
  const jsFolder = root.folder("js");
  jsFolder?.file("main.js", generateMainJS());

  // 3. Pages HTML
  for (const page of pages) {
    const fullHtml = buildFullHtmlPage(page, siteStructure, page.fileName);
    root.file(page.fileName, fullHtml);
  }

  // 4. Sitemap
  root.file("sitemap.xml", generateSitemap(baseUrl, pages));

  // 5. robots.txt
  root.file("robots.txt", generateRobotsTxt(baseUrl));

  // 6. Télécharger les images
  const imagesFolder = root.folder("images");
  const allImages = collectUniqueImages(pages);

  if (allImages.length > 0) {
    onProgress?.(`Téléchargement de ${allImages.length} images...`);

    // Télécharger par batch de 5 images simultanément
    const batchSize = 5;
    let downloadedCount = 0;

    for (let i = 0; i < allImages.length; i += batchSize) {
      const batch = allImages.slice(i, i + batchSize);

      const results = await Promise.allSettled(
        batch.map(async (img) => {
          const data = await downloadImage(img.src);
          if (data && data.byteLength > 0) {
            imagesFolder?.file(img.localName, data);
            downloadedCount++;
          }
        })
      );

      onProgress?.(`Images : ${downloadedCount}/${allImages.length} téléchargées...`);
    }

    onProgress?.(`${downloadedCount} images téléchargées avec succès`);
  }

  // 7. README
  root.file(
    "README.md",
    generateReadme(siteStructure, pages)
  );

  // Génération du blob ZIP
  onProgress?.("Compression du ZIP...");
  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  return blob;
}

/**
 * Collecte toutes les images uniques de toutes les pages
 */
function collectUniqueImages(pages: GeneratedPage[]): CrawledImage[] {
  const seen = new Set<string>();
  const unique: CrawledImage[] = [];

  for (const page of pages) {
    if (!page.images) continue;
    for (const img of page.images) {
      if (!seen.has(img.localName)) {
        seen.add(img.localName);
        unique.push(img);
      }
    }
  }

  return unique;
}

/**
 * Génère le README.md du projet
 */
function generateReadme(siteStructure: SiteStructure, pages: GeneratedPage[]): string {
  return `# ${siteStructure.siteName} - Site Redesigné

Ce site a été généré par **SEOBot** avec Bootstrap 5 et une optimisation SEO complète.

## Technologies
- **Bootstrap 5.3.3** (CDN) - Framework CSS responsive
- **Bootstrap Icons** - Icônes vectorielles
- **HTML5 sémantique** - Structure optimisée pour le SEO
- **JavaScript vanilla** - Animations et interactivité

## Structure
\`\`\`
site-redesign/
${pages.map((p) => `  ├── ${p.fileName}`).join("\n")}
  ├── css/
  │   └── custom.css
  ├── js/
  │   └── main.js
  ├── images/
  │   └── (images du site original)
  ├── sitemap.xml
  ├── robots.txt
  └── README.md
\`\`\`

## Déploiement

### Netlify (le plus simple)
Glissez-déposez le dossier sur [app.netlify.com/drop](https://app.netlify.com/drop)

### GitHub Pages
1. Créez un repo GitHub
2. Uploadez les fichiers
3. Settings > Pages > Source: Deploy from branch

### Hébergement classique (OVH, Hostinger...)
Uploadez le contenu via FTP dans le dossier public_html

## Personnalisation
- **Couleurs** : Modifiez les variables CSS dans \`css/custom.css\`
- **Contenu** : Éditez directement les fichiers HTML
- **Images** : Remplacez dans le dossier \`images/\`

---
Généré par SEOBot | ${new Date().toLocaleDateString("fr-FR")}
`;
}

/**
 * Déclenche le téléchargement du ZIP dans le navigateur
 */
export function downloadZip(blob: Blob, siteName: string): void {
  const safeName = siteName
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const fileName = `${safeName || "site"}-redesign.zip`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();

  // Cleanup
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
