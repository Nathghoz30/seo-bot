/**
 * Section Templates — Bootstrap 5 HTML professionnels pré-construits
 * Chaque fonction prend un objet data et retourne du HTML propre.
 * L'IA ne génère JAMAIS de HTML — elle choisit les templates et remplit les données.
 */

// === Helper ===
function esc(str: string | undefined): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nl2br(str: string | undefined): string {
  return esc(str).replace(/\n/g, "<br>");
}

// =============================================================================
// 1. HERO CENTERED — Grand titre gradient centré + sous-titre + 2 boutons CTA
// =============================================================================
export function renderHeroCentered(data: {
  title?: string;
  subtitle?: string;
  cta1Text?: string;
  cta1Link?: string;
  cta2Text?: string;
  cta2Link?: string;
}): string {
  const cta1 = data.cta1Text
    ? `<a href="${esc(data.cta1Link || "#")}" class="btn btn-primary btn-lg px-4 me-2">${esc(data.cta1Text)} <i class="bi bi-arrow-right ms-1"></i></a>`
    : "";
  const cta2 = data.cta2Text
    ? `<a href="${esc(data.cta2Link || "#")}" class="btn btn-outline-primary btn-lg px-4">${esc(data.cta2Text)}</a>`
    : "";

  return `
<section class="hero-section">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-lg-8 text-center fade-in-up">
        <h1 class="display-4 fw-bold mb-3">${esc(data.title)}</h1>
        <p class="lead text-muted mb-4">${esc(data.subtitle)}</p>
        <div class="d-flex justify-content-center flex-wrap gap-2">
          ${cta1}${cta2}
        </div>
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// 2. HERO SPLIT — 50/50 texte à gauche + image à droite
// =============================================================================
export function renderHeroSplit(data: {
  title?: string;
  subtitle?: string;
  text?: string;
  ctaText?: string;
  ctaLink?: string;
  imageSrc?: string;
  imageAlt?: string;
}): string {
  const img = data.imageSrc
    ? `<img src="${esc(data.imageSrc)}" alt="${esc(data.imageAlt || data.title)}" class="img-fluid rounded-3 shadow">`
    : `<div class="bg-light rounded-3 d-flex align-items-center justify-content-center" style="min-height:350px"><i class="bi bi-image text-muted" style="font-size:4rem"></i></div>`;

  return `
<section class="hero-section">
  <div class="container">
    <div class="row align-items-center g-5">
      <div class="col-lg-6 fade-in-up">
        <h1 class="display-5 fw-bold mb-3">${esc(data.title)}</h1>
        <p class="lead text-muted mb-3">${esc(data.subtitle)}</p>
        ${data.text ? `<p class="text-muted mb-4">${esc(data.text)}</p>` : ""}
        ${data.ctaText ? `<a href="${esc(data.ctaLink || "#")}" class="btn btn-primary btn-lg">${esc(data.ctaText)} <i class="bi bi-arrow-right ms-1"></i></a>` : ""}
      </div>
      <div class="col-lg-6 fade-in-up">
        ${img}
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// 3. FEATURES GRID — Grille 3 colonnes avec icônes + titre + description
// =============================================================================
export function renderFeaturesGrid(data: {
  sectionTitle?: string;
  subtitle?: string;
  items?: { icon?: string; title?: string; text?: string }[];
}): string {
  const items = (data.items || [])
    .map(
      (item) => `
      <div class="col-md-6 col-lg-4 fade-in-up">
        <div class="card h-100 border-0 shadow-sm p-4">
          <div class="card-icon mb-3">
            <i class="bi ${esc(item.icon || "bi-star")}"></i>
          </div>
          <h3 class="h5 fw-semibold mb-2">${esc(item.title)}</h3>
          <p class="text-muted small mb-0">${esc(item.text)}</p>
        </div>
      </div>`
    )
    .join("");

  return `
<section class="section-padding">
  <div class="container">
    <div class="text-center mb-5 fade-in-up">
      <h2 class="fw-bold">${esc(data.sectionTitle)}</h2>
      ${data.subtitle ? `<p class="text-muted mx-auto" style="max-width:600px">${esc(data.subtitle)}</p>` : ""}
    </div>
    <div class="row g-4">
      ${items}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 4. SERVICES CARDS — Cards avec image en haut, titre, texte, bouton
// =============================================================================
export function renderServicesCards(data: {
  sectionTitle?: string;
  subtitle?: string;
  items?: { imageSrc?: string; imageAlt?: string; title?: string; text?: string; link?: string; linkText?: string }[];
}): string {
  const items = (data.items || [])
    .map(
      (item) => `
      <div class="col-md-6 col-lg-4 fade-in-up">
        <div class="card h-100 shadow-sm">
          ${item.imageSrc ? `<img src="${esc(item.imageSrc)}" class="card-img-top" alt="${esc(item.imageAlt || item.title)}" style="height:200px;object-fit:cover">` : `<div class="card-img-top bg-light d-flex align-items-center justify-content-center" style="height:200px"><i class="bi bi-image text-muted" style="font-size:3rem"></i></div>`}
          <div class="card-body d-flex flex-column">
            <h3 class="h5 fw-semibold">${esc(item.title)}</h3>
            <p class="text-muted small flex-grow-1">${esc(item.text)}</p>
            ${item.linkText ? `<a href="${esc(item.link || "#")}" class="btn btn-outline-primary btn-sm mt-2">${esc(item.linkText)} <i class="bi bi-arrow-right"></i></a>` : ""}
          </div>
        </div>
      </div>`
    )
    .join("");

  return `
<section class="section-padding bg-light-custom">
  <div class="container">
    <div class="text-center mb-5 fade-in-up">
      <h2 class="fw-bold">${esc(data.sectionTitle)}</h2>
      ${data.subtitle ? `<p class="text-muted mx-auto" style="max-width:600px">${esc(data.subtitle)}</p>` : ""}
    </div>
    <div class="row g-4">
      ${items}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 5. ABOUT SECTION — Image + texte côte à côte
// =============================================================================
export function renderAboutSection(data: {
  sectionTitle?: string;
  text?: string;
  bullets?: string[];
  imageSrc?: string;
  imageAlt?: string;
  ctaText?: string;
  ctaLink?: string;
  imageRight?: boolean;
}): string {
  const bullets = (data.bullets || [])
    .map((b) => `<li class="mb-2"><i class="bi bi-check-circle-fill text-success me-2"></i>${esc(b)}</li>`)
    .join("");

  const img = data.imageSrc
    ? `<img src="${esc(data.imageSrc)}" alt="${esc(data.imageAlt || "")}" class="img-fluid rounded-3 shadow">`
    : `<div class="bg-light rounded-3 d-flex align-items-center justify-content-center" style="min-height:300px"><i class="bi bi-building text-muted" style="font-size:4rem"></i></div>`;

  const textCol = `
    <div class="col-lg-6 fade-in-up">
      <h2 class="fw-bold mb-3">${esc(data.sectionTitle)}</h2>
      <p class="text-muted">${nl2br(data.text)}</p>
      ${bullets ? `<ul class="list-unstyled mt-3">${bullets}</ul>` : ""}
      ${data.ctaText ? `<a href="${esc(data.ctaLink || "#")}" class="btn btn-primary mt-3">${esc(data.ctaText)}</a>` : ""}
    </div>`;
  const imgCol = `<div class="col-lg-6 fade-in-up">${img}</div>`;

  return `
<section class="section-padding">
  <div class="container">
    <div class="row align-items-center g-5">
      ${data.imageRight !== false ? textCol + imgCol : imgCol + textCol}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 6. STATS COUNTER — Bande de chiffres clés
// =============================================================================
export function renderStatsCounter(data: {
  stats?: { number?: string; label?: string; icon?: string }[];
  bgGradient?: boolean;
}): string {
  const items = (data.stats || [])
    .map(
      (s) => `
      <div class="col-6 col-md-3 text-center fade-in-up">
        ${s.icon ? `<i class="bi ${esc(s.icon)} fs-2 mb-2 ${data.bgGradient ? "" : "text-primary"}"></i>` : ""}
        <div class="display-6 fw-bold counter" data-target="${esc(s.number)}">${esc(s.number)}</div>
        <p class="small ${data.bgGradient ? "opacity-75" : "text-muted"} mb-0">${esc(s.label)}</p>
      </div>`
    )
    .join("");

  const cls = data.bgGradient ? "cta-section" : "section-padding bg-light-custom";

  return `
<section class="${cls}">
  <div class="container">
    <div class="row g-4">
      ${items}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 7. TESTIMONIALS — Cards témoignages
// =============================================================================
export function renderTestimonials(data: {
  sectionTitle?: string;
  items?: { quote?: string; name?: string; role?: string; rating?: number }[];
}): string {
  const items = (data.items || [])
    .map(
      (t) => {
        const stars = "★".repeat(t.rating || 5) + "☆".repeat(5 - (t.rating || 5));
        return `
      <div class="col-md-6 col-lg-4 fade-in-up">
        <div class="card h-100 shadow-sm p-4">
          <div class="text-warning mb-2">${stars}</div>
          <p class="text-muted fst-italic mb-3">"${esc(t.quote)}"</p>
          <div class="mt-auto">
            <strong>${esc(t.name)}</strong>
            ${t.role ? `<br><small class="text-muted">${esc(t.role)}</small>` : ""}
          </div>
        </div>
      </div>`;
      }
    )
    .join("");

  return `
<section class="section-padding">
  <div class="container">
    <div class="text-center mb-5 fade-in-up">
      <h2 class="fw-bold">${esc(data.sectionTitle || "Ce que disent nos clients")}</h2>
    </div>
    <div class="row g-4">
      ${items}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 8. CTA GRADIENT — Bandeau d'appel à l'action avec fond gradient
// =============================================================================
export function renderCtaGradient(data: {
  title?: string;
  text?: string;
  buttonText?: string;
  buttonLink?: string;
}): string {
  return `
<section class="cta-section">
  <div class="container text-center fade-in-up">
    <h2 class="display-6 fw-bold mb-3">${esc(data.title)}</h2>
    <p class="lead opacity-75 mb-4 mx-auto" style="max-width:600px">${esc(data.text)}</p>
    ${data.buttonText ? `<a href="${esc(data.buttonLink || "#")}" class="btn btn-lg px-5">${esc(data.buttonText)} <i class="bi bi-arrow-right ms-1"></i></a>` : ""}
  </div>
</section>`;
}

// =============================================================================
// 9. CTA SIMPLE — CTA minimaliste
// =============================================================================
export function renderCtaSimple(data: {
  title?: string;
  text?: string;
  buttonText?: string;
  buttonLink?: string;
}): string {
  return `
<section class="section-padding bg-light-custom">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-lg-8 text-center fade-in-up">
        <h2 class="fw-bold mb-3">${esc(data.title)}</h2>
        <p class="text-muted mb-4">${esc(data.text)}</p>
        ${data.buttonText ? `<a href="${esc(data.buttonLink || "#")}" class="btn btn-primary btn-lg">${esc(data.buttonText)}</a>` : ""}
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// 10. FAQ ACCORDION — Accordion Bootstrap
// =============================================================================
export function renderFaqAccordion(data: {
  sectionTitle?: string;
  items?: { question?: string; answer?: string }[];
}): string {
  const id = "faq" + Math.random().toString(36).slice(2, 8);
  const items = (data.items || [])
    .map(
      (item, i) => `
      <div class="accordion-item">
        <h3 class="accordion-header">
          <button class="accordion-button ${i > 0 ? "collapsed" : ""}" type="button" data-bs-toggle="collapse" data-bs-target="#${id}-${i}">
            ${esc(item.question)}
          </button>
        </h3>
        <div id="${id}-${i}" class="accordion-collapse collapse ${i === 0 ? "show" : ""}" data-bs-parent="#${id}">
          <div class="accordion-body text-muted">${nl2br(item.answer)}</div>
        </div>
      </div>`
    )
    .join("");

  return `
<section class="section-padding">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-lg-8">
        <h2 class="fw-bold text-center mb-5 fade-in-up">${esc(data.sectionTitle || "Questions fréquentes")}</h2>
        <div class="accordion fade-in-up" id="${id}">
          ${items}
        </div>
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// 11. CONTACT FORM — 2 colonnes : infos + formulaire
// =============================================================================
export function renderContactForm(data: {
  sectionTitle?: string;
  text?: string;
  address?: string;
  email?: string;
  phone?: string;
  fields?: { label?: string; type?: string; name?: string; required?: boolean; placeholder?: string }[];
  buttonText?: string;
}): string {
  const fields = (data.fields || [
    { label: "Nom", type: "text", name: "name", required: true, placeholder: "Votre nom" },
    { label: "Email", type: "email", name: "email", required: true, placeholder: "votre@email.com" },
    { label: "Sujet", type: "text", name: "subject", required: false, placeholder: "Sujet de votre message" },
    { label: "Message", type: "textarea", name: "message", required: true, placeholder: "Votre message..." },
  ])
    .map(
      (f) => {
        if (f.type === "textarea") {
          return `
          <div class="mb-3">
            <label class="form-label fw-medium">${esc(f.label)}</label>
            <textarea class="form-control" name="${esc(f.name)}" rows="5" placeholder="${esc(f.placeholder)}" ${f.required ? "required" : ""}></textarea>
          </div>`;
        }
        return `
          <div class="mb-3">
            <label class="form-label fw-medium">${esc(f.label)}</label>
            <input type="${esc(f.type || "text")}" class="form-control" name="${esc(f.name)}" placeholder="${esc(f.placeholder)}" ${f.required ? "required" : ""}>
          </div>`;
      }
    )
    .join("");

  return `
<section class="section-padding bg-light-custom" id="contact">
  <div class="container">
    <h2 class="fw-bold text-center mb-5 fade-in-up">${esc(data.sectionTitle || "Contactez-nous")}</h2>
    <div class="row g-5">
      <div class="col-lg-5 fade-in-up">
        ${data.text ? `<p class="text-muted mb-4">${esc(data.text)}</p>` : ""}
        <div class="d-flex flex-column gap-3">
          ${data.address ? `<div class="d-flex align-items-start gap-3"><i class="bi bi-geo-alt-fill text-primary fs-5"></i><span>${esc(data.address)}</span></div>` : ""}
          ${data.email ? `<div class="d-flex align-items-center gap-3"><i class="bi bi-envelope-fill text-primary fs-5"></i><a href="mailto:${esc(data.email)}">${esc(data.email)}</a></div>` : ""}
          ${data.phone ? `<div class="d-flex align-items-center gap-3"><i class="bi bi-telephone-fill text-primary fs-5"></i><a href="tel:${esc(data.phone)}">${esc(data.phone)}</a></div>` : ""}
        </div>
      </div>
      <div class="col-lg-7 fade-in-up">
        <div class="card shadow-sm p-4">
          <form class="needs-validation" novalidate>
            ${fields}
            <button type="submit" class="btn btn-primary w-100">${esc(data.buttonText || "Envoyer le message")} <i class="bi bi-send ms-1"></i></button>
          </form>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// 12. GALLERY GRID — Galerie d'images responsive
// =============================================================================
export function renderGalleryGrid(data: {
  sectionTitle?: string;
  images?: { src?: string; alt?: string }[];
}): string {
  const imgs = (data.images || [])
    .map(
      (img) => `
      <div class="col-6 col-md-4 col-lg-3 fade-in-up">
        <img src="${esc(img.src)}" alt="${esc(img.alt || "Image")}" class="img-fluid rounded shadow-sm w-100" style="height:200px;object-fit:cover">
      </div>`
    )
    .join("");

  return `
<section class="section-padding">
  <div class="container">
    ${data.sectionTitle ? `<h2 class="fw-bold text-center mb-5 fade-in-up">${esc(data.sectionTitle)}</h2>` : ""}
    <div class="row g-3">
      ${imgs}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 13. PRICING TABLE — 3 colonnes de prix
// =============================================================================
export function renderPricingTable(data: {
  sectionTitle?: string;
  subtitle?: string;
  plans?: { name?: string; price?: string; period?: string; features?: string[]; ctaText?: string; ctaLink?: string; highlighted?: boolean }[];
}): string {
  const plans = (data.plans || [])
    .map(
      (p) => {
        const features = (p.features || [])
          .map((f) => `<li class="list-group-item border-0 px-0"><i class="bi bi-check2 text-success me-2"></i>${esc(f)}</li>`)
          .join("");
        return `
      <div class="col-md-6 col-lg-4 fade-in-up">
        <div class="card h-100 shadow-sm ${p.highlighted ? "border-primary" : ""}">
          ${p.highlighted ? '<div class="card-header bg-primary text-white text-center fw-semibold py-2">Populaire</div>' : ""}
          <div class="card-body text-center d-flex flex-column p-4">
            <h3 class="h5 fw-bold">${esc(p.name)}</h3>
            <div class="my-3">
              <span class="display-5 fw-bold">${esc(p.price)}</span>
              ${p.period ? `<span class="text-muted">/${esc(p.period)}</span>` : ""}
            </div>
            <ul class="list-group list-group-flush text-start mb-4 flex-grow-1">${features}</ul>
            <a href="${esc(p.ctaLink || "#")}" class="btn ${p.highlighted ? "btn-primary" : "btn-outline-primary"} w-100">${esc(p.ctaText || "Choisir")}</a>
          </div>
        </div>
      </div>`;
      }
    )
    .join("");

  return `
<section class="section-padding bg-light-custom">
  <div class="container">
    <div class="text-center mb-5 fade-in-up">
      <h2 class="fw-bold">${esc(data.sectionTitle || "Nos tarifs")}</h2>
      ${data.subtitle ? `<p class="text-muted">${esc(data.subtitle)}</p>` : ""}
    </div>
    <div class="row g-4 justify-content-center">
      ${plans}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 14. TEAM GRID — Grille membres d'équipe
// =============================================================================
export function renderTeamGrid(data: {
  sectionTitle?: string;
  members?: { name?: string; role?: string; imageSrc?: string; imageAlt?: string }[];
}): string {
  const members = (data.members || [])
    .map(
      (m) => `
      <div class="col-6 col-md-4 col-lg-3 fade-in-up">
        <div class="card border-0 shadow-sm text-center p-3">
          ${m.imageSrc ? `<img src="${esc(m.imageSrc)}" alt="${esc(m.imageAlt || m.name)}" class="rounded-circle mx-auto mb-3" style="width:100px;height:100px;object-fit:cover">` : `<div class="rounded-circle mx-auto mb-3 bg-light d-flex align-items-center justify-content-center" style="width:100px;height:100px"><i class="bi bi-person fs-1 text-muted"></i></div>`}
          <h4 class="h6 fw-bold mb-1">${esc(m.name)}</h4>
          <p class="text-muted small mb-0">${esc(m.role)}</p>
        </div>
      </div>`
    )
    .join("");

  return `
<section class="section-padding">
  <div class="container">
    <h2 class="fw-bold text-center mb-5 fade-in-up">${esc(data.sectionTitle || "Notre équipe")}</h2>
    <div class="row g-4 justify-content-center">
      ${members}
    </div>
  </div>
</section>`;
}

// =============================================================================
// 15. CONTENT SECTION — Section texte libre (paragraphes, listes, sous-titres)
// =============================================================================
export function renderContentSection(data: {
  sectionTitle?: string;
  blocks?: { type?: string; content?: string; items?: string[] }[];
}): string {
  const blocks = (data.blocks || [])
    .map((block) => {
      switch (block.type) {
        case "heading":
          return `<h3 class="h4 fw-bold mt-4 mb-2">${esc(block.content)}</h3>`;
        case "paragraph":
          return `<p class="text-muted">${nl2br(block.content)}</p>`;
        case "list":
          return `<ul class="text-muted mb-3">${(block.items || []).map((i) => `<li class="mb-1">${esc(i)}</li>`).join("")}</ul>`;
        case "alert":
          return `<div class="alert alert-info"><i class="bi bi-info-circle me-2"></i>${esc(block.content)}</div>`;
        case "quote":
          return `<blockquote class="blockquote border-start border-primary border-3 ps-3 my-4"><p class="fst-italic text-muted">${esc(block.content)}</p></blockquote>`;
        default:
          return `<p class="text-muted">${nl2br(block.content)}</p>`;
      }
    })
    .join("\n");

  return `
<section class="section-padding">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-lg-8 fade-in-up">
        ${data.sectionTitle ? `<h2 class="fw-bold mb-4">${esc(data.sectionTitle)}</h2>` : ""}
        ${blocks}
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// 16. TIMELINE — Timeline verticale (historique, processus, étapes)
// =============================================================================
export function renderTimelineSection(data: {
  sectionTitle?: string;
  items?: { title?: string; text?: string; date?: string }[];
}): string {
  const items = (data.items || [])
    .map(
      (item, i) => `
      <div class="d-flex gap-3 mb-4 fade-in-up">
        <div class="d-flex flex-column align-items-center">
          <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold" style="width:40px;height:40px;min-width:40px">${i + 1}</div>
          ${i < (data.items || []).length - 1 ? '<div class="flex-grow-1 bg-primary opacity-25" style="width:2px"></div>' : ""}
        </div>
        <div class="pb-4">
          ${item.date ? `<span class="badge bg-primary bg-opacity-10 text-primary mb-2">${esc(item.date)}</span>` : ""}
          <h4 class="h5 fw-semibold">${esc(item.title)}</h4>
          <p class="text-muted mb-0">${esc(item.text)}</p>
        </div>
      </div>`
    )
    .join("");

  return `
<section class="section-padding bg-light-custom">
  <div class="container">
    <div class="row justify-content-center">
      <div class="col-lg-7">
        <h2 class="fw-bold text-center mb-5 fade-in-up">${esc(data.sectionTitle || "Notre parcours")}</h2>
        ${items}
      </div>
    </div>
  </div>
</section>`;
}

// =============================================================================
// REGISTRY — Mapping nom → fonction de rendu
// =============================================================================
export const TEMPLATE_REGISTRY: Record<string, (data: Record<string, unknown>) => string> = {
  "hero-centered": renderHeroCentered as (data: Record<string, unknown>) => string,
  "hero-split": renderHeroSplit as (data: Record<string, unknown>) => string,
  "features-grid": renderFeaturesGrid as (data: Record<string, unknown>) => string,
  "services-cards": renderServicesCards as (data: Record<string, unknown>) => string,
  "about-section": renderAboutSection as (data: Record<string, unknown>) => string,
  "stats-counter": renderStatsCounter as (data: Record<string, unknown>) => string,
  "testimonials": renderTestimonials as (data: Record<string, unknown>) => string,
  "cta-gradient": renderCtaGradient as (data: Record<string, unknown>) => string,
  "cta-simple": renderCtaSimple as (data: Record<string, unknown>) => string,
  "faq-accordion": renderFaqAccordion as (data: Record<string, unknown>) => string,
  "contact-form": renderContactForm as (data: Record<string, unknown>) => string,
  "gallery-grid": renderGalleryGrid as (data: Record<string, unknown>) => string,
  "pricing-table": renderPricingTable as (data: Record<string, unknown>) => string,
  "team-grid": renderTeamGrid as (data: Record<string, unknown>) => string,
  "content-section": renderContentSection as (data: Record<string, unknown>) => string,
  "timeline": renderTimelineSection as (data: Record<string, unknown>) => string,
};

/** Liste des noms de templates disponibles */
export const AVAILABLE_TEMPLATES = Object.keys(TEMPLATE_REGISTRY);
