#!/usr/bin/env node
/**
 * BigBird Reviews — Zero-Dependency Static Site Generator
 * Compiles src/data/*.json + src/templates/*.html + src/assets/* into dist/
 * Run with: node scripts/build.mjs
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");

const readText = (p) => fs.readFileSync(p, "utf8");
const readJson = (p) => JSON.parse(readText(p));
const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });
const writeFile = (p, content) => {
  ensureDir(path.dirname(p));
  fs.writeFileSync(p, content, "utf8");
};

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}

function escapeXml(value) {
  return escapeHtml(value);
}

function fillTemplate(template, vars) {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_match, key) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : "";
  });
}

function formatDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });
}

function minifyCss(css) {
  // Safe minifier: preserves whitespace around +, -, ~, > so clamp()/calc() never break
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .replace(/\s*([{};,])\s*/g, "$1")
    .replace(/:\s+/g, ":")
    .replace(/;}/g, "}")
    .trim();
}

function copyDir(srcDir, destDir, excludeDirs = new Set()) {
  if (!fs.existsSync(srcDir)) return;
  ensureDir(destDir);
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.isDirectory() && excludeDirs.has(entry.name)) continue;
    const s = path.join(srcDir, entry.name);
    const d = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d, excludeDirs);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

function absoluteUrl(siteUrl, relPath) {
  const base = siteUrl.replace(/\/+$/, "");
  const clean = relPath.startsWith("/") ? relPath : `/${relPath}`;
  return `${base}${clean}`;
}

function renderStatusBadge(dataMode) {
  if (dataMode === "hands-on") {
    return '<span class="badge badge--hands-on">Hands-On</span>';
  }
  if (dataMode === "research-based") {
    return '<span class="badge badge--research">Research Brief</span>';
  }
  return '<span class="badge badge--sample">Sample Data</span>';
}

function methodLabel(dataMode) {
  if (dataMode === "hands-on") return "Hands-on evaluation";
  if (dataMode === "research-based") return "Research & spec analysis";
  return "Sample data (template demo)";
}

function renderSampleBanner(dataMode, kind = "product") {
  if (dataMode !== "sample") return "";
  const subject =
    kind === "comparison"
      ? "comparison uses fictional sample entries"
      : "entry uses fictional sample data";
  return `<div class="notice notice--sample" role="note">
    <span class="notice__title">Sample Data — Template Demonstration</span>
    <p>This ${subject} to preview the BigBird Reviews layout, pros/cons ledger, and specification tables. It does not claim real-world testing of any commercial brand, carries no active Amazon affiliate tag, and is set to <code>noindex</code> so search engines ignore it until real reviewed products are added.</p>
  </div>`;
}

function renderWebpSource(imageObj) {
  if (!imageObj || !imageObj.webp) return "";
  return `<source srcset="${escapeAttr(imageObj.webp)}" type="image/webp">`;
}

function isAffiliateUrl(url) {
  if (!url) return false;
  return /amazon\.com|amzn\.to|link\.amazon|awin1\.com|sjv\.io|anrdoezrs\.net|tkqlhce\.com|avantlink\.com|rakuten/i.test(
    url
  );
}

function renderAffiliateCta(product, variant = "rail") {
  const isSample =
    product.dataMode === "sample" ||
    !product.affiliateUrl ||
    product.affiliateUrl.startsWith("#");
  const cls = variant === "inline" ? "btn btn--amazon btn--amazon-inline" : "btn btn--amazon";

  if (isSample) {
    return `<a class="${cls}" href="/affiliate-disclosure/#sample-data-note" data-sample-cta="true">Preview CTA &mdash; Replace With Amazon Link</a>`;
  }
  if (isAffiliateUrl(product.affiliateUrl)) {
    const label = product.ctaLabel || "Check Current Price on Amazon";
    return `<a class="${cls}" href="${escapeAttr(product.affiliateUrl)}" target="_blank" rel="sponsored nofollow noopener noreferrer">${escapeHtml(label)} &rarr;</a>`;
  }
  const label = product.ctaLabel || "View Official Manufacturer Page";
  return `<a class="${cls}" href="${escapeAttr(product.affiliateUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)} &rarr;</a>`;
}

function affiliateNote(product) {
  if (product.dataMode === "sample") {
    return "Template placeholder: replace affiliateUrl in src/data/products.json with your official Amazon Associates link before launch. No live price or availability is shown.";
  }
  if (isAffiliateUrl(product.affiliateUrl)) {
    return "As an Amazon Associate I earn from qualifying purchases. Prices and availability change frequently on Amazon.";
  }
  return "Direct editorial link to the manufacturer's official website for live specifications and photos. No static prices are listed.";
}

function jsonLdScripts(schemaObjects) {
  return schemaObjects
    .map((obj) => {
      const payload = { "@context": "https://schema.org", ...obj };
      const safeJson = JSON.stringify(payload).replace(/</g, "\\u003c");
      return `<script type="application/ld+json">${safeJson}</script>`;
    })
    .join("\n  ");
}

function breadcrumbSchema(siteUrl, trail) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: absoluteUrl(siteUrl, item.url)
    }))
  };
}

function buildNav(items, currentUrl) {
  return items
    .map((item) => {
      const isCurrent =
        currentUrl === item.url ||
        (item.url !== "/" && currentUrl.startsWith(item.url));
      return `<a href="${escapeAttr(item.url)}"${isCurrent ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`;
    })
    .join("\n      ");
}

function buildFooterList(items) {
  return items
    .map((item) => `<li><a href="${escapeAttr(item.url)}">${escapeHtml(item.label)}</a></li>`)
    .join("\n          ");
}

function buildFontsCssAndPreloads() {
  const fontsDir = path.join(SRC, "assets", "fonts");
  const files = fs.existsSync(fontsDir)
    ? fs.readdirSync(fontsDir).filter((f) => f.endsWith(".woff2")).sort()
    : [];

  let fontFaceCss = "";
  const preloads = [];

  for (const file of files) {
    const lower = file.toLowerCase();
    const isItalic = lower.includes("italic");
    let family = null;
    if (lower.includes("newsreader")) family = "Newsreader";
    else if (lower.includes("public-sans") || lower.includes("publicsans")) family = "Public Sans";

    if (!family) continue;
    fontFaceCss += `@font-face{font-family:"${family}";font-style:${isItalic ? "italic" : "normal"};font-weight:300 700;font-display:swap;src:url("/assets/fonts/${file}") format("woff2");}`;
    if (!isItalic) {
      preloads.push(
        `<link rel="preload" href="/assets/fonts/${escapeAttr(file)}" as="font" type="font/woff2" crossorigin>`
      );
    }
  }
  return { fontFaceCss, preloadsHtml: preloads.join("\n  ") };
}

function build() {
  const site = readJson(path.join(SRC, "data", "site.json"));
  const categories = readJson(path.join(SRC, "data", "categories.json"));
  const products = readJson(path.join(SRC, "data", "products.json"));
  const comparisons = readJson(path.join(SRC, "data", "comparisons.json"));
  const guides = readJson(path.join(SRC, "data", "guides.json"));
  const authors = readJson(path.join(SRC, "data", "authors.json"));

  const categoryMap = new Map(categories.map((c) => [c.slug, c]));
  const productMap = new Map(products.map((p) => [p.id, p]));
  const authorMap = new Map(authors.map((a) => [a.id, a]));

  const tpl = {
    layout: readText(path.join(SRC, "templates", "layout.html")),
    header: readText(path.join(SRC, "templates", "partials", "header.html")),
    footer: readText(path.join(SRC, "templates", "partials", "footer.html")),
    productCard: readText(path.join(SRC, "templates", "partials", "product-card.html")),
    home: readText(path.join(SRC, "templates", "home.html")),
    categoriesIndex: readText(path.join(SRC, "templates", "categories-index.html")),
    category: readText(path.join(SRC, "templates", "category.html")),
    productReview: readText(path.join(SRC, "templates", "product-review.html")),
    comparisonsIndex: readText(path.join(SRC, "templates", "comparisons-index.html")),
    comparison: readText(path.join(SRC, "templates", "comparison.html")),
    guidesIndex: readText(path.join(SRC, "templates", "guides-index.html")),
    guide: readText(path.join(SRC, "templates", "guide.html")),
    page: readText(path.join(SRC, "templates", "page.html")),
    notFound: readText(path.join(SRC, "templates", "not-found.html"))
  };

  // Clean dist/ safely (only inside bigbird-reviews/dist)
  fs.rmSync(DIST, { recursive: true, force: true });
  ensureDir(DIST);

  // Copy static assets (exclude raw/ unoptimized originals)
  copyDir(path.join(SRC, "assets", "js"), path.join(DIST, "assets", "js"));
  copyDir(path.join(SRC, "assets", "fonts"), path.join(DIST, "assets", "fonts"));
  copyDir(
    path.join(SRC, "assets", "images"),
    path.join(DIST, "assets", "images"),
    new Set(["raw", "archive"])
  );

  // Copy Hostinger .htaccess
  const htaccessSrc = path.join(SRC, "assets", "server", ".htaccess");
  if (fs.existsSync(htaccessSrc)) {
    fs.copyFileSync(htaccessSrc, path.join(DIST, ".htaccess"));
  }

  // Bundle + minify CSS (with optional self-hosted @font-face declarations)
  const { fontFaceCss, preloadsHtml } = buildFontsCssAndPreloads();
  const cssParts = ["tokens.css", "base.css", "layout.css", "components.css"].map((f) =>
    readText(path.join(SRC, "assets", "css", f))
  );
  const bundledCss = minifyCss(fontFaceCss + "\n" + cssParts.join("\n"));
  writeFile(path.join(DIST, "assets", "css", "styles.min.css"), bundledCss);

  // Compute short asset hash for cache busting
  const jsCombined =
    readText(path.join(SRC, "assets", "js", "main.js")) +
    readText(path.join(SRC, "assets", "js", "search.js"));
  const assetVersion = crypto
    .createHash("sha256")
    .update(bundledCss + jsCombined)
    .digest("hex")
    .slice(0, 8);

  const defaultOgImage = absoluteUrl(
    site.siteUrl,
    "/assets/images/brand/og-default.jpg"
  );

  const sitemapEntries = [];
  const feedItems = [];
  const searchIndex = [];
  const currentYear = String(new Date().getFullYear());

  function writePage({
    relUrl,
    outputPath,
    title,
    description,
    mainContent,
    ogType = "website",
    ogImage = defaultOgImage,
    ogImageAlt = `${site.brandName} editorial logo`,
    indexable = true,
    lastmod = site.lastSiteConfigUpdate,
    priority = "0.7",
    schemaObjects = []
  }) {
    const canonicalUrl = absoluteUrl(site.siteUrl, relUrl);
    const headerHtml = fillTemplate(tpl.header, {
      BRAND_NAME: escapeHtml(site.brandName),
      WORDMARK_TOP: escapeHtml(site.wordmarkTop),
      WORDMARK_BOTTOM: escapeHtml(site.wordmarkBottom),
      DISCLOSURE_SHORT: escapeHtml(site.amazonAssociates.disclosureShort),
      DESKTOP_NAV: buildNav(site.navigation, relUrl)
    });

    const footerCategories = categories.map((c) => ({
      label: c.shortName,
      url: `/categories/${c.slug}/`
    }));

    const footerHtml = fillTemplate(tpl.footer, {
      BRAND_NAME: escapeHtml(site.brandName),
      WORDMARK_TOP: escapeHtml(site.wordmarkTop),
      WORDMARK_BOTTOM: escapeHtml(site.wordmarkBottom),
      TAGLINE: escapeHtml(site.tagline),
      DISCLOSURE_REQUIRED: escapeHtml(site.amazonAssociates.disclosureRequiredVerbatim),
      DISCLOSURE_SHORT: escapeHtml(site.amazonAssociates.disclosureShort),
      FOOTER_CATEGORIES: buildFooterList(footerCategories),
      FOOTER_EDITORIAL: buildFooterList(site.footerLinks.editorial),
      FOOTER_COMPANY: buildFooterList(site.footerLinks.company),
      YEAR: currentYear
    });

    const ldPayload = schemaObjects.length > 0 ? jsonLdScripts(schemaObjects) : "";

    const html = fillTemplate(tpl.layout, {
      LANG: escapeAttr(site.language),
      TITLE: escapeHtml(title),
      DESCRIPTION: escapeAttr(description),
      ROBOTS: indexable ? "index, follow" : "noindex, nofollow",
      CANONICAL_URL: escapeAttr(canonicalUrl),
      BRAND_NAME: escapeAttr(site.brandName),
      OG_TYPE: escapeAttr(ogType),
      LOCALE: escapeAttr(site.locale),
      OG_IMAGE: escapeAttr(ogImage),
      OG_IMAGE_ALT: escapeAttr(ogImageAlt),
      WORDMARK_TOP: escapeHtml(site.wordmarkTop),
      WORDMARK_BOTTOM: escapeHtml(site.wordmarkBottom),
      FONT_PRELOADS: preloadsHtml,
      ASSET_VERSION: assetVersion,
      JSON_LD: ldPayload,
      HEADER: headerHtml,
      MAIN_CONTENT: mainContent,
      FOOTER: footerHtml,
      MOBILE_NAV: buildNav([{ label: "Home", url: "/" }, ...site.navigation], relUrl),
      DISCLOSURE_REQUIRED: escapeHtml(site.amazonAssociates.disclosureRequiredVerbatim)
    });

    writeFile(outputPath, html);

    if (indexable && relUrl !== "/404.html") {
      sitemapEntries.push({
        loc: canonicalUrl,
        lastmod: lastmod || site.lastSiteConfigUpdate,
        priority
      });
    }
  }

  function renderProductCard(product) {
    const cat = categoryMap.get(product.category);
    return fillTemplate(tpl.productCard, {
      URL: escapeAttr(`/reviews/${product.slug}/`),
      NAME: escapeHtml(product.name),
      CATEGORY_SLUG: escapeAttr(product.category),
      CATEGORY_SHORT: escapeHtml(cat ? cat.shortName : product.category),
      DATA_TITLE: escapeAttr(product.name),
      LAST_UPDATED_ISO: escapeAttr(product.lastUpdated),
      LAST_UPDATED_DISPLAY: escapeHtml(formatDate(product.lastUpdated)),
      WEBP_SOURCE: renderWebpSource(product.image),
      IMAGE_FALLBACK: escapeAttr(product.image.fallback),
      IMAGE_ALT: escapeAttr(product.image.alt),
      IMAGE_WIDTH: escapeAttr(product.image.width),
      IMAGE_HEIGHT: escapeAttr(product.image.height),
      STATUS_BADGE: renderStatusBadge(product.dataMode),
      BEST_FOR: escapeHtml(product.bestFor)
    });
  }

  function renderCategoryTiles() {
    return categories
      .map((cat) => {
        const count = products.filter((p) => p.category === cat.slug).length;
        const label = count === 1 ? "entry" : "entries";
        return `<a class="category-tile" href="/categories/${escapeAttr(cat.slug)}/">
        <span class="category-tile__index">${escapeHtml(cat.indexLabel)}</span>
        <h3 class="category-tile__title">${escapeHtml(cat.name)}</h3>
        <p class="category-tile__desc">${escapeHtml(cat.tagline)}</p>
        <div class="category-tile__count tabular">
          <span>${count} ${label}</span>
          <span>Explore &rarr;</span>
        </div>
      </a>`;
      })
      .join("\n      ");
  }

  function renderComparisonCard(comp) {
    const cat = categoryMap.get(comp.category);
    const items = comp.productIds.map((id) => productMap.get(id)).filter(Boolean);
    return `<a class="compare-card" href="/compare/${escapeAttr(comp.slug)}/">
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem;">
        <span class="kicker">${escapeHtml(cat ? cat.shortName : comp.category)} Comparison</span>
        ${renderStatusBadge(comp.dataMode)}
      </div>
      <h3>${escapeHtml(comp.title)}</h3>
      <p>${escapeHtml(comp.intro)}</p>
      <div class="compare-card__meta tabular">
        <span>${items.length} products side-by-side</span>
        <span>Open matrix &rarr;</span>
      </div>
    </a>`;
  }

  function renderGuideCard(guide) {
    const cat = categoryMap.get(guide.category);
    return `<a class="guide-card" href="/guides/${escapeAttr(guide.slug)}/">
      <div class="guide-card__media">
        <picture>
          ${renderWebpSource(guide.image)}
          <img src="${escapeAttr(guide.image.fallback)}" alt="${escapeAttr(guide.image.alt)}" width="${escapeAttr(guide.image.width)}" height="${escapeAttr(guide.image.height)}" loading="lazy" decoding="async">
        </picture>
      </div>
      <div class="guide-card__body">
        <span class="kicker">${escapeHtml(cat ? cat.shortName : guide.category)} Guide</span>
        <h3 class="guide-card__title">${escapeHtml(guide.title)}</h3>
        <p class="guide-card__desc">${escapeHtml(guide.description)}</p>
        <div class="guide-card__meta tabular">
          <span>${escapeHtml(guide.readTime)}</span>
          <span>Updated ${escapeHtml(formatDate(guide.lastUpdated))}</span>
        </div>
      </div>
    </a>`;
  }

  // Sort newest first for displays
  const sortedProducts = [...products].sort((a, b) =>
    (b.lastUpdated || "").localeCompare(a.lastUpdated || "")
  );

  // ------------------------------------------------------------------
  // 1. Homepage (/)
  // ------------------------------------------------------------------
  const featured = sortedProducts.find((p) => p.featured) || sortedProducts[0];
  const featuredCat = featured ? categoryMap.get(featured.category) : null;
  const featuredCardHtml = featured
    ? `<a class="hero-feature" href="/reviews/${escapeAttr(featured.slug)}/">
        <div class="hero-feature__media">
          <picture>
            ${renderWebpSource(featured.image)}
            <img src="${escapeAttr(featured.image.fallback)}" alt="${escapeAttr(featured.image.alt)}" width="${escapeAttr(featured.image.width)}" height="${escapeAttr(featured.image.height)}" fetchpriority="high" decoding="async">
          </picture>
        </div>
        <div class="hero-feature__body">
          <div class="hero-feature__meta">
            <span class="kicker">Featured Brief &middot; ${escapeHtml(featuredCat ? featuredCat.shortName : "")}</span>
            ${renderStatusBadge(featured.dataMode)}
          </div>
          <h2 class="hero-feature__title">${escapeHtml(featured.name)}</h2>
          <p class="hero-feature__desc">${escapeHtml(featured.shortDescription)}</p>
          <span class="hero-feature__cta">Read full editorial layout &rarr;</span>
        </div>
      </a>`
    : "";

  const heroCategoryLinks = categories
    .map(
      (c) => `<a href="/categories/${escapeAttr(c.slug)}/">${escapeHtml(c.shortName)}</a>`
    )
    .join('\n        <span aria-hidden="true" style="color:var(--border-strong);">&middot;</span>\n        ');

  const spotlightHtml =
    comparisons.length === 1
      ? renderComparisonCard(comparisons[0])
      : comparisons.length >= 2
      ? `<div class="grid grid--2">${comparisons.slice(0, 2).map(renderComparisonCard).join("\n")}</div>`
      : "";

  const nonFeaturedProducts = featured
    ? sortedProducts.filter((p) => p.id !== featured.id)
    : sortedProducts;
  const highlighted = nonFeaturedProducts.filter((p) => p.homeHighlight);
  const homeBriefs =
    highlighted.length >= 3
      ? highlighted.slice(0, 4)
      : nonFeaturedProducts.length >= 4
      ? nonFeaturedProducts.slice(0, 4)
      : sortedProducts.slice(0, 6);
  const homeBriefsGridClass = homeBriefs.length === 4 ? "grid grid--4" : "grid grid--3";

  const categoryGridClass =
    categories.length <= 2
      ? "grid grid--2"
      : categories.length === 3
      ? "grid grid--3"
      : "grid grid--4";

  const homeMain = fillTemplate(tpl.home, {
    TAGLINE: escapeHtml(site.tagline),
    HERO_CATEGORY_LINKS: heroCategoryLinks,
    FEATURED_CARD: featuredCardHtml,
    CATEGORY_GRID_CLASS: categoryGridClass,
    CATEGORY_TILES: renderCategoryTiles(),
    LATEST_GRID_CLASS: homeBriefsGridClass,
    LATEST_PRODUCT_CARDS: homeBriefs.map(renderProductCard).join("\n"),
    COMPARISON_SPOTLIGHT: spotlightHtml,
    GUIDE_CARDS: guides.slice(0, 2).map(renderGuideCard).join("\n")
  });

  const orgSchema = {
    "@type": "Organization",
    "@id": absoluteUrl(site.siteUrl, "/#organization"),
    name: site.brandName,
    url: absoluteUrl(site.siteUrl, "/"),
    logo: {
      "@type": "ImageObject",
      url: absoluteUrl(site.siteUrl, "/assets/images/brand/logo-mark.svg")
    },
    ...(site.social.length > 0 ? { sameAs: site.social } : {})
  };

  writePage({
    relUrl: "/",
    outputPath: path.join(DIST, "index.html"),
    title: `${site.brandName} — ${site.tagline}`,
    description: site.description,
    mainContent: homeMain,
    priority: "1.0",
    schemaObjects: [
      orgSchema,
      {
        "@type": "WebSite",
        "@id": absoluteUrl(site.siteUrl, "/#website"),
        url: absoluteUrl(site.siteUrl, "/"),
        name: site.brandName,
        description: site.description,
        publisher: { "@id": absoluteUrl(site.siteUrl, "/#organization") },
        inLanguage: "en-US"
      }
    ]
  });

  // ------------------------------------------------------------------
  // 2. Categories Index (/categories/)
  // ------------------------------------------------------------------
  const filterPills = [
    '<button type="button" class="filter-pill is-active" data-filter-btn="all" aria-pressed="true">All (' +
      products.length +
      ")</button>",
    ...categories.map((c) => {
      const cnt = products.filter((p) => p.category === c.slug).length;
      return `<button type="button" class="filter-pill" data-filter-btn="${escapeAttr(c.slug)}" aria-pressed="false">${escapeHtml(c.shortName)} (${cnt})</button>`;
    })
  ].join("\n        ");

  const categoriesMain = fillTemplate(tpl.categoriesIndex, {
    CATEGORY_GRID_CLASS: categoryGridClass,
    CATEGORY_TILES: renderCategoryTiles(),
    FILTER_PILLS: filterPills,
    ALL_PRODUCT_CARDS: sortedProducts.map(renderProductCard).join("\n")
  });

  writePage({
    relUrl: "/categories/",
    outputPath: path.join(DIST, "categories", "index.html"),
    title: `Product Categories | ${site.brandName}`,
    description: "Browse BigBird Reviews categories across Home & Kitchen, Fashion, Electronics, and Everyday & Travel.",
    mainContent: categoriesMain,
    priority: "0.9",
    schemaObjects: [
      breadcrumbSchema(site.siteUrl, [
        { name: "Home", url: "/" },
        { name: "Categories", url: "/categories/" }
      ]),
      {
        "@type": "CollectionPage",
        name: `Product Categories — ${site.brandName}`,
        url: absoluteUrl(site.siteUrl, "/categories/"),
        mainEntity: {
          "@type": "ItemList",
          itemListElement: categories.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: c.name,
            url: absoluteUrl(site.siteUrl, `/categories/${c.slug}/`)
          }))
        }
      }
    ]
  });

  // ------------------------------------------------------------------
  // 3. Individual Category Pages (/categories/<slug>/)
  // ------------------------------------------------------------------
  for (const cat of categories) {
    const catProducts = sortedProducts.filter((p) => p.category === cat.slug);
    const otherGuides = guides.filter((g) => g.category === cat.slug);
    const relatedSection =
      otherGuides.length > 0
        ? `<section class="section section--linen" aria-labelledby="cat-guides-heading">
            <div class="container">
              <div class="section-header">
                <div class="section-header__copy">
                  <span class="kicker">Related Reading</span>
                  <h2 id="cat-guides-heading">${escapeHtml(cat.shortName)} buying guides</h2>
                </div>
                <a class="section-header__link" href="/guides/">All guides &rarr;</a>
              </div>
              <div class="grid grid--2">${otherGuides.map(renderGuideCard).join("\n")}</div>
            </div>
          </section>`
        : "";

    const catMain = fillTemplate(tpl.category, {
      CATEGORY_NAME: escapeHtml(cat.name),
      CATEGORY_INDEX: escapeHtml(cat.indexLabel),
      CATEGORY_DESCRIPTION: escapeHtml(cat.description),
      ITEM_COUNT: String(catProducts.length),
      ITEM_LABEL: catProducts.length === 1 ? "entry" : "entries",
      LAST_UPDATED_ISO: escapeAttr(cat.lastUpdated),
      LAST_UPDATED_DISPLAY: escapeHtml(formatDate(cat.lastUpdated)),
      PRODUCT_CARDS:
        catProducts.length > 0
          ? catProducts.map(renderProductCard).join("\n")
          : '<p class="muted">No products added to this category yet. Add entries in <code>src/data/products.json</code> and rebuild.</p>',
      RELATED_SECTION: relatedSection
    });

    writePage({
      relUrl: `/categories/${cat.slug}/`,
      outputPath: path.join(DIST, "categories", cat.slug, "index.html"),
      title: `${cat.name} Reviews & Briefs | ${site.brandName}`,
      description: cat.metaDescription,
      mainContent: catMain,
      lastmod: cat.lastUpdated,
      priority: "0.8",
      schemaObjects: [
        breadcrumbSchema(site.siteUrl, [
          { name: "Home", url: "/" },
          { name: "Categories", url: "/categories/" },
          { name: cat.name, url: `/categories/${cat.slug}/` }
        ]),
        {
          "@type": "CollectionPage",
          name: `${cat.name} — ${site.brandName}`,
          url: absoluteUrl(site.siteUrl, `/categories/${cat.slug}/`)
        }
      ]
    });

    searchIndex.push({
      type: "Category",
      title: cat.name,
      description: cat.tagline,
      url: `/categories/${cat.slug}/`,
      category: cat.name,
      keywords: cat.description,
      isSample: false
    });
  }

  // ------------------------------------------------------------------
  // 4. Individual Product Review Pages (/reviews/<slug>/)
  // ------------------------------------------------------------------
  for (const product of products) {
    const cat = categoryMap.get(product.category);
    const author = authorMap.get(product.authorId) || authors[0];
    const relUrl = `/reviews/${product.slug}/`;
    const canonicalUrl = absoluteUrl(site.siteUrl, relUrl);
    const isIndexable = Boolean(product.indexable) && product.dataMode !== "sample";

    const reviewSectionsHtml = (product.reviewContent || [])
      .map((sec) => {
        const paras = (sec.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join("\n      ");
        return `<section id="${escapeAttr(sec.id)}" aria-labelledby="${escapeAttr(sec.id)}-heading">
      <h2 id="${escapeAttr(sec.id)}-heading">${escapeHtml(sec.heading)}</h2>
      ${paras}
    </section>`;
      })
      .join("\n\n    ");

    const tocExtraItems = (product.reviewContent || [])
      .map(
        (sec) => `<li><a href="#${escapeAttr(sec.id)}">${escapeHtml(sec.heading)}</a></li>`
      )
      .join("\n        ");

    const specsRows = (product.keySpecs || [])
      .map(
        (s) => `<tr><th scope="row">${escapeHtml(s.label)}</th><td>${escapeHtml(s.value)}</td></tr>`
      )
      .join("\n            ");

    const compLink = product.comparisonSlug
      ? `<a class="btn btn--secondary" href="/compare/${escapeAttr(product.comparisonSlug)}/">Compare side-by-side &rarr;</a>`
      : "";

    const relatedProducts = (product.relatedIds || [])
      .map((id) => productMap.get(id))
      .filter(Boolean);

    const relatedProductsSection =
      relatedProducts.length > 0
        ? `<section class="section section--linen" aria-labelledby="related-heading">
            <div class="container">
              <div class="section-header">
                <div class="section-header__copy">
                  <span class="kicker">Keep Reading</span>
                  <h2 id="related-heading">Related product briefs</h2>
                </div>
                <a class="section-header__link" href="/categories/${escapeAttr(product.category)}/">More in ${escapeHtml(cat ? cat.shortName : "this category")} &rarr;</a>
              </div>
              <div class="grid grid--3">
                ${relatedProducts.map(renderProductCard).join("\n")}
              </div>
            </div>
          </section>`
        : "";

    const reviewMain = fillTemplate(tpl.productReview, {
      CATEGORY_SLUG: escapeAttr(product.category),
      CATEGORY_NAME: escapeHtml(cat ? cat.name : product.category),
      CATEGORY_SHORT: escapeHtml(cat ? cat.shortName : product.category),
      STATUS_BADGE: renderStatusBadge(product.dataMode),
      NAME: escapeHtml(product.name),
      SHORT_DESCRIPTION: escapeHtml(product.shortDescription),
      AUTHOR_URL: escapeAttr(author.url),
      AUTHOR_NAME: escapeHtml(author.name),
      BRAND: escapeHtml(product.brand),
      METHOD_LABEL: escapeHtml(methodLabel(product.dataMode)),
      LAST_UPDATED_ISO: escapeAttr(product.lastUpdated),
      LAST_UPDATED_DISPLAY: escapeHtml(formatDate(product.lastUpdated)),
      SAMPLE_BANNER: renderSampleBanner(product.dataMode, "product"),
      WEBP_SOURCE: renderWebpSource(product.image),
      IMAGE_FALLBACK: escapeAttr(product.image.fallback),
      IMAGE_ALT: escapeAttr(product.image.alt),
      IMAGE_WIDTH: escapeAttr(product.image.width),
      IMAGE_HEIGHT: escapeAttr(product.image.height),
      IMAGE_CAPTION: escapeHtml(product.image.caption),
      BEST_FOR: escapeHtml(product.bestFor),
      AVOID_SUMMARY: escapeHtml(
        product.avoidSummary || (product.whoShouldAvoid && product.whoShouldAvoid[0]) || ""
      ),
      PROS_LIST: (product.pros || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("\n            "),
      CONS_LIST: (product.cons || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("\n            "),
      BUY_LIST: (product.whoShouldBuy || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("\n        "),
      AVOID_LIST: (product.whoShouldAvoid || []).map((t) => `<li>${escapeHtml(t)}</li>`).join("\n        "),
      SPECS_ROWS: specsRows,
      REVIEW_SECTIONS: reviewSectionsHtml,
      BOTTOM_LINE: escapeHtml(product.bottomLine),
      AFFILIATE_CTA_INLINE: renderAffiliateCta(product, "inline"),
      AFFILIATE_CTA_RAIL: renderAffiliateCta(product, "rail"),
      AFFILIATE_NOTE: escapeHtml(affiliateNote(product)),
      COMPARISON_LINK: compLink,
      TOC_EXTRA_ITEMS: tocExtraItems,
      CANONICAL_URL: escapeAttr(canonicalUrl),
      RELATED_PRODUCTS_SECTION: relatedProductsSection
    });

    // Honest Article + BreadcrumbList schema ONLY — ZERO fake AggregateRating, Review or offers!
    writePage({
      relUrl,
      outputPath: path.join(DIST, "reviews", product.slug, "index.html"),
      title: `${product.name} — Editorial Brief | ${site.brandName}`,
      description: product.shortDescription,
      mainContent: reviewMain,
      ogType: "article",
      ogImage: absoluteUrl(site.siteUrl, product.image.fallback),
      ogImageAlt: product.image.alt,
      indexable: isIndexable,
      lastmod: product.lastUpdated,
      priority: "0.8",
      schemaObjects: [
        breadcrumbSchema(site.siteUrl, [
          { name: "Home", url: "/" },
          { name: "Categories", url: "/categories/" },
          { name: cat ? cat.shortName : product.category, url: `/categories/${product.category}/` },
          { name: product.name, url: relUrl }
        ]),
        {
          "@type": "Article",
          headline: product.name,
          description: product.shortDescription,
          image: absoluteUrl(site.siteUrl, product.image.fallback),
          datePublished: product.datePublished,
          dateModified: product.lastUpdated,
          mainEntityOfPage: canonicalUrl,
          author: {
            "@type": "Organization",
            name: author.name,
            url: absoluteUrl(site.siteUrl, author.url)
          },
          publisher: {
            "@type": "Organization",
            name: site.brandName,
            url: absoluteUrl(site.siteUrl, "/")
          }
        }
      ]
    });

    searchIndex.push({
      type: "Review Brief",
      title: product.name,
      description: product.shortDescription,
      url: relUrl,
      category: cat ? cat.name : product.category,
      brand: product.brand,
      keywords: (product.keywords || []).join(" "),
      isSample: product.dataMode === "sample"
    });

    if (isIndexable) {
      feedItems.push({
        title: product.name,
        slug: product.slug,
        link: canonicalUrl,
        description: product.shortDescription,
        pubDate: product.lastUpdated,
        fallbackImage: product.image.fallback
      });
    }
  }

  // ------------------------------------------------------------------
  // 5. Comparisons Hub & Pages (/compare/ and /compare/<slug>/)
  // ------------------------------------------------------------------
  writePage({
    relUrl: "/compare/",
    outputPath: path.join(DIST, "compare", "index.html"),
    title: `Product Comparisons | ${site.brandName}`,
    description: "Side-by-side product comparisons built around transparent specifications and practical trade-offs.",
    mainContent: fillTemplate(tpl.comparisonsIndex, {
      COMPARISON_CARDS: comparisons.map(renderComparisonCard).join("\n")
    }),
    priority: "0.8",
    schemaObjects: [
      breadcrumbSchema(site.siteUrl, [
        { name: "Home", url: "/" },
        { name: "Comparisons", url: "/compare/" }
      ]),
      {
        "@type": "CollectionPage",
        name: `Product Comparisons — ${site.brandName}`,
        url: absoluteUrl(site.siteUrl, "/compare/")
      }
    ]
  });

  for (const comp of comparisons) {
    const cat = categoryMap.get(comp.category);
    const author = authorMap.get(comp.authorId) || authors[0];
    const items = comp.productIds.map((id) => productMap.get(id)).filter(Boolean);
    const relUrl = `/compare/${comp.slug}/`;
    const isIndexable = Boolean(comp.indexable) && comp.dataMode !== "sample";

    const headers = items
      .map(
        (p) => `<th scope="col">
          <img class="compare-table__thumb" src="${escapeAttr(p.image.fallback)}" alt="${escapeAttr(p.image.alt)}" width="${escapeAttr(p.image.width)}" height="${escapeAttr(p.image.height)}" loading="lazy">
          <div><a href="/reviews/${escapeAttr(p.slug)}/" style="color:var(--ink);">${escapeHtml(p.name)}</a></div>
        </th>`
      )
      .join("\n            ");

    const specKeys = Array.from(
      new Set(items.flatMap((p) => (p.keySpecs || []).map((s) => s.label)))
    );

    const rows = [
      `<tr><th class="compare-table__attr" scope="row">Best for</th>${items
        .map((p) => `<td><strong>${escapeHtml(p.bestFor)}</strong></td>`)
        .join("")}</tr>`,
      `<tr><th class="compare-table__attr" scope="row">Method</th>${items
        .map((p) => `<td>${escapeHtml(methodLabel(p.dataMode))}</td>`)
        .join("")}</tr>`,
      ...specKeys.map((label) => {
        const cells = items
          .map((p) => {
            const found = (p.keySpecs || []).find((s) => s.label === label);
            return `<td>${escapeHtml(found ? found.value : "—")}</td>`;
          })
          .join("");
        return `<tr><th class="compare-table__attr" scope="row">${escapeHtml(label)}</th>${cells}</tr>`;
      }),
      `<tr><th class="compare-table__attr" scope="row">Key trade-off</th>${items
        .map((p) => `<td>${escapeHtml((p.cons && p.cons[0]) || "—")}</td>`)
        .join("")}</tr>`,
      `<tr><th class="compare-table__attr" scope="row">Actions</th>${items
        .map(
          (p) =>
            `<td><div style="display:flex; flex-direction:column; gap:0.5rem; align-items:flex-start;"><a href="/reviews/${escapeAttr(p.slug)}/" style="font-weight:600; font-size:0.86rem;">Read full brief &rarr;</a>${renderAffiliateCta(p, "inline")}</div></td>`
        )
        .join("")}</tr>`
    ].join("\n          ");

    const takeawaysHtml = (comp.takeaways || [])
      .map(
        (t) =>
          `<h3>${escapeHtml(t.heading)}</h3><p>${escapeHtml(t.body)}</p>`
      )
      .join("\n    ");

    writePage({
      relUrl,
      outputPath: path.join(DIST, "compare", comp.slug, "index.html"),
      title: `${comp.title} | ${site.brandName}`,
      description: comp.intro,
      mainContent: fillTemplate(tpl.comparison, {
        CATEGORY_NAME: escapeHtml(cat ? cat.shortName : comp.category),
        STATUS_BADGE: renderStatusBadge(comp.dataMode),
        SHORT_TITLE: escapeHtml(comp.shortTitle || comp.title),
        TITLE: escapeHtml(comp.title),
        INTRO: escapeHtml(comp.intro),
        AUTHOR_URL: escapeAttr(author.url),
        AUTHOR_NAME: escapeHtml(author.name),
        LAST_UPDATED_ISO: escapeAttr(comp.lastUpdated),
        LAST_UPDATED_DISPLAY: escapeHtml(formatDate(comp.lastUpdated)),
        SAMPLE_BANNER: renderSampleBanner(comp.dataMode, "comparison"),
        COMPARE_HEADERS: headers,
        COMPARE_ROWS: rows,
        TAKEAWAYS_HTML: takeawaysHtml
      }),
      ogType: "article",
      indexable: isIndexable,
      lastmod: comp.lastUpdated,
      priority: "0.75",
      schemaObjects: [
        breadcrumbSchema(site.siteUrl, [
          { name: "Home", url: "/" },
          { name: "Comparisons", url: "/compare/" },
          { name: comp.shortTitle || comp.title, url: relUrl }
        ]),
        {
          "@type": "Article",
          headline: comp.title,
          description: comp.intro,
          datePublished: comp.datePublished,
          dateModified: comp.lastUpdated,
          mainEntityOfPage: absoluteUrl(site.siteUrl, relUrl),
          author: { "@type": "Organization", name: author.name },
          publisher: { "@type": "Organization", name: site.brandName }
        }
      ]
    });

    searchIndex.push({
      type: "Comparison",
      title: comp.title,
      description: comp.intro,
      url: relUrl,
      category: cat ? cat.name : comp.category,
      keywords: "compare versus side by side",
      isSample: comp.dataMode === "sample"
    });
  }

  // ------------------------------------------------------------------
  // 6. Buying Guides Hub & Pages (/guides/ and /guides/<slug>/)
  // ------------------------------------------------------------------
  writePage({
    relUrl: "/guides/",
    outputPath: path.join(DIST, "guides", "index.html"),
    title: `Buying Guides | ${site.brandName}`,
    description: "Practical, hype-free buying guides covering what actually matters before purchasing everyday goods.",
    mainContent: fillTemplate(tpl.guidesIndex, {
      GUIDE_CARDS: guides.map(renderGuideCard).join("\n")
    }),
    priority: "0.85",
    schemaObjects: [
      breadcrumbSchema(site.siteUrl, [
        { name: "Home", url: "/" },
        { name: "Buying Guides", url: "/guides/" }
      ]),
      {
        "@type": "CollectionPage",
        name: `Buying Guides — ${site.brandName}`,
        url: absoluteUrl(site.siteUrl, "/guides/")
      }
    ]
  });

  for (const guide of guides) {
    const cat = categoryMap.get(guide.category);
    const author = authorMap.get(guide.authorId) || authors[0];
    const relUrl = `/guides/${guide.slug}/`;
    const isIndexable = guide.indexable !== false;

    const sectionsHtml = (guide.sections || [])
      .map((sec) => {
        const paras = (sec.paragraphs || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("\n    ");
        const list =
          sec.bullets && sec.bullets.length > 0
            ? `<ul>${sec.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
            : "";
        return `<section id="${escapeAttr(sec.id)}" aria-labelledby="${escapeAttr(sec.id)}-heading">
      <h2 id="${escapeAttr(sec.id)}-heading">${escapeHtml(sec.heading)}</h2>
      ${paras}
      ${list}
    </section>`;
      })
      .join("\n\n    ");

    const tocItems = (guide.sections || [])
      .map((sec) => `<li><a href="#${escapeAttr(sec.id)}">${escapeHtml(sec.heading)}</a></li>`)
      .join("\n        ");

    const relatedProducts = (guide.relatedProductIds || [])
      .map((id) => productMap.get(id))
      .filter(Boolean);

    const relatedSection =
      relatedProducts.length > 0
        ? `<section class="section section--linen" aria-labelledby="guide-related-heading">
            <div class="container">
              <div class="section-header">
                <div class="section-header__copy">
                  <span class="kicker">Keep Reading</span>
                  <h2 id="guide-related-heading">Related product briefs</h2>
                </div>
              </div>
              <div class="grid grid--3">
                ${relatedProducts.map(renderProductCard).join("\n")}
              </div>
            </div>
          </section>`
        : "";

    writePage({
      relUrl,
      outputPath: path.join(DIST, "guides", guide.slug, "index.html"),
      title: `${guide.title} | ${site.brandName}`,
      description: guide.description,
      mainContent: fillTemplate(tpl.guide, {
        CATEGORY_NAME: escapeHtml(cat ? cat.shortName : guide.category),
        SHORT_TITLE: escapeHtml(guide.shortTitle || guide.title),
        TITLE: escapeHtml(guide.title),
        DESCRIPTION: escapeHtml(guide.description),
        AUTHOR_URL: escapeAttr(author.url),
        AUTHOR_NAME: escapeHtml(author.name),
        READ_TIME: escapeHtml(guide.readTime),
        LAST_UPDATED_ISO: escapeAttr(guide.lastUpdated),
        LAST_UPDATED_DISPLAY: escapeHtml(formatDate(guide.lastUpdated)),
        WEBP_SOURCE: renderWebpSource(guide.image),
        IMAGE_FALLBACK: escapeAttr(guide.image.fallback),
        IMAGE_ALT: escapeAttr(guide.image.alt),
        IMAGE_WIDTH: escapeAttr(guide.image.width),
        IMAGE_HEIGHT: escapeAttr(guide.image.height),
        IMAGE_CAPTION: escapeHtml(guide.image.caption),
        GUIDE_SECTIONS: sectionsHtml,
        TOC_ITEMS: tocItems,
        RELATED_PRODUCTS_SECTION: relatedSection
      }),
      ogType: "article",
      ogImage: absoluteUrl(site.siteUrl, guide.image.fallback),
      ogImageAlt: guide.image.alt,
      indexable: isIndexable,
      lastmod: guide.lastUpdated,
      priority: "0.8",
      schemaObjects: [
        breadcrumbSchema(site.siteUrl, [
          { name: "Home", url: "/" },
          { name: "Buying Guides", url: "/guides/" },
          { name: guide.shortTitle || guide.title, url: relUrl }
        ]),
        {
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          image: absoluteUrl(site.siteUrl, guide.image.fallback),
          datePublished: guide.datePublished,
          dateModified: guide.lastUpdated,
          mainEntityOfPage: absoluteUrl(site.siteUrl, relUrl),
          author: { "@type": "Organization", name: author.name },
          publisher: { "@type": "Organization", name: site.brandName }
        }
      ]
    });

    searchIndex.push({
      type: "Buying Guide",
      title: guide.title,
      description: guide.description,
      url: relUrl,
      category: cat ? cat.name : guide.category,
      keywords: "guide checklist how to choose",
      isSample: false
    });

    if (isIndexable) {
      feedItems.push({
        title: guide.title,
        slug: guide.slug,
        link: absoluteUrl(site.siteUrl, relUrl),
        description: guide.description,
        pubDate: guide.lastUpdated,
        fallbackImage: guide.image.fallback
      });
    }
  }

  // ------------------------------------------------------------------
  // 7. Editorial, Trust & Policy Pages
  // ------------------------------------------------------------------
  const staticPages = [
    {
      slug: "about",
      kicker: "Publication",
      title: "About BigBird Reviews",
      description: "Who we are, what our tagline means, and why BigBird Reviews focuses on calm, transparent product evaluations.",
      file: "about.html",
      lastmod: "2026-12-16"
    },
    {
      slug: "contact",
      kicker: "Get in Touch",
      title: "Contact Us",
      description: "Send corrections, product suggestions, privacy requests, or media inquiries to BigBird Reviews.",
      file: "contact.html",
      lastmod: "2026-12-16"
    },
    {
      slug: "privacy-policy",
      kicker: "Legal",
      title: "Privacy Policy",
      description: "Plain-English Privacy Policy for BigBird Reviews covering server logs, outbound Amazon affiliate links, and contact emails.",
      file: "privacy-policy.html",
      lastmod: "2026-12-16"
    },
    {
      slug: "affiliate-disclosure",
      kicker: "Transparency",
      title: "Affiliate Disclosure",
      description: "Amazon Associates and FTC affiliate disclosure explaining how BigBird Reviews earns commissions while staying independent.",
      file: "affiliate-disclosure.html",
      lastmod: "2026-12-16"
    },
    {
      slug: "editorial-policy",
      kicker: "Standards",
      title: "Editorial Policy",
      description: "Our standards for evaluation labels, zero fake ratings, honest update dates, corrections, and tool transparency.",
      file: "editorial-policy.html",
      lastmod: "2026-12-16"
    }
  ];

  for (const sp of staticPages) {
    const rawBody = readText(path.join(SRC, "pages", sp.file));
    const pageBody = fillTemplate(rawBody, {
      CONTACT_EMAIL: escapeHtml(site.contactEmail)
    });
    const relUrl = `/${sp.slug}/`;

    writePage({
      relUrl,
      outputPath: path.join(DIST, sp.slug, "index.html"),
      title: `${sp.title} | ${site.brandName}`,
      description: sp.description,
      mainContent: fillTemplate(tpl.page, {
        KICKER: escapeHtml(sp.kicker),
        TITLE: escapeHtml(sp.title),
        LAST_UPDATED_ISO: escapeAttr(sp.lastmod),
        LAST_UPDATED_DISPLAY: escapeHtml(formatDate(sp.lastmod)),
        PAGE_BODY: pageBody
      }),
      lastmod: sp.lastmod,
      priority: "0.5",
      schemaObjects: [
        breadcrumbSchema(site.siteUrl, [
          { name: "Home", url: "/" },
          { name: sp.title, url: relUrl }
        ]),
        {
          "@type": "WebPage",
          name: sp.title,
          url: absoluteUrl(site.siteUrl, relUrl),
          description: sp.description,
          isPartOf: { "@id": absoluteUrl(site.siteUrl, "/#website") }
        }
      ]
    });

    searchIndex.push({
      type: "Policy & Info",
      title: sp.title,
      description: sp.description,
      url: relUrl,
      category: sp.kicker,
      keywords: "about contact disclosure privacy editorial policy",
      isSample: false
    });
  }

  // ------------------------------------------------------------------
  // 8. Branded 404 Page (/404.html)
  // ------------------------------------------------------------------
  writePage({
    relUrl: "/404.html",
    outputPath: path.join(DIST, "404.html"),
    title: `Page Not Found | ${site.brandName}`,
    description: "The requested page could not be found on BigBird Reviews.",
    mainContent: tpl.notFound,
    indexable: false
  });

  // ------------------------------------------------------------------
  // 9. Public search-index.json
  // ------------------------------------------------------------------
  writeFile(
    path.join(DIST, "data", "search-index.json"),
    JSON.stringify(searchIndex, null, 2)
  );

  // ------------------------------------------------------------------
  // 10. site.webmanifest
  // ------------------------------------------------------------------
  writeFile(
    path.join(DIST, "site.webmanifest"),
    JSON.stringify(
      {
        name: site.brandName,
        short_name: site.shortName,
        description: site.tagline,
        start_url: "/",
        display: "standalone",
        background_color: "#F8F6F1",
        theme_color: "#1F4A3E",
        icons: [
          {
            src: "/assets/images/brand/icon-192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "/assets/images/brand/icon-512.png",
            sizes: "512x512",
            type: "image/png"
          }
        ]
      },
      null,
      2
    )
  );

  // ------------------------------------------------------------------
  // 11. sitemap.xml (indexable URLs only, real lastmod dates)
  // ------------------------------------------------------------------
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (e) => `  <url>
    <loc>${escapeXml(e.loc)}</loc>
    <lastmod>${escapeXml(e.lastmod)}</lastmod>
    <priority>${escapeXml(e.priority)}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
  writeFile(path.join(DIST, "sitemap.xml"), sitemapXml);

  // ------------------------------------------------------------------
  // 12. robots.txt (Pattern A: Allow Search & AI Search, optional opt-out of training)
  // ------------------------------------------------------------------
  const robotsLines = [
    "# BigBird Reviews — robots.txt",
    "# Allows major search engines and AI search citation indexers.",
    "User-agent: *",
    "Allow: /",
    "",
    "# Explicit Search & AI Search Citation Crawlers",
    "User-agent: Googlebot",
    "Allow: /",
    ""
  ];
  if (site.robots.allowAiSearch) {
    robotsLines.push(
      "User-agent: OAI-SearchBot",
      "Allow: /",
      "",
      "User-agent: Claude-SearchBot",
      "Allow: /",
      "",
      "User-agent: PerplexityBot",
      "Allow: /",
      "",
      "# On-Demand User-Triggered Fetchers",
      "User-agent: ChatGPT-User",
      "Allow: /",
      "",
      "User-agent: Claude-User",
      "Allow: /",
      "",
      "User-agent: Perplexity-User",
      "Allow: /",
      ""
    );
  }
  if (site.robots.blockAiTraining) {
    robotsLines.push(
      "# Opt Out of Foundation Model Training Corpora",
      "User-agent: Google-Extended",
      "Disallow: /",
      "",
      "User-agent: GPTBot",
      "Disallow: /",
      "",
      "User-agent: ClaudeBot",
      "Disallow: /",
      "",
      "User-agent: Applebot-Extended",
      "Disallow: /",
      "",
      "User-agent: CCBot",
      "Disallow: /",
      "",
      "User-agent: Bytespider",
      "Disallow: /",
      ""
    );
  }
  robotsLines.push(`Sitemap: ${absoluteUrl(site.siteUrl, "/sitemap.xml")}`, "");
  writeFile(path.join(DIST, "robots.txt"), robotsLines.join("\n"));

  // ------------------------------------------------------------------
  // 13. RSS 2.0 feed.xml (with Pinterest-ready <media:content> vertical pin!)
  // ------------------------------------------------------------------
  const sortedFeed = [...feedItems].sort((a, b) => b.pubDate.localeCompare(a.pubDate));
  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${escapeXml(site.brandName)}</title>
    <link>${escapeXml(absoluteUrl(site.siteUrl, "/"))}</link>
    <description>${escapeXml(site.description)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(absoluteUrl(site.siteUrl, "/feed.xml"))}" rel="self" type="application/rss+xml"/>
${sortedFeed
  .map((item) => {
    const pinRel = `/assets/images/pins/${item.slug}-pin-a.jpg`;
    const pinDisk = path.join(SRC, pinRel.replace(/^\/+/, ""));
    const usePin = fs.existsSync(pinDisk);
    const mediaRel = usePin ? pinRel : item.fallbackImage;
    const mediaDisk = mediaRel ? path.join(SRC, mediaRel.replace(/^\/+/, "")) : null;
    const mediaUrl = mediaRel ? absoluteUrl(site.siteUrl, mediaRel) : null;
    const mediaBytes = mediaDisk && fs.existsSync(mediaDisk) ? fs.statSync(mediaDisk).size : 0;
    const mediaDims = usePin ? ' width="1000" height="1500"' : "";
    const mediaXml = mediaUrl
      ? `\n      <enclosure url="${escapeXml(mediaUrl)}" length="${mediaBytes}" type="image/jpeg"/>\n      <media:content url="${escapeXml(mediaUrl)}" medium="image" type="image/jpeg"${mediaDims}/>`
      : "";
    return `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid>${escapeXml(item.link)}</guid>
      <description>${escapeXml(item.description)}</description>
      <pubDate>${new Date(item.pubDate + "T12:00:00Z").toUTCString()}</pubDate>${mediaXml}
    </item>`;
  })
  .join("\n")}
  </channel>
</rss>
`;
  writeFile(path.join(DIST, "feed.xml"), rssXml);

  console.log(
    `Built ${sitemapEntries.length} indexable pages + ${products.length} product briefs + ${comparisons.length} comparisons + ${guides.length} guides -> dist/`
  );
  console.log(`CSS bundle size: ${(bundledCss.length / 1024).toFixed(1)} KB | Self-hosted fonts: ${fontFaceCss ? "yes" : "fallback system"}`);
}

build();
