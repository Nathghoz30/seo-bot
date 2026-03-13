import { GeneratedPage, SiteStructure } from "@/types/refonte";

/**
 * Petit CSS custom en complément de Bootstrap 5
 * Charte graphique + animations + overrides
 */
export function generateCustomCSS(): string {
  return `/* ============================================
   SEOBot - Custom CSS (complément Bootstrap 5)
   ============================================ */

:root {
  --bs-primary: #2563eb;
  --bs-primary-rgb: 37, 99, 235;
  --seo-primary: #2563eb;
  --seo-primary-dark: #1d4ed8;
  --seo-secondary: #7c3aed;
  --seo-accent: #06b6d4;
  --seo-gradient: linear-gradient(135deg, var(--seo-primary), var(--seo-secondary));
}

/* === GLOBAL === */
body {
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  scroll-behavior: smooth;
}

a {
  transition: color 0.2s, opacity 0.2s;
}

img {
  max-width: 100%;
  height: auto;
}

/* === NAVBAR === */
.navbar {
  backdrop-filter: blur(10px);
  transition: box-shadow 0.3s;
}

.navbar.scrolled {
  box-shadow: 0 2px 20px rgba(0,0,0,0.1);
}

.navbar-brand {
  font-weight: 700;
  font-size: 1.3rem;
  color: var(--seo-primary) !important;
}

/* === HERO === */
.hero-section {
  padding: 5rem 0 4rem;
  background: linear-gradient(135deg, #f8faff 0%, #eef2ff 50%, #f0f4ff 100%);
  position: relative;
  overflow: hidden;
}

.hero-section::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -20%;
  width: 600px;
  height: 600px;
  border-radius: 50%;
  background: rgba(37, 99, 235, 0.05);
  z-index: 0;
}

.hero-section .container {
  position: relative;
  z-index: 1;
}

.hero-section h1 {
  font-weight: 800;
  line-height: 1.15;
  background: var(--seo-gradient);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-section .lead {
  font-size: 1.15rem;
  color: #64748b;
}

/* === SECTIONS === */
.section-padding {
  padding: 4.5rem 0;
}

.section-title {
  font-weight: 700;
  margin-bottom: 0.75rem;
}

.section-subtitle {
  color: #64748b;
  font-size: 1.05rem;
  max-width: 600px;
  margin-bottom: 2.5rem;
}

.bg-light-custom {
  background-color: #f8fafc;
}

/* === CARDS === */
.card {
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  transition: transform 0.3s, box-shadow 0.3s;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0,0,0,0.08);
}

.card-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: rgba(37, 99, 235, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: var(--seo-primary);
  margin-bottom: 1rem;
}

.card-img-top {
  height: 200px;
  object-fit: cover;
}

/* === BUTTONS === */
.btn-primary {
  background: var(--seo-primary);
  border-color: var(--seo-primary);
  font-weight: 600;
  padding: 0.6rem 1.5rem;
  border-radius: 8px;
  transition: all 0.3s;
}

.btn-primary:hover {
  background: var(--seo-primary-dark);
  border-color: var(--seo-primary-dark);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.btn-outline-primary {
  color: var(--seo-primary);
  border-color: var(--seo-primary);
  font-weight: 600;
  padding: 0.6rem 1.5rem;
  border-radius: 8px;
}

.btn-outline-primary:hover {
  background: var(--seo-primary);
  border-color: var(--seo-primary);
}

/* === CTA SECTION === */
.cta-section {
  background: var(--seo-gradient);
  color: #fff;
  padding: 4rem 0;
}

.cta-section .btn {
  background: #fff;
  color: var(--seo-primary);
  font-weight: 700;
  border: none;
}

.cta-section .btn:hover {
  background: #f0f0f0;
  color: var(--seo-primary-dark);
  box-shadow: 0 6px 16px rgba(0,0,0,0.15);
}

/* === FEATURE ICONS === */
.feature-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  background: rgba(37, 99, 235, 0.1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: var(--seo-primary);
}

/* === FOOTER === */
footer {
  background: #1e293b;
  color: #94a3b8;
  padding-top: 3rem;
}

footer a {
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.2s;
}

footer a:hover {
  color: #fff;
}

footer h5, footer h6 {
  color: #f1f5f9;
  font-weight: 600;
}

/* === FORMS === */
.form-control:focus,
.form-select:focus {
  border-color: var(--seo-primary);
  box-shadow: 0 0 0 0.2rem rgba(37, 99, 235, 0.15);
}

/* === ANIMATIONS === */
.fade-in-up {
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.6s ease-out, transform 0.6s ease-out;
}

.fade-in-up.visible {
  opacity: 1;
  transform: translateY(0);
}

/* Staggered animation for grids */
.fade-in-up:nth-child(2) { transition-delay: 0.1s; }
.fade-in-up:nth-child(3) { transition-delay: 0.2s; }
.fade-in-up:nth-child(4) { transition-delay: 0.3s; }
.fade-in-up:nth-child(5) { transition-delay: 0.4s; }
.fade-in-up:nth-child(6) { transition-delay: 0.5s; }

/* === BACK TO TOP === */
#backToTop {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--seo-primary);
  color: #fff;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

#backToTop.visible {
  opacity: 1;
  transform: translateY(0);
}

#backToTop:hover {
  background: var(--seo-primary-dark);
  transform: translateY(-2px);
}

/* === RESPONSIVE FIXES === */
@media (max-width: 768px) {
  .hero-section {
    padding: 3rem 0 2.5rem;
  }
  .hero-section h1 {
    font-size: 2rem;
  }
  .section-padding {
    padding: 3rem 0;
  }
}
`;
}

/**
 * JavaScript pour interactivité
 */
export function generateMainJS(): string {
  return `// ============================================
// SEOBot - Main JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', function() {

  // --- Navbar scroll effect ---
  var navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // --- Scroll animations (Intersection Observer) ---
  var animatedElements = document.querySelectorAll('.fade-in-up');
  if (animatedElements.length > 0 && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    animatedElements.forEach(function(el) {
      observer.observe(el);
    });
  } else {
    // Fallback : show all
    animatedElements.forEach(function(el) {
      el.classList.add('visible');
    });
  }

  // --- Back to top button ---
  var backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', function() {
      if (window.scrollY > 400) {
        backToTop.classList.add('visible');
      } else {
        backToTop.classList.remove('visible');
      }
    });

    backToTop.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      var targetId = this.getAttribute('href');
      if (targetId && targetId !== '#') {
        var target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // Close mobile nav if open
          var navCollapse = document.querySelector('.navbar-collapse.show');
          if (navCollapse) {
            var bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
            if (bsCollapse) bsCollapse.hide();
          }
        }
      }
    });
  });

  // --- Lazy loading images ---
  if ('loading' in HTMLImageElement.prototype) {
    document.querySelectorAll('img[data-src]').forEach(function(img) {
      img.src = img.dataset.src;
    });
  }

  // --- Form validation (Bootstrap) ---
  var forms = document.querySelectorAll('.needs-validation');
  forms.forEach(function(form) {
    form.addEventListener('submit', function(event) {
      if (!form.checkValidity()) {
        event.preventDefault();
        event.stopPropagation();
      }
      form.classList.add('was-validated');
    });
  });

  // --- Active nav link based on current page ---
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach(function(link) {
    var href = link.getAttribute('href');
    if (href === currentPage) {
      link.classList.add('active');
    }
  });

  // --- Animated counter for stats ---
  var counters = document.querySelectorAll('.counter');
  if (counters.length > 0 && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = el.getAttribute('data-target') || el.textContent;
          var numMatch = target.match(/([0-9]+)/);
          if (numMatch) {
            var num = parseInt(numMatch[1]);
            var prefix = target.substring(0, target.indexOf(numMatch[1]));
            var suffix = target.substring(target.indexOf(numMatch[1]) + numMatch[1].length);
            var duration = 1500;
            var start = 0;
            var startTime = null;
            function animate(ts) {
              if (!startTime) startTime = ts;
              var progress = Math.min((ts - startTime) / duration, 1);
              var current = Math.floor(progress * num);
              el.textContent = prefix + current + suffix;
              if (progress < 1) requestAnimationFrame(animate);
              else el.textContent = target;
            }
            requestAnimationFrame(animate);
          }
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.3 });
    counters.forEach(function(c) { counterObserver.observe(c); });
  }

});
`;
}

/**
 * Construit une page HTML complète avec Bootstrap 5, nav, footer
 */
export function buildFullHtmlPage(
  page: GeneratedPage,
  siteStructure: SiteStructure,
  currentFileName: string
): string {
  const navLinks = siteStructure.pages
    .map((p) => {
      const isActive = p.fileName === currentFileName;
      return `            <li class="nav-item">
              <a class="nav-link${isActive ? " active" : ""}" href="${p.fileName}">${escapeHtml(p.title)}</a>
            </li>`;
    })
    .join("\n");

  const footerLinks = siteStructure.pages
    .map((p) => `              <li class="mb-2"><a href="${p.fileName}">${escapeHtml(p.title)}</a></li>`)
    .join("\n");

  const currentYear = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(page.metaTitle)}</title>
  <meta name="description" content="${escapeHtml(page.metaDescription)}">
  <meta name="robots" content="index, follow">
  <link rel="canonical" href="${escapeHtml(page.originalUrl)}">

  <!-- Open Graph -->
  <meta property="og:title" content="${escapeHtml(page.ogTags.title)}">
  <meta property="og:description" content="${escapeHtml(page.ogTags.description)}">
  <meta property="og:type" content="${page.ogTags.type}">
  <meta property="og:url" content="${escapeHtml(page.originalUrl)}">

  <!-- Twitter Card -->
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.ogTags.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.ogTags.description)}">

  <!-- Bootstrap 5.3 CSS -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <!-- Bootstrap Icons -->
  <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
  <!-- Custom CSS -->
  <link rel="stylesheet" href="css/custom.css">
</head>
<body>

  <!-- Navigation -->
  <nav class="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
    <div class="container">
      <a class="navbar-brand" href="index.html">
        <i class="bi bi-globe2 me-2"></i>${escapeHtml(siteStructure.siteName)}
      </a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Menu">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div class="collapse navbar-collapse" id="navbarNav">
        <ul class="navbar-nav ms-auto">
${navLinks}
        </ul>
      </div>
    </div>
  </nav>

  <!-- Contenu principal -->
  <main>
    ${page.htmlContent}
  </main>

  <!-- Footer -->
  <footer class="pt-5 pb-4">
    <div class="container">
      <div class="row">
        <div class="col-lg-4 mb-4">
          <h5><i class="bi bi-globe2 me-2"></i>${escapeHtml(siteStructure.siteName)}</h5>
          <p class="small mt-3">Site optimis\u00e9 pour le r\u00e9f\u00e9rencement naturel (SEO) et l'exp\u00e9rience utilisateur moderne.</p>
        </div>
        <div class="col-lg-4 mb-4">
          <h6 class="text-uppercase mb-3">Navigation</h6>
          <ul class="list-unstyled">
${footerLinks}
          </ul>
        </div>
        <div class="col-lg-4 mb-4">
          <h6 class="text-uppercase mb-3">Contact</h6>
          <p class="small"><i class="bi bi-envelope me-2"></i>contact@${extractDomain(page.originalUrl)}</p>
          <div class="d-flex gap-3 mt-3">
            <a href="#" class="fs-5"><i class="bi bi-facebook"></i></a>
            <a href="#" class="fs-5"><i class="bi bi-twitter-x"></i></a>
            <a href="#" class="fs-5"><i class="bi bi-linkedin"></i></a>
            <a href="#" class="fs-5"><i class="bi bi-instagram"></i></a>
          </div>
        </div>
      </div>
      <hr class="border-secondary">
      <div class="text-center small">
        &copy; ${currentYear} ${escapeHtml(siteStructure.siteName)} - Tous droits r\u00e9serv\u00e9s | Optimis\u00e9 par SEOBot
      </div>
    </div>
  </footer>

  <!-- Back to Top -->
  <button id="backToTop" aria-label="Retour en haut">
    <i class="bi bi-chevron-up"></i>
  </button>

  <!-- Bootstrap 5.3 JS -->
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"><\/script>
  <!-- Custom JS -->
  <script src="js/main.js"><\/script>
</body>
</html>`;
}

/**
 * Génère un sitemap.xml valide
 */
export function generateSitemap(
  baseUrl: string,
  pages: GeneratedPage[]
): string {
  const today = new Date().toISOString().split("T")[0];
  const cleanBase = baseUrl.replace(/\/$/, "");

  const urls = pages
    .map((page) => {
      const loc =
        page.fileName === "index.html"
          ? `${cleanBase}/`
          : `${cleanBase}/${page.fileName}`;
      const priority = page.fileName === "index.html" ? "1.0" : "0.8";
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${priority}</priority>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

/**
 * Génère un robots.txt
 */
export function generateRobotsTxt(baseUrl: string): string {
  const cleanBase = baseUrl.replace(/\/$/, "");
  return `User-agent: *
Allow: /

Sitemap: ${cleanBase}/sitemap.xml
`;
}

// --- Helpers ---

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace("www.", "");
  } catch {
    return "example.com";
  }
}
