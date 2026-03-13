import { TEMPLATE_REGISTRY } from "./section-templates";
import { SectionChoice } from "@/types/refonte";

/**
 * Assemble une page complète à partir des sections choisies par l'IA.
 * Chaque section est rendue via son template pré-construit.
 */
export function renderPage(sections: SectionChoice[]): string {
  if (!sections || sections.length === 0) {
    return `<section class="section-padding"><div class="container text-center"><p class="text-muted">Aucun contenu généré pour cette page.</p></div></section>`;
  }

  const htmlParts: string[] = [];

  for (const section of sections) {
    const templateFn = TEMPLATE_REGISTRY[section.template];

    if (templateFn) {
      try {
        htmlParts.push(templateFn(section.data || {}));
      } catch {
        // Si un template plante, on le skip silencieusement
        console.warn(`Template "${section.template}" error, skipping`);
      }
    } else {
      // Template inconnu → fallback vers content-section
      const fallbackFn = TEMPLATE_REGISTRY["content-section"];
      if (fallbackFn) {
        htmlParts.push(fallbackFn(section.data || {}));
      }
    }
  }

  return htmlParts.join("\n");
}
