import fs from "node:fs";
import path from "node:path";

const ROOT = path.dirname(import.meta.dirname);
const DATA_DIR = path.join(ROOT, "src", "data");
const PUBLIC_DIR = path.join(ROOT, "public");
const ZIP_IMAGES_DIR = path.join(path.dirname(ROOT), "product-images");
const PUBLIC_PRODUCTS_IMG_DIR = path.join(PUBLIC_DIR, "images", "products");

const site = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "site.json"), "utf8"));
const categories = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "categories.json"), "utf8"));
const products = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "products.json"), "utf8"));
const guides = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "guides.json"), "utf8"));

const PIN_ICON_SVG = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.017 2C6.486 2 2 6.486 2 12.017c0 4.242 2.636 7.868 6.357 9.327-.088-.792-.167-2.008.035-2.873.182-.781 1.175-4.979 1.175-4.979s-.3-.6-.3-1.487c0-1.393.808-2.433 1.813-2.433.855 0 1.268.642 1.268 1.411 0 .86-.547 2.145-.83 3.336-.236.998.5 1.812 1.484 1.812 1.781 0 3.151-1.878 3.151-4.588 0-2.399-1.724-4.076-4.186-4.076-2.852 0-4.525 2.139-4.525 4.349 0 .862.332 1.786.746 2.288a.3.3 0 0 1 .069.288c-.076.316-.245.998-.278 1.137-.044.183-.145.222-.334.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.965-.527-2.291-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.531 0 10.017-4.486 10.017-10.017C22.034 6.486 17.548 2 12.017 2z"/></svg>`;

const HOME_FAQS = [
  {
    q: "What does BigBird Curation feature?",
    a: "BigBird Curation focuses on two everyday edits for US shoppers: modest neutral women's fashion staples and calm, straightforward cosmetics and skincare. Every pick is curated to fit into a low-clutter capsule wardrobe or five-minute daily routine, and you can explore full step-by-step routines in our [editorial buying guides](/guides/).",
  },
  {
    q: "How are products selected for the edit?",
    a: "Each item is curated for material or formula clarity, neutral palette compatibility, and everyday versatility rather than short-lived viral trends. Every dedicated product page includes a candid Good to know section outlining practical trade-offs, and we never invent prices, ratings, or testing claims.",
  },
  {
    q: "Does BigBird Curation use affiliate links?",
    a: "Yes. BigBird Curation is reader-supported, and outbound retail links on the site are affiliate links where we may earn a commission on qualifying purchases at no extra cost to you. Always check live price on Amazon along with current sizing and availability before ordering.",
  },
  {
    q: "Is the 5-Minute Neutral Beauty Routine Checklist really free?",
    a: "Yes, the one-page checklist is completely free and outlines a simple five-step morning order from gentle prep and SPF to a muted everyday lip. You can request it anytime on our Free Checklist page and unsubscribe with one click.",
  },
];

const CATEGORY_FAQS = {
  "womens-fashion": [
    {
      q: "What types of clothing and accessories are curated in Women's Fashion?",
      a: "Our Women's Fashion collection focuses on modest, mix-and-match neutral staples including knitwear, high-rise wide-leg work trousers, classic straight and wide-leg denim, structured totes, bit loafers, and gold hoops. Every piece is curated to pair cleanly across workdays, errands, and travel.",
    },
    {
      q: "How do I filter Women's Fashion picks by category?",
      a: "Use the filter buttons above the product grid to narrow the collection by Apparel, Shoes, or Bags & Accessories, or select All to view every curated staple side by side. Each card links to a dedicated detail page with fabric notes, styling ideas, and trade-offs.",
    },
    {
      q: "Where can I find outfit ideas using these wardrobe staples?",
      a: "Our fashion guides pair these neutral staples into repeatable daily formulas for office days, weekends, and seasonal capsules. A helpful starting point is our [7 Modest Work Outfits With Wide-Leg Trousers guide](/guides/modest-work-outfits-wide-leg-trousers/).",
    },
    {
      q: "Where do I check current sizes, colors, and pricing?",
      a: "BigBird Curation does not list static prices or stock counts because retail listings change frequently. Click through to the retailer from any product page to check live price on Amazon along with current sizes, inseams, and fabric details.",
    },
  ],
  "cosmetics-beauty": [
    {
      q: "What skincare and makeup staples are included in Cosmetics & Beauty?",
      a: "The Cosmetics & Beauty edit covers calm daily skincare foundations—including barrier moisturizers, broad-spectrum SPF, hydrating essences, and a gentle leave-on BHA exfoliant—alongside sheer, neutral everyday makeup and a weekly hair repair step. Every pick is curated for simple, repeatable routines rather than ten-step hauls.",
    },
    {
      q: "How should beginners introduce a new skincare product?",
      a: "Start with one change at a time, patch test first on a small area of skin, and follow the directions on the manufacturer's label. Our general routine guidance is informational only, not medical advice—if a product stings or causes persistent irritation, stop using it and consult a dermatologist.",
    },
    {
      q: "Is there a beginner skincare routine I can follow step by step?",
      a: "Yes. Our [January Skin Reset guide](/guides/january-skin-reset-routine/) walks through a calm four-week routine that starts with moisturizer and SPF, adds one hydrating layer, and introduces gentle exfoliation slowly so you can see what suits your skin.",
    },
    {
      q: "Why aren't prices or star ratings shown on beauty product cards?",
      a: "Prices, shade availability, and ingredient labels can change at any time on third-party retail listings. We omit static prices and ratings so you can check live price on Amazon and verify current shades and ingredients directly before ordering.",
    },
  ],
};

const GUIDES_HUB_FAQS = [
  {
    q: "What topics do BigBird Curation guides cover?",
    a: "Our guides focus on two practical areas: modest neutral capsule wardrobes (seasonal checklists, work outfits, and step-by-step closet planning) and calm, low-clutter daily beauty and skincare routines. Every article is written as an actionable checklist or repeatable formula rather than trend news.",
  },
  {
    q: "Which guide is best if I am building my first capsule wardrobe?",
    a: "If you want a structured process before buying anything new, start with our [How to Build a Capsule Wardrobe in 7 Steps guide](/guides/how-to-build-a-capsule-wardrobe-2027/). It walks through auditing what you already wear, choosing a neutral palette, and filling only genuine gaps.",
  },
  {
    q: "Are the skincare guides medical advice?",
    a: "No. All skincare and beauty guides on BigBird Curation are general editorial routine guidance, not medical or dermatological advice. Always patch test first when trying a new formula and consult a dermatologist for persistent skin concerns.",
  },
  {
    q: "How often are BigBird Curation buying guides updated?",
    a: "Each guide displays its latest updated date near the top of the page. We review guides periodically to keep links working, refine seasonal wardrobe advice, and remove unavailable listings.",
  },
];

const CHECKLIST_FAQS = [
  {
    q: "What is included in the 5-Minute Neutral Beauty Routine Checklist?",
    a: "The checklist is a single-page summary of a calm five-step morning routine: gentle cleanse and weekly BHA note (patch test first), barrier hydration, invisible daily broad-spectrum SPF, a sheer soft-focus base with dewy blush, and a muted neutral lip. It is designed to keep your morning routine quick and uncluttered.",
  },
  {
    q: "What happens right after I enter my email address?",
    a: "You will receive a quick confirmation email within a minute to verify your address (double opt-in). Once you click confirm, your welcome email arrives with the one-page checklist and occasional calm beauty and modest fashion edits.",
  },
  {
    q: "Are there any affiliate links or hidden costs on the checklist page?",
    a: "No. The checklist page has zero affiliate links and the guide is completely free. You can also read the full routine walkthrough anytime in our [5-Minute Neutral Beauty Routine guide](/guides/everyday-5-minute-neutral-beauty-routine/).",
  },
  {
    q: "How do I unsubscribe or review how my email is handled?",
    a: "Every email includes a one-click unsubscribe link at the bottom, and we never sell or rent subscriber addresses. Full details on how email signups are handled are listed in our Privacy Policy.",
  },
];

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInlineText(str) {
  return esc(str)
    .replace(/\[([^\]]+)\]\((\/[a-z0-9\/-]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function stripInlineMarkdown(str) {
  return String(str ?? "")
    .replace(/\[([^\]]+)\]\((\/[a-z0-9\/-]+)\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
}

function faqSchema(faqs) {
  if (!faqs || !faqs.length) return null;
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: stripInlineMarkdown(item.q),
      acceptedAnswer: {
        "@type": "Answer",
        text: stripInlineMarkdown(item.a),
      },
    })),
  };
}

function renderFaqSection(faqs, idSuffix, { proseWidth = false } = {}) {
  if (!faqs || !faqs.length) return "";
  const headingId = `faq-heading-${idSuffix}`;
  const containerClass = proseWidth ? "container container--prose" : "container";
  const itemsHtml = faqs
    .map(
      (item) => `          <div class="faq-item">
            <h3 class="faq-question">${esc(stripInlineMarkdown(item.q))}</h3>
            <p class="faq-answer">${renderInlineText(item.a)}</p>
          </div>`
    )
    .join("\n");
  return `    <section class="faq-section" aria-labelledby="${esc(headingId)}">
      <div class="${containerClass}">
        <div class="faq-header">
          <span class="eyebrow">Quick Answers</span>
          <h2 id="${esc(headingId)}">Frequently Asked Questions</h2>
        </div>
        <div class="faq-list">
${itemsHtml}
        </div>
      </div>
    </section>`;
}

function toWebp(imgPath) {
  return imgPath.replace(/\.(jpe?g|png)$/i, ".webp");
}

function formatHumanDate(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function latestIsoDate(dates, fallback) {
  const valid = dates.filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d));
  return valid.length ? valid.sort().at(-1) : fallback;
}

function pictureTag({
  src,
  alt,
  width,
  height,
  loading = "lazy",
  fetchpriority = "",
  decoding = "async",
  imgAttrs = "",
  sourceAttrs = "",
}) {
  const fpAttr = fetchpriority ? ` fetchpriority="${esc(fetchpriority)}"` : "";
  const loadAttr = loading ? ` loading="${esc(loading)}"` : "";
  const decAttr = decoding ? ` decoding="${esc(decoding)}"` : "";
  if (/\.webp$/i.test(src)) {
    return `<img src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}"${loadAttr}${decAttr}${fpAttr}${imgAttrs ? " " + imgAttrs : ""} />`;
  }
  const webp = toWebp(src);
  return `<picture>
              <source srcset="${esc(webp)}" type="image/webp"${sourceAttrs ? " " + sourceAttrs : ""} />
              <img src="${esc(src)}" alt="${esc(alt)}" width="${width}" height="${height}"${loadAttr}${decAttr}${fpAttr}${imgAttrs ? " " + imgAttrs : ""} />
            </picture>`;
}

function pinCreateUrl({ pageUrl, mediaPath, description }) {
  const u = encodeURIComponent(pageUrl);
  const m = encodeURIComponent(`${site.siteUrl}${mediaPath}`);
  const d = encodeURIComponent(description);
  return `https://www.pinterest.com/pin/create/button/?url=${u}&amp;media=${m}&amp;description=${d}`;
}

function jsonLdBlocks(entities) {
  return entities
    .filter(Boolean)
    .map(
      (obj) =>
        `  <script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", ...obj }, null, 2)}\n  </script>`
    )
    .join("\n");
}

function breadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${site.siteUrl}${item.path}`,
    })),
  };
}

function renderBreadcrumbs(items) {
  const lis = items
    .map((item, idx) => {
      const isLast = idx === items.length - 1;
      if (isLast) {
        return `<li aria-current="page">${esc(item.name)}</li>`;
      }
      return `<li><a href="${esc(item.path)}">${esc(item.name)}</a> <span aria-hidden="true">/</span></li>`;
    })
    .join("\n          ");
  return `    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <div class="container">
        <ol class="breadcrumb-list">
          ${lis}
        </ol>
      </div>
    </nav>`;
}

/* Reusable Email Lead-Capture Component (endpoint configured in ONE place: EMAIL_FORM_ACTION in /js/main.js) */
function renderLeadCapture(idSuffix, { linkHeading = false } = {}) {
  const inputId = `lead-email-${idSuffix}`;
  const headingId = `lead-heading-${idSuffix}`;
  const headingText = "Free: 5-Minute Neutral Beauty Routine Checklist";
  const headingInner = linkHeading
    ? `<a href="/free-checklist/">${headingText}</a>`
    : headingText;
  return `    <section class="lead-capture-section" aria-labelledby="${esc(headingId)}">
      <div class="container">
        <div class="lead-capture-card">
          <div class="lead-capture-copy">
            <span class="eyebrow">Free Routine Guide</span>
            <h2 id="${esc(headingId)}" class="lead-capture-heading">${headingInner}</h2>
            <p class="lead-capture-subtext">Get the one-page checklist plus our calm, curated beauty and modest fashion picks. No spam, unsubscribe anytime.</p>
          </div>
          <form class="lead-capture-form" data-lead-form novalidate>
            <label class="sr-only" for="${esc(inputId)}">Email address</label>
            <div class="lead-capture-row">
              <input class="lead-capture-input" id="${esc(inputId)}" name="email" type="email" autocomplete="email" required placeholder="Enter your email address" />
              <button class="btn-dark lead-capture-submit" type="submit">Send my free checklist</button>
            </div>
            <p class="lead-capture-status" role="status" aria-live="polite" data-lead-status></p>
          </form>
        </div>
      </div>
    </section>`;
}

function renderLayout({
  title,
  description,
  canonicalPath,
  ogImage = "/images/products/rank01-sand-cashmere-blend-sweater.webp",
  ogImageAlt = "BigBird Curation — Curated Women's Fashion & Beauty",
  ogType = "website",
  activeNav = "",
  noindex = false,
  publishedTime = "",
  modifiedTime = "",
  extraHead = "",
  schemas = [],
  mainContent,
}) {
  const canonicalUrl = `${site.siteUrl}${canonicalPath}`;
  const ogImageUrl = `${site.siteUrl}${ogImage}`;
  const navItems = [
    { key: "womens-fashion", label: "Women's Fashion", href: "/womens-fashion/" },
    { key: "cosmetics-beauty", label: "Cosmetics & Beauty", href: "/cosmetics-beauty/" },
    { key: "guides", label: "Blog", href: "/guides/" },
  ];

  const desktopNavHtml = navItems
    .map((n) => `<li><a${activeNav === n.key ? ' class="is-active"' : ""} href="${n.href}">${esc(n.label)}</a></li>`)
    .join("\n          ");

  const mobileNavHtml = navItems
    .map((n) => `<li><a${activeNav === n.key ? ' class="is-active"' : ""} href="${n.href}">${esc(n.label)}</a></li>`)
    .join("\n        ");

  const robotsMeta = noindex ? `\n  <meta name="robots" content="noindex, follow" />` : "";
  const articleDates = publishedTime
    ? `\n  <meta property="article:published_time" content="${esc(publishedTime)}" />\n  <meta property="article:modified_time" content="${esc(modifiedTime || publishedTime)}" />`
    : "";
  const extraHeadHtml = extraHead ? `\n${extraHead}` : "";
  const schemaHtml = schemas.length ? `\n${jsonLdBlocks(schemas)}` : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="author" content="${esc(site.editorialAuthor)}" />${robotsMeta}
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" type="application/rss+xml" title="${esc(site.brandName)} RSS Feed" href="${esc(site.siteUrl)}/feed.xml" />
  <meta name="p:domain_verify" content="${esc(site.pinterestVerify)}" />
  <meta property="og:site_name" content="${esc(site.brandName)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:type" content="${esc(ogType)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:image" content="${esc(ogImageUrl)}" />
  <meta property="og:image:alt" content="${esc(ogImageAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImageUrl)}" />${articleDates}
  <link rel="icon" type="image/jpeg" href="/images/profile-pic.jpg" />
  <link rel="apple-touch-icon" href="/images/profile-pic.jpg" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500&display=swap" />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Inter:wght@400;500&display=swap" rel="stylesheet" />${extraHeadHtml}
  <link rel="stylesheet" href="/css/styles.css?v=20270101" />${schemaHtml}
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>

  <header class="site-header">
    <div class="container header-row">
      <a class="brand-wordmark" href="/">${esc(site.brandName)}</a>

      <nav class="primary-nav" aria-label="Main navigation">
        <ul class="nav-links">
          ${desktopNavHtml}
        </ul>
      </nav>

      <div class="header-controls">
        <button class="icon-btn" type="button" aria-label="Search curated picks" aria-expanded="false" data-search-toggle>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7"></circle>
            <line x1="20" y1="20" x2="16.35" y2="16.35"></line>
          </svg>
        </button>

        <button class="icon-btn mobile-menu-btn" type="button" aria-label="Toggle menu" aria-expanded="false" data-mobile-toggle>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
            <line x1="3" y1="7" x2="21" y2="7"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="17" x2="21" y2="17"></line>
          </svg>
        </button>
      </div>
    </div>

    <nav class="mobile-drawer" aria-label="Mobile navigation" data-mobile-drawer>
      <ul>
        ${mobileNavHtml}
      </ul>
    </nav>

    <div class="search-strip" data-search-strip>
      <div class="container">
        <div class="search-strip-inner">
          <label for="site-search-input" class="sr-only">Search curated products and articles</label>
          <input class="search-input" id="site-search-input" type="search" placeholder="Search curated picks or buying guides..." data-search-input />
          <button class="search-close" type="button" data-search-close>Close</button>
        </div>
        <ul class="search-quick-results" hidden data-search-quick></ul>
      </div>
    </div>
  </header>

  <main id="main-content">
${mainContent}
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-top">
        <a class="footer-brand" href="/">${esc(site.brandName)}</a>

        <ul class="footer-nav">
          <li><a href="/free-checklist/">Free Checklist</a></li>
          <li><a href="/about/">About</a></li>
          <li><a href="/contact/">Contact</a></li>
          <li><a href="/privacy-policy/">Privacy Policy</a></li>
          <li><a href="/terms/">Terms</a></li>
          <li><a href="/affiliate-disclosure/">Affiliate Disclosure</a></li>
        </ul>
      </div>

      <div class="footer-bottom">
        <p class="footer-disclosure">
          Affiliate disclosure: we earn a commission when you buy through our links, at no extra cost to you.
        </p>
        <a class="footer-pinterest" href="${esc(site.pinterestUrl)}" target="_blank" rel="noopener noreferrer">Follow ${esc(site.pinterestHandle)} on Pinterest</a>
      </div>
    </div>
  </footer>

  <script src="/js/main.js?v=20261226" defer></script>
</body>
</html>
`;
}

function renderProductCard(prod, { headingTag = "h3", eager = false } = {}) {
  const cat = categories.find((c) => c.id === prod.category);
  const briefPath = `/picks/${prod.slug}/`;
  const storeName = prod.storeName || "Amazon";
  const displayTitle = prod.cardTitle || prod.title;
  const displayNote = prod.cardNote || prod.shortSummary;
  const pinHref = pinCreateUrl({
    pageUrl: `${site.siteUrl}${briefPath}`,
    mediaPath: prod.cardImage,
    description: `${prod.title} — ${prod.shortSummary} | ${site.brandName}`,
  });
  const haystack = `${prod.title} ${displayTitle} ${displayNote} ${prod.brand} ${prod.subcategory} ${cat?.title || ""}`.toLowerCase();

  return `          <article class="pick-card product-card" id="${esc(prod.id)}" data-product-subcat="${esc(prod.subcategory)}" data-pick-title="${esc(haystack)}">
            <div class="pick-media">
              <a href="${esc(briefPath)}" aria-label="View editorial details for ${esc(prod.title)}">
                ${pictureTag({
                  src: prod.cardImage,
                  alt: prod.cardImageAlt,
                  width: 800,
                  height: 1200,
                  loading: eager ? "eager" : "lazy",
                })}
              </a>
              <a class="pin-save" href="${pinHref}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(prod.title)} to Pinterest">
                ${PIN_ICON_SVG}
                Save
              </a>
            </div>
            <span class="pick-store">${esc(storeName)}</span>
            <${headingTag} class="pick-name"><a href="${esc(briefPath)}">${esc(displayTitle)}</a></${headingTag}>
            <p class="pick-note">${esc(displayNote)}</p>
            <a class="pick-btn" href="${esc(prod.affiliateUrl)}" rel="nofollow sponsored noopener" target="_blank">Shop at ${esc(storeName)}</a>
          </article>`;
}

function renderGuideCard(guide, headingTag = "h3") {
  const guidePath = `/guides/${guide.slug}/`;
  const pinHref = pinCreateUrl({
    pageUrl: `${site.siteUrl}${guidePath}`,
    mediaPath: guide.pinImage || guide.heroImage,
    description: `${guide.title} — ${guide.excerpt} | ${site.brandName}`,
  });
  return `          <article class="guide-card">
            <div class="guide-card-media-wrap">
              <a class="guide-card-media" href="${esc(guidePath)}">
                ${pictureTag({
                  src: guide.heroImage,
                  alt: guide.heroImageAlt,
                  width: guide.heroWidth,
                  height: guide.heroHeight,
                  loading: "lazy",
                })}
              </a>
              <a class="pin-save" href="${pinHref}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(guide.title)} to Pinterest">
                ${PIN_ICON_SVG}
                Save
              </a>
            </div>
            <div class="guide-card-body">
              <span class="eyebrow">${esc(guide.eyebrow)} &middot; ${esc(guide.readingTime)}</span>
              <${headingTag} class="guide-card-title"><a href="${esc(guidePath)}">${esc(guide.title)}</a></${headingTag}>
              <p>${esc(guide.excerpt)}</p>
              <a class="guide-read-link" href="${esc(guidePath)}">Read article</a>
            </div>
          </article>`;
}

function writeOut(relPath, content) {
  const full = path.join(PUBLIC_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
}

/* Sync the 20 AI product images from ../product-images/ -> public/images/products/ and clean old /picks/ dirs */
function syncCatalogAssets() {
  if (fs.existsSync(ZIP_IMAGES_DIR)) {
    fs.mkdirSync(PUBLIC_PRODUCTS_IMG_DIR, { recursive: true });
    for (const file of fs.readdirSync(ZIP_IMAGES_DIR)) {
      if (file.toLowerCase().endsWith(".webp")) {
        fs.copyFileSync(path.join(ZIP_IMAGES_DIR, file), path.join(PUBLIC_PRODUCTS_IMG_DIR, file));
      }
    }
  }

  /* Clean out removed old product pages from public/picks/ so ONLY the 20 active slugs exist */
  const picksDir = path.join(PUBLIC_DIR, "picks");
  const validSlugs = new Set(products.map((p) => p.slug));
  if (fs.existsSync(picksDir)) {
    for (const entry of fs.readdirSync(picksDir)) {
      if (!validSlugs.has(entry)) {
        fs.rmSync(path.join(picksDir, entry), { recursive: true, force: true });
      }
    }
  }
}

/* 1. Home Page (/) — Editor's Picks features ONLY ranks 1, 3, 5, 7 */
function buildHome() {
  const featured = products
    .filter((p) => p.featuredOnHome)
    .sort((a, b) => a.featuredOrder - b.featuredOrder);

  const heroPin = pinCreateUrl({
    pageUrl: `${site.siteUrl}/`,
    mediaPath: "/images/products/rank01-sand-cashmere-blend-sweater.webp",
    description: "BigBird Curation — Curated Women's Modest Fashion, Neutral Capsule Staples & Everyday Beauty",
  });

  const catTiles = categories
    .map((cat) => {
      const catPath = `/${cat.slug}/`;
      const modClass = cat.id === "cosmetics-beauty" ? " category-tile--beauty" : "";
      return `          <a class="category-tile${modClass}" href="${esc(catPath)}">
            ${pictureTag({
              src: cat.image,
              alt: cat.imageAlt,
              width: cat.imageWidth,
              height: cat.imageHeight,
              loading: "lazy",
            })}
            <span class="category-tile-label">${esc(cat.title)}</span>
          </a>`;
    })
    .join("\n\n");

  const mainContent = `    <section class="hero-section">
      <div class="hero-split">
        <div class="hero-copy">
          <span class="hero-tag">The modest edit</span>
          <h1 class="hero-headline">Shop Smarter, <br />Live Prettier</h1>
          <p class="hero-subline">Thoughtfully selected women’s fashion and everyday beauty staples, gathered in one calm edit.</p>
          <a class="hero-cta" href="#editors-picks">Shop the Edit</a>
        </div>

        <div class="hero-visual">
          ${pictureTag({
            src: "/images/hero-banner.jpg",
            alt: "Modest dresses on a brushed gold garment rack alongside beauty staples, silk scarf, and structured cream handbag on travertine",
            width: 1024,
            height: 768,
            loading: "eager",
            fetchpriority: "high",
            decoding: "async",
          })}
          <a class="pin-save" href="${heroPin}" target="_blank" rel="noopener noreferrer" aria-label="Save BigBird Curation editorial edit to Pinterest">
            ${PIN_ICON_SVG}
            Save
          </a>
        </div>
      </div>
    </section>

    <section class="category-section" aria-labelledby="shop-category-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="shop-category-heading">Shop by category</h2>
        </div>

        <div class="category-tiles">
${catTiles}
        </div>
      </div>
    </section>

    <section id="editors-picks" class="picks-section" aria-labelledby="editors-picks-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="editors-picks-heading">Editor’s picks</h2>
          <a class="view-all-link" href="/womens-fashion/">View all</a>
        </div>

        <p class="guide-disclosure">Affiliate links: we may earn a commission at no extra cost to you.</p>

        <div class="picks-grid" data-picks-grid>
${featured.map((p) => renderProductCard(p, { headingTag: "h3" })).join("\n\n")}
        </div>

        <p class="search-empty" hidden data-search-empty>No matching picks found. Try searching "sweater", "bha", "bag", or "lipstick".</p>
      </div>
    </section>

    <section class="editorial-overview-section" aria-labelledby="how-curation-works-heading">
      <div class="container">
        <div class="editorial-overview-card">
          <span class="eyebrow">How BigBird Curation Works</span>
          <h2 id="how-curation-works-heading">A Calmer Way to Build an Everyday Wardrobe &amp; Vanity</h2>
          <p>
            Online shopping for modest women's clothing and daily beauty essentials often feels louder than it needs to be. Instead of publishing endless trend roundups, BigBird Curation gathers a focused edit of dependable neutral staples across <a href="/womens-fashion/">Women's Fashion</a> and <a href="/cosmetics-beauty/">Cosmetics &amp; Beauty</a> so US shoppers can compare practical options without visual clutter.
          </p>
          <div class="editorial-overview-grid">
            <div class="editorial-overview-pillar">
              <h3>Curated for Real Routines</h3>
              <p>Every item is curated around neutral color harmony, straightforward ingredients, and repeatable daily wear—from wide-leg office trousers and cashmere-blend knits to barrier creams, invisible SPF, and muted everyday lip shades.</p>
            </div>
            <div class="editorial-overview-pillar">
              <h3>Clear Details &amp; Trade-Offs</h3>
              <p>Each dedicated product page breaks down fabric blends, routine placement, and a plain-spoken Good to know section so you can weigh fit or texture trade-offs before clicking through to check live price on Amazon.</p>
            </div>
            <div class="editorial-overview-pillar">
              <h3>Step-by-Step Guides</h3>
              <p>Not sure how pieces work together? Browse our <a href="/guides/">editorial buying guides</a> for seasonal capsule checklists and four-week skincare resets, or download our one-page <a href="/free-checklist/">5-Minute Neutral Beauty Routine Checklist</a>.</p>
            </div>
          </div>
          <p>
            We never invent prices, star ratings, or product testing claims. Every selection is documented transparently by the BigBird Curation Editorial Desk using stated fabric blends, ingredient lists, and practical styling roles, and we review our collections periodically so links stay accurate and useful. You can read more about our selection standards on our <a href="/about/">About page</a>, or follow our seasonal visual edits on Pinterest.
          </p>
        </div>
      </div>
    </section>

${renderLeadCapture("home", { linkHeading: true })}

${renderFaqSection(HOME_FAQS, "home")}`;

  const schemas = [
    {
      "@type": "Organization",
      name: site.brandName,
      url: `${site.siteUrl}/`,
      logo: `${site.siteUrl}/images/profile-pic.jpg`,
      email: site.contactEmail,
      sameAs: [site.pinterestUrl],
    },
    {
      "@type": "WebSite",
      name: site.brandName,
      url: `${site.siteUrl}/`,
      description: site.description,
    },
    {
      "@type": "ItemList",
      name: "Editor's Picks — BigBird Curation",
      itemListElement: featured.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.title,
        url: `${site.siteUrl}/picks/${p.slug}/`,
      })),
    },
    faqSchema(HOME_FAQS),
  ];

  writeOut(
    "index.html",
    renderLayout({
      title: site.siteTitle,
      description: site.description,
      canonicalPath: "/",
      ogImage: "/images/products/rank01-sand-cashmere-blend-sweater.webp",
      ogImageAlt: "BigBird Curation — Curated Modest Fashion & Everyday Beauty",
      activeNav: "home",
      publishedTime: "2026-12-17",
      modifiedTime: site.updatedDate,
      extraHead: `  <link rel="preload" as="image" href="/images/hero-banner.webp" type="image/webp" fetchpriority="high" />`,
      schemas,
      mainContent,
    })
  );
}

/* 2. Category Pages (/womens-fashion/, /cosmetics-beauty/) */
function buildCategories() {
  for (const cat of categories) {
    const catProducts = products
      .filter((p) => p.category === cat.id)
      .sort((a, b) => a.rank - b.rank);
    const orderedCandidates =
      cat.subcategories && cat.subcategories.length
        ? cat.subcategories
        : [...new Set(catProducts.map((p) => p.subcategory))];
    const subcats = orderedCandidates.filter((s) =>
      catProducts.some((p) => p.subcategory === s)
    );
    const catGuides = guides.filter((g) => g.category === cat.id);
    const verticalOgImage = catProducts[0]?.cardImage || cat.image;

    const filterHtml =
      subcats.length >= 1
        ? `        <div class="filter-bar" role="toolbar" aria-label="Filter ${esc(cat.title)} by subcategory">
          ${
            subcats.length > 1
              ? `<button class="filter-pill is-active" type="button" aria-pressed="true" data-filter-pill="all">All (${catProducts.length})</button>\n          `
              : ""
          }${subcats
            .map((s, idx) => {
              const count = catProducts.filter((p) => p.subcategory === s).length;
              const isOnly = subcats.length === 1 && idx === 0;
              return `<button class="filter-pill${isOnly ? " is-active" : ""}" type="button" aria-pressed="${isOnly ? "true" : "false"}" data-filter-pill="${esc(s)}">${esc(s)} (${count})</button>`;
            })
            .join("\n          ")}
        </div>\n`
        : "";

    const relatedGuideHtml = catGuides.length
      ? `    <section class="page-section--tight" aria-labelledby="cat-guide-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="cat-guide-heading">Related buying guide</h2>
          <a class="view-all-link" href="/guides/">All articles</a>
        </div>
        <div class="guide-grid">
${catGuides.map((g) => renderGuideCard(g, "h3")).join("\n")}
        </div>
      </div>
    </section>`
      : "";

    const breadcrumbs = [
      { name: "Home", path: "/" },
      { name: cat.title, path: `/${cat.slug}/` },
    ];

    const mainContent = `${renderBreadcrumbs(breadcrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">${esc(cat.eyebrow)}</span>
          <h1>${esc(cat.title)}</h1>
          <p>${esc(cat.intro)}</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <p class="guide-disclosure">Affiliate links: we may earn a commission at no extra cost to you.</p>
${filterHtml}        <div class="picks-grid">
${catProducts.map((p, idx) => renderProductCard(p, { headingTag: "h2", eager: idx < 2 })).join("\n\n")}
        </div>

        <p class="search-empty" hidden data-search-empty>No matching items found in ${esc(cat.title)}.</p>

        <div class="subcat-empty" hidden data-subcat-empty>
          <h2>No curated picks in <span data-subcat-empty-name>this subcategory</span> yet</h2>
          <p>We only publish verified selections rather than placeholder items.</p>
          <button class="btn-outline" type="button" data-subcat-reset>View All ${esc(cat.title)} (${catProducts.length})</button>
        </div>

        <p class="curation-note">New curated finds are added regularly — <a href="${esc(site.pinterestUrl)}" target="_blank" rel="noopener noreferrer">Follow ${esc(site.pinterestHandle)} on Pinterest</a> for the latest edits.</p>
      </div>
    </section>

${renderLeadCapture(`cat-${cat.slug}`)}
${relatedGuideHtml}
${renderFaqSection(CATEGORY_FAQS[cat.id], `cat-${cat.slug}`)}`;

    const schemas = [
      breadcrumbSchema(breadcrumbs),
      {
        "@type": "CollectionPage",
        name: cat.title,
        url: `${site.siteUrl}/${cat.slug}/`,
        description: cat.metaDescription,
      },
      {
        "@type": "ItemList",
        name: cat.title,
        itemListElement: catProducts.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.title,
          url: `${site.siteUrl}/picks/${p.slug}/`,
        })),
      },
      faqSchema(CATEGORY_FAQS[cat.id]),
    ];

    writeOut(
      `${cat.slug}/index.html`,
      renderLayout({
        title: cat.seoTitle,
        description: cat.metaDescription,
        canonicalPath: `/${cat.slug}/`,
        ogImage: verticalOgImage,
        ogImageAlt: catProducts[0]?.cardImageAlt || cat.imageAlt,
        activeNav: cat.id,
        publishedTime: "2026-12-17",
        modifiedTime: site.updatedDate,
        schemas,
        mainContent,
      })
    );
  }
}

/* 3. Dedicated Product Pages (/picks/<slug>/) for all 20 products */
function buildProductBriefs() {
  for (const prod of products) {
    const cat = categories.find((c) => c.id === prod.category);
    const briefPath = `/picks/${prod.slug}/`;
    const storeName = prod.storeName || "Amazon";
    const howHeading = prod.category === "cosmetics-beauty" ? "How to use it" : "How to style it";
    const pinHref = pinCreateUrl({
      pageUrl: `${site.siteUrl}${briefPath}`,
      mediaPath: prod.cardImage,
      description: `${prod.title} — ${prod.shortSummary} | ${site.brandName}`,
    });

    const specsRows = prod.specs
      .map((s) => `                <tr><th scope="row">${esc(s.label)}</th><td>${esc(s.value)}</td></tr>`)
      .join("\n");

    const relatedGuide = guides.find((g) => g.slug === prod.relatedGuideSlug);
    const relatedProducts = (prod.relatedSlugs || [])
      .map((slug) => products.find((p) => p.slug === slug))
      .filter(Boolean)
      .slice(0, 3);

    const breadcrumbs = [
      { name: "Home", path: "/" },
      { name: cat.navLabel, path: `/${cat.slug}/` },
      { name: prod.title, path: briefPath },
    ];

    const mainContent = `${renderBreadcrumbs(breadcrumbs)}
    <section class="brief-section">
      <div class="container">
        <article class="brief-layout">
          <div class="brief-header">
            <div>
              <span class="eyebrow">${esc(prod.brand)} &middot; ${esc(cat.navLabel)} &middot; ${esc(prod.subcategory)}</span>
              <h1 class="brief-title">${esc(prod.title)}</h1>
            </div>

            <div class="editorial-meta">
              <span>By <a href="/about/" rel="author">${esc(site.editorialAuthor)}</a></span>
              <span aria-hidden="true">&middot;</span>
              <span>Updated <time datetime="${esc(prod.updatedDate || prod.publishedDate || site.updatedDate)}">${esc(formatHumanDate(prod.updatedDate || prod.publishedDate || site.updatedDate))}</time></span>
            </div>

            <p class="guide-disclosure">Affiliate links: we may earn a commission at no extra cost to you.</p>

            <div class="brief-cta-box">
              <a class="btn-dark btn-full" href="${esc(prod.affiliateUrl)}" rel="nofollow sponsored noopener" target="_blank">Shop at ${esc(storeName)}</a>
              <p class="cta-microcopy">Opens Amazon.com in a new tab &middot; Check live price &amp; availability on Amazon</p>
            </div>
          </div>

          <div class="gallery-panel">
            <div class="gallery-stage">
              ${pictureTag({
                src: prod.cardImage,
                alt: prod.cardImageAlt,
                width: 800,
                height: 1200,
                loading: "eager",
                fetchpriority: "high",
                decoding: "async",
              })}
              <a class="pin-save" href="${pinHref}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(prod.title)} to Pinterest">
                ${PIN_ICON_SVG}
                Save
              </a>
            </div>
          </div>

          <div class="brief-body">
            <div class="brief-prose">
              <h2>Why we picked it</h2>
              ${prod.whyPicked.map((p) => `<p>${esc(p)}</p>`).join("\n              ")}

              <h2>${esc(howHeading)}</h2>
              ${prod.howToUseOrStyle.map((p) => `<p>${esc(p)}</p>`).join("\n              ")}

              <h2>Good to know</h2>
              <ul>
                ${prod.goodToKnow.map((k) => `<li>${esc(k)}</li>`).join("\n                ")}
              </ul>

              <h2>Key details</h2>
              <div class="table-wrap">
                <table class="specs-table">
                  <tbody>
${specsRows}
                  </tbody>
                </table>
              </div>

              ${
                relatedGuide
                  ? `<p>Related guide: <a href="/guides/${esc(relatedGuide.slug)}/">${esc(relatedGuide.title)}</a></p>`
                  : ""
              }
            </div>

            <div class="brief-cta-box">
              <a class="btn-outline btn-full" href="${esc(prod.affiliateUrl)}" rel="nofollow sponsored noopener" target="_blank">Shop at ${esc(storeName)}</a>
              <p class="cta-microcopy">Always confirm current shade, size, seller, and ingredients on Amazon before ordering.</p>
            </div>
          </div>
        </article>
      </div>
    </section>

${renderLeadCapture(`pick-${prod.id}`)}

    <section class="page-section" aria-labelledby="more-picks-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="more-picks-heading">Related curated picks</h2>
          <a class="view-all-link" href="/${esc(cat.slug)}/">View all ${esc(cat.navLabel)}</a>
        </div>
        <div class="picks-grid">
${relatedProducts.map((p) => renderProductCard(p, { headingTag: "h3" })).join("\n\n")}
        </div>
      </div>
    </section>`;

    const schemas = [
      breadcrumbSchema(breadcrumbs),
      {
        "@type": "Product",
        name: prod.title,
        description: prod.metaDescription,
        image: [`${site.siteUrl}${prod.cardImage}`],
        brand: {
          "@type": "Brand",
          name: prod.brand,
        },
        category: `${cat.title} > ${prod.subcategory}`,
        url: `${site.siteUrl}${briefPath}`,
      },
    ];

    writeOut(
      `picks/${prod.slug}/index.html`,
      renderLayout({
        title: prod.seoTitle,
        description: prod.metaDescription,
        canonicalPath: briefPath,
        ogImage: prod.cardImage,
        ogImageAlt: prod.cardImageAlt,
        ogType: "article",
        activeNav: prod.category,
        publishedTime: prod.publishedDate,
        modifiedTime: site.updatedDate,
        extraHead: `  <link rel="preload" as="image" href="${esc(prod.cardImage)}" type="image/webp" fetchpriority="high" />`,
        schemas,
        mainContent,
      })
    );
  }
}

/* 4. Blog / Editorial Buying Guides Hub (/guides/) & Individual Articles (/guides/<slug>/) */
function buildGuides() {
  const hubBreadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Blog", path: "/guides/" },
  ];

  const hubMain = `${renderBreadcrumbs(hubBreadcrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">The Journal</span>
          <h1>Routine &amp; Buying Guides</h1>
          <p>Practical buying checklists and side-by-side routine comparisons designed to help US shoppers build a calmer vanity and everyday wardrobe.</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <div class="guide-grid">
${guides.map((g) => renderGuideCard(g, "h2")).join("\n\n")}
        </div>
      </div>
    </section>

${renderLeadCapture("guides-hub")}

${renderFaqSection(GUIDES_HUB_FAQS, "guides-hub")}`;

  writeOut(
    "guides/index.html",
    renderLayout({
      title: "Editorial Buying & Routine Guides | BigBird Curation",
      description: "Side-by-side beauty routine comparisons and modest neutral capsule buying guides curated for US shoppers.",
      canonicalPath: "/guides/",
      ogImage: guides[0]?.pinImage || "/images/products/rank07-nude-pink-lipstick.webp",
      ogImageAlt: "BigBird Curation Editorial Buying & Routine Guides",
      activeNav: "guides",
      publishedTime: "2026-12-18",
      modifiedTime: latestIsoDate(
        guides.map((g) => g.updatedDate || g.publishedDate),
        site.updatedDate
      ),
      schemas: [
        breadcrumbSchema(hubBreadcrumbs),
        {
          "@type": "CollectionPage",
          name: "Editorial Buying & Routine Guides",
          url: `${site.siteUrl}/guides/`,
        },
        faqSchema(GUIDES_HUB_FAQS),
      ],
      mainContent: hubMain,
    })
  );

  for (const guide of guides) {
    const guidePath = `/guides/${guide.slug}/`;
    const guideModDate = guide.updatedDate || guide.publishedDate || site.updatedDate;
    const breadcrumbs = [
      { name: "Home", path: "/" },
      { name: "Blog", path: "/guides/" },
      { name: guide.title, path: guidePath },
    ];
    const guideHeroPinHref = pinCreateUrl({
      pageUrl: `${site.siteUrl}${guidePath}`,
      mediaPath: guide.pinImage || guide.heroImage,
      description: `${guide.title} — ${guide.excerpt} | ${site.brandName}`,
    });

    const tableHead = guide.comparisonHeaders.map((h) => `<th scope="col">${esc(h)}</th>`).join("");
    const tableBody = guide.comparisonRows
      .map((row) => `                  <tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`)
      .join("\n");

    const sectionsHtml = guide.sections
      .map((sec) => {
        const linkedProd = sec.productId ? products.find((p) => p.id === sec.productId) : null;
        const storeName = linkedProd?.storeName || sec.productCard?.storeName || "Amazon";

        const secFigure = sec.image
          ? `          <figure class="guide-figure">
            <div class="guide-figure-media">
              ${pictureTag({
                src: sec.image.src,
                alt: sec.image.alt,
                width: sec.image.width,
                height: sec.image.height,
                loading: "lazy",
              })}
              <a class="pin-save" href="${pinCreateUrl({
                pageUrl: `${site.siteUrl}${guidePath}`,
                mediaPath: sec.image.src,
                description: `${sec.heading} — ${guide.title} | ${site.brandName}`,
              })}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(sec.heading)} to Pinterest">
                ${PIN_ICON_SVG}
                Save
              </a>
            </div>${sec.image.caption ? `\n            <figcaption class="guide-figure-caption">${esc(sec.image.caption)}</figcaption>` : ""}
          </figure>`
          : "";

        const secOrdered =
          sec.orderedList && sec.orderedList.length
            ? `          <ol>\n${sec.orderedList.map((b) => `            <li>${renderInlineText(b)}</li>`).join("\n")}\n          </ol>`
            : "";

        const secBullets =
          sec.bullets && sec.bullets.length
            ? `          <ul>\n${sec.bullets.map((b) => `            <li>${renderInlineText(b)}</li>`).join("\n")}\n          </ul>`
            : "";

        const secTable = sec.table
          ? `          <div class="table-wrap">
            <table class="comparison-table">
              <thead>
                <tr>${sec.table.headers.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr>
              </thead>
              <tbody>
${sec.table.rows.map((row) => `                <tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("\n")}
              </tbody>
            </table>
          </div>`
          : "";

        const secGallery =
          sec.gallery && sec.gallery.length
            ? `          <div class="guide-outfit-gallery">
${sec.gallery
  .map(
    (gImg) => `            <figure class="guide-figure">
              <div class="guide-figure-media">
                ${pictureTag({
                  src: gImg.src,
                  alt: gImg.alt,
                  width: gImg.width,
                  height: gImg.height,
                  loading: "lazy",
                })}
                <a class="pin-save" href="${pinCreateUrl({
                  pageUrl: `${site.siteUrl}${guidePath}`,
                  mediaPath: gImg.src,
                  description: `${gImg.caption || sec.heading} — ${guide.title} | ${site.brandName}`,
                })}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(gImg.caption || sec.heading)} to Pinterest">
                  ${PIN_ICON_SVG}
                  Save
                </a>
              </div>${gImg.caption ? `\n              <figcaption class="guide-figure-caption">${esc(gImg.caption)}</figcaption>` : ""}
            </figure>`
  )
  .join("\n")}
          </div>`
            : "";

        let callout = "";
        if (linkedProd) {
          const calloutPinHref = pinCreateUrl({
            pageUrl: `${site.siteUrl}/picks/${linkedProd.slug}/`,
            mediaPath: linkedProd.cardImage,
            description: `${linkedProd.title} — ${linkedProd.shortSummary} | ${site.brandName}`,
          });
          callout = `            <div class="inline-product-callout">
              <div class="inline-callout-media">
                <a href="/picks/${esc(linkedProd.slug)}/">
                  ${pictureTag({
                    src: linkedProd.cardImage,
                    alt: linkedProd.cardImageAlt,
                    width: 800,
                    height: 1200,
                    loading: "lazy",
                  })}
                </a>
                <a class="pin-save" href="${calloutPinHref}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(linkedProd.title)} to Pinterest">
                  ${PIN_ICON_SVG}
                  Save
                </a>
              </div>
              <div class="inline-callout-body">
                <span class="pick-store">${esc(storeName)} &middot; ${esc(linkedProd.subcategory)}</span>
                <h3 class="inline-callout-title"><a href="/picks/${esc(linkedProd.slug)}/">${esc(linkedProd.title)}</a></h3>
                <p>${esc(linkedProd.shortSummary)}</p>
                <div class="inline-callout-actions">
                  <a class="btn-dark" href="${esc(linkedProd.affiliateUrl)}" rel="nofollow sponsored noopener" target="_blank">Shop at ${esc(storeName)}</a>
                  <a class="btn-outline" href="/picks/${esc(linkedProd.slug)}/">View Details</a>
                </div>
              </div>
            </div>`;
        } else if (sec.productCard) {
          const pc = sec.productCard;
          const pcMediaHtml = pc.image
            ? `\n              <div class="inline-callout-media inline-callout-media--natural">
                ${pictureTag({
                  src: pc.image,
                  alt: pc.imageAlt,
                  width: pc.width,
                  height: pc.height,
                  loading: "lazy",
                })}
                <a class="pin-save" href="${pinCreateUrl({
                  pageUrl: `${site.siteUrl}${guidePath}`,
                  mediaPath: pc.image,
                  description: `${pc.title} — ${pc.summary} | ${site.brandName}`,
                })}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(pc.title)} to Pinterest">
                  ${PIN_ICON_SVG}
                  Save
                </a>
              </div>`
            : "";
          callout = `            <div class="inline-product-callout${pc.image ? "" : " inline-product-callout--no-media"}">${pcMediaHtml}
              <div class="inline-callout-body">
                <span class="pick-store">${esc(storeName)} &middot; ${esc(pc.subcategory)}</span>
                <h3 class="inline-callout-title">${esc(pc.title)}</h3>
                <p>${esc(pc.summary)}</p>
                <div class="inline-callout-actions">
                  <a class="btn-dark" href="${esc(pc.affiliateUrl)}" rel="nofollow sponsored noopener" target="_blank">Shop at ${esc(storeName)}</a>
                </div>
              </div>
            </div>`;
        }

        return [
          `          <h2>${esc(sec.heading)}</h2>`,
          secFigure,
          ...(sec.paragraphs || []).map((p) => `          <p>${renderInlineText(p)}</p>`),
          secOrdered,
          secBullets,
          ...(sec.afterParagraphs || []).map((p) => `          <p>${renderInlineText(p)}</p>`),
          secTable,
          secGallery,
          callout,
        ]
          .filter(Boolean)
          .join("\n");
      })
      .join("\n\n");

    const mainContent = `${renderBreadcrumbs(breadcrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">${esc(guide.eyebrow)} &middot; ${esc(guide.readingTime)}</span>
          <h1>${esc(guide.title)}</h1>
          <p>${esc(guide.excerpt)}</p>
          <p class="guide-disclosure">Affiliate links: we may earn a commission at no extra cost to you.</p>
          <div class="editorial-meta">
            <span>By <a href="/about/" rel="author">${esc(site.editorialAuthor)}</a></span>
            <span aria-hidden="true">&middot;</span>
            <span>Updated <time datetime="${esc(guideModDate)}">${esc(formatHumanDate(guideModDate))}</time></span>
          </div>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <div class="guide-hero-visual">
          ${pictureTag({
            src: guide.heroImage,
            alt: guide.heroImageAlt,
            width: guide.heroWidth,
            height: guide.heroHeight,
            loading: "eager",
            fetchpriority: "high",
          })}
          <a class="pin-save" href="${guideHeroPinHref}" target="_blank" rel="noopener noreferrer" aria-label="Save ${esc(guide.title)} to Pinterest">
            ${PIN_ICON_SVG}
            Save
          </a>
        </div>

        <article class="prose-card">
${
  guide.skipDefaultIntroBox
    ? (guide.introParagraphs || []).map((p) => `          <p>${renderInlineText(p)}</p>`).join("\n")
    : `          <div class="direct-answer-box">
            <p>${esc(guide.directAnswer)}</p>
          </div>

          <h2>${esc(guide.comparisonTitle)}</h2>
          <div class="table-wrap">
            <table class="comparison-table">
              <thead>
                <tr>${tableHead}</tr>
              </thead>
              <tbody>
${tableBody}
              </tbody>
            </table>
          </div>`
}

${sectionsHtml}
        </article>
      </div>
    </section>

${renderLeadCapture(`guide-${guide.slug}`)}

${renderFaqSection(guide.faqs, `guide-${guide.slug}`, { proseWidth: true })}`;

    const schemas = [
      breadcrumbSchema(breadcrumbs),
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.metaDescription,
        image: [`${site.siteUrl}${guide.pinImage}`, `${site.siteUrl}${guide.heroImage}`],
        datePublished: guide.publishedDate,
        dateModified: guideModDate,
        author: {
          "@type": "Organization",
          name: site.editorialAuthor,
          url: `${site.siteUrl}/about/`,
        },
        publisher: {
          "@type": "Organization",
          name: site.brandName,
          url: `${site.siteUrl}/`,
          logo: {
            "@type": "ImageObject",
            url: `${site.siteUrl}/images/profile-pic.jpg`,
          },
        },
        mainEntityOfPage: `${site.siteUrl}${guidePath}`,
      },
      faqSchema(guide.faqs),
    ];

    writeOut(
      `guides/${guide.slug}/index.html`,
      renderLayout({
        title: guide.seoTitle,
        description: guide.metaDescription,
        canonicalPath: guidePath,
        ogImage: guide.pinImage,
        ogImageAlt: guide.heroImageAlt,
        ogType: "article",
        activeNav: "guides",
        publishedTime: guide.publishedDate,
        modifiedTime: guideModDate,
        schemas,
        mainContent,
      })
    );
  }
}

/* 5. Core & Legal Pages (/about/, /contact/, /affiliate-disclosure/, /privacy-policy/, /terms/, /404.html) */
function buildStaticPages() {
  const featured = products
    .filter((p) => p.featuredOnHome)
    .sort((a, b) => a.featuredOrder - b.featuredOrder);

  const aboutCrumbs = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about/" },
  ];
  writeOut(
    "about/index.html",
    renderLayout({
      title: "About Our Editorial Curation Process | BigBird Curation",
      description:
        "Learn how BigBird Curation selects modest women's fashion, neutral wardrobe staples, everyday cosmetics, and calm skincare for US shoppers.",
      canonicalPath: "/about/",
      schemas: [breadcrumbSchema(aboutCrumbs), { "@type": "AboutPage", name: "About BigBird Curation", url: `${site.siteUrl}/about/` }],
      mainContent: `${renderBreadcrumbs(aboutCrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">Our Story &amp; Standards</span>
          <h1>About BigBird Curation</h1>
          <p>A calm, uncluttered modest fashion and everyday beauty edit created to make finding dependable wardrobe staples and straightforward skincare simpler for US shoppers.</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <article class="prose-card">
          <h2>Why We Curate</h2>
          <p>
            Shopping online for daily beauty staples and modest neutral clothing can quickly feel noisy. Between fleeting viral fads, cluttered storefronts, and ten-step routines nobody has time to maintain on a weekday morning, practical classics often get buried.
          </p>
          <p>
            <strong>BigBird Curation</strong> was built as a quiet editorial alternative focused on two core pillars: <a href="/womens-fashion/">Women's Fashion</a> (cashmere-blend knitwear, wide-leg work trousers, clean high-rise denim, handbags, classic bit loafers, and gold hoops) and <a href="/cosmetics-beauty/">Cosmetics &amp; Beauty</a> (evidence-led exfoliants, ceramide hydration, invisible SPF, and five-minute neutral makeup).
          </p>

          <h2>How We Evaluate &amp; Document Picks</h2>
          <ul>
            <li><strong>Material &amp; formula clarity:</strong> We highlight exact fabric blends, finishes, and key routine roles rather than vague hype.</li>
            <li><strong>Capsule compatibility:</strong> Every piece is chosen to pair cleanly with warm neutral wardrobes and low-fuss daily routines.</li>
            <li><strong>Honest trade-offs:</strong> Every product page includes a candid <em>Good to know</em> section—we never invent prices, ratings, or exaggerated promises.</li>
          </ul>

          <h2>Our Editorial Process &amp; Selection Criteria</h2>
          <p>
            Every product brief and buying guide on BigBird Curation is assembled by the <strong>BigBird Curation Editorial Desk</strong> using consistent, practical criteria: fabric or ingredient transparency, modest silhouettes that layer cleanly across seasons, broad everyday utility, and clear fit or texture notes. Rather than claiming hands-on laboratory testing or publishing invented star scores, we document each item's stated specifications, styling role, and practical limitations so readers can decide whether it fits their own closet or bathroom shelf.
          </p>

          <h2>How Guides &amp; Picks Are Updated</h2>
          <p>
            Fashion inventory and cosmetic packaging shift over time. We review our <a href="/guides/">editorial guides</a> and curated product pages periodically to verify active retail links, replace unavailable listings, and refine seasonal wardrobe formulas. Each guide and product brief displays its latest updated date near the top of the page, and we only update a date when meaningful edits have been made.
          </p>

          <h2>Affiliate Disclosure &amp; Reader Transparency</h2>
          <p>
            BigBird Curation is reader-supported. When you click through our retail links and complete a qualifying purchase on Amazon.com, we may earn an affiliate commission at no extra cost to you. Affiliate relationships never influence which trade-offs we note, and we encourage readers to check live price, sizing, and ingredient labels directly on the retailer page before ordering. Read our full <a href="/affiliate-disclosure/">Affiliate Disclosure</a>, <a href="${esc(site.pinterestUrl)}" target="_blank" rel="noopener noreferrer">Follow ${esc(site.pinterestHandle)} on Pinterest</a>, or reach our editorial desk via our <a href="/contact/">Contact page</a>.
          </p>
        </article>
      </div>
    </section>`,
    })
  );

  const contactCrumbs = [
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact/" },
  ];
  writeOut(
    "contact/index.html",
    renderLayout({
      title: "Contact BigBird Curation — Editorial & Brand Inquiries",
      description: "Get in touch with the BigBird Curation editorial desk for product questions, corrections, or partnership inquiries.",
      canonicalPath: "/contact/",
      schemas: [breadcrumbSchema(contactCrumbs), { "@type": "ContactPage", name: "Contact BigBird Curation", url: `${site.siteUrl}/contact/` }],
      mainContent: `${renderBreadcrumbs(contactCrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">Get in Touch</span>
          <h1>Contact Us</h1>
          <p>Questions about a curated product brief, link update, or brand inquiry? Send a note below or email our desk directly.</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <div class="prose-card">
          <h2>Direct Email</h2>
          <p>
            Email us anytime at <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>. We review reader notes and typically reply within 2 business days.
          </p>

          <h2>Send a Message</h2>
          <form class="form-stack" data-contact-form novalidate>
            <div class="form-field">
              <label class="form-label" for="contact-name">Name</label>
              <input class="form-input" id="contact-name" name="name" type="text" autocomplete="name" required placeholder="Your name" />
            </div>

            <div class="form-field">
              <label class="form-label" for="contact-email">Email</label>
              <input class="form-input" id="contact-email" name="email" type="email" autocomplete="email" required placeholder="you@example.com" />
            </div>

            <div class="form-field">
              <label class="form-label" for="contact-message">Message</label>
              <textarea class="form-textarea" id="contact-message" name="message" required placeholder="How can we help?"></textarea>
            </div>

            <div>
              <button class="btn-dark" type="submit">Send Message</button>
            </div>

            <p class="form-status" role="status" aria-live="polite" data-form-status></p>
          </form>
        </div>
      </div>
    </section>`,
    })
  );

  const discCrumbs = [
    { name: "Home", path: "/" },
    { name: "Affiliate Disclosure", path: "/affiliate-disclosure/" },
  ];
  writeOut(
    "affiliate-disclosure/index.html",
    renderLayout({
      title: "FTC Affiliate Disclosure & Policies | BigBird Curation",
      description: "US FTC-compliant affiliate disclosure and Amazon Associates operating statement for bigbirdcuration.com.",
      canonicalPath: "/affiliate-disclosure/",
      schemas: [breadcrumbSchema(discCrumbs)],
      mainContent: `${renderBreadcrumbs(discCrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">Transparency</span>
          <h1>Affiliate Disclosure</h1>
          <p>Last updated: December 19, 2026</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <article class="prose-card">
          <h2>FTC Disclosure</h2>
          <p>
            In compliance with the US Federal Trade Commission (FTC) Guides Concerning the Use of Endorsements and Testimonials in Advertising, please assume that outbound retail product links on <strong>bigbirdcuration.com</strong> (including "Shop at Amazon" buttons) are affiliate links. When you buy through our links, BigBird Curation earns a commission at <strong>no extra cost to you</strong>.
          </p>

          <h2>Amazon Associates Program</h2>
          <p>
            <strong>As an Amazon Associate, BigBird Curation earns from qualifying purchases.</strong> Product prices, shade availability, ingredient updates, and shipping terms are controlled solely by Amazon and third-party sellers and may change at any time. Always confirm live pricing and current details on the retailer page before placing an order.
          </p>

          <h2>Editorial Independence</h2>
          <p>
            We curate women's fashion, cosmetics, and skincare staples based on everyday utility, formula clarity, and wardrobe cohesion. Brands cannot pay to alter our trade-off notes, and affiliate relationships never increase the price you pay.
          </p>

          <h2>Questions</h2>
          <p>
            If you have questions regarding our affiliate disclosures, please contact <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>.
          </p>
        </article>
      </div>
    </section>`,
    })
  );

  const privCrumbs = [
    { name: "Home", path: "/" },
    { name: "Privacy Policy", path: "/privacy-policy/" },
  ];
  writeOut(
    "privacy-policy/index.html",
    renderLayout({
      title: "Privacy Policy & Cookie Disclosures | BigBird Curation",
      description: "Privacy Policy for bigbirdcuration.com covering server logs, email signups, outbound Amazon affiliate links, and Pinterest referrals.",
      canonicalPath: "/privacy-policy/",
      schemas: [breadcrumbSchema(privCrumbs)],
      mainContent: `${renderBreadcrumbs(privCrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">Legal</span>
          <h1>Privacy Policy</h1>
          <p>Last updated: December 19, 2026</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <article class="prose-card">
          <h2>Information We Collect</h2>
          <p>
            <strong>bigbirdcuration.com</strong> is a static editorial publication. We do not require user accounts, do not display intrusive popups, and do not sell personal information. If you subscribe to our checklist or email us voluntarily at <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>, we use your email address solely to send requested updates or respond to your inquiry, and you may unsubscribe at any time.
          </p>

          <h2>Server Logs &amp; Typography</h2>
          <p>
            Our hosting provider records standard HTTP access logs (such as anonymized IP metrics, browser user-agent, and requested URL) for security, caching, and abuse prevention. Page typography is loaded via Google Fonts.
          </p>

          <h2>Affiliate Links &amp; Pinterest</h2>
          <p>
            When you click an outbound retailer link (such as Amazon.com) or use a Pinterest Save button, you navigate to a third-party service governed by its own privacy policy. Retail affiliate networks place standard referral cookies on their domains to credit qualifying purchases.
          </p>

          <h2>Children's Privacy</h2>
          <p>
            bigbirdcuration.com is intended for a general adult US shopping audience and is not directed at children under 13 years of age.
          </p>

          <h2>Your Choices &amp; Contact</h2>
          <p>
            You may clear or restrict cookies anytime in your browser settings. For privacy inquiries, email <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>.
          </p>
        </article>
      </div>
    </section>`,
    })
  );

  const termsCrumbs = [
    { name: "Home", path: "/" },
    { name: "Terms", path: "/terms/" },
  ];
  writeOut(
    "terms/index.html",
    renderLayout({
      title: "Terms of Use & Editorial Conditions | BigBird Curation",
      description: "Terms of Use for bigbirdcuration.com covering editorial product information, third-party retail purchases, and intellectual property.",
      canonicalPath: "/terms/",
      schemas: [breadcrumbSchema(termsCrumbs)],
      mainContent: `${renderBreadcrumbs(termsCrumbs)}
    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">Legal</span>
          <h1>Terms of Use</h1>
          <p>Last updated: December 19, 2026</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <article class="prose-card">
          <h2>Editorial Content &amp; Informational Purpose</h2>
          <p>
            All articles, buying guides, and curated product pages published on <strong>bigbirdcuration.com</strong> are provided for general informational and editorial reference only. Skincare and cosmetic notes are not medical or dermatological advice; always read manufacturer packaging, directions, and ingredient labels prior to use.
          </p>

          <h2>Third-Party Retailers &amp; Pricing</h2>
          <p>
            BigBird Curation does not sell, ship, or fulfill physical merchandise directly. When you follow a "Shop at Amazon" link, your transaction takes place solely with the third-party retailer under their terms, return policies, and live pricing.
          </p>

          <h2>Intellectual Property</h2>
          <p>
            Original editorial text, page layout, and original visual imagery on bigbirdcuration.com may not be republished in bulk without written permission. Product names and brand trademarks belong to their respective owners.
          </p>

          <h2>Contact</h2>
          <p>
            Questions regarding these Terms of Use may be sent to <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>.
          </p>
        </article>
      </div>
    </section>`,
    })
  );

  const checklistCrumbs = [
    { name: "Home", path: "/" },
    { name: "Free Checklist", path: "/free-checklist/" },
  ];
  writeOut(
    "free-checklist/index.html",
    renderLayout({
      title: "Free 5-Minute Beauty Routine Checklist | BigBird Curation",
      description: "Get our free one-page 5-Minute Neutral Beauty Routine Checklist plus calm curated beauty and modest fashion picks. No spam, unsubscribe anytime.",
      canonicalPath: "/free-checklist/",
      ogImage: "/images/products/rank03-bha-liquid-exfoliant.webp",
      ogImageAlt: "Free 5-Minute Neutral Beauty Routine Checklist by BigBird Curation",
      schemas: [
        breadcrumbSchema(checklistCrumbs),
        {
          "@type": "WebPage",
          name: "Free: 5-Minute Neutral Beauty Routine Checklist",
          url: `${site.siteUrl}/free-checklist/`,
          description: "Get our free one-page 5-Minute Neutral Beauty Routine Checklist plus calm curated beauty and modest fashion picks.",
        },
        faqSchema(CHECKLIST_FAQS),
      ],
      mainContent: `${renderBreadcrumbs(checklistCrumbs)}
    <section class="page-intro">
      <div class="container container--prose">
        <div class="page-intro-inner">
          <span class="eyebrow">Free Routine Guide</span>
          <h1>Free: 5-Minute Neutral Beauty Routine Checklist</h1>
          <p>A calm, one-page morning routine checklist—plus occasional curated beauty and modest fashion picks. No spam, unsubscribe anytime.</p>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container container--prose">
        <div class="prose-card checklist-landing-card">
          <div class="direct-answer-box">
            <p><strong>Checklist preview (5 steps on 1 page):</strong> 1) Gentle cleanse &amp; weekly BHA · 2) Barrier hydration · 3) Invisible daily broad-spectrum SPF · 4) Sheer soft-focus base &amp; dewy blush · 5) Muted everyday neutral lip.</p>
          </div>

          <form class="lead-capture-form" data-lead-form novalidate>
            <label class="sr-only" for="lead-email-checklist-page">Email address</label>
            <div class="lead-capture-row">
              <input class="lead-capture-input" id="lead-email-checklist-page" name="email" type="email" autocomplete="email" required placeholder="Enter your email address" />
              <button class="btn-dark lead-capture-submit" type="submit">Send my free checklist</button>
            </div>
            <p class="lead-capture-status" role="status" aria-live="polite" data-lead-status></p>
          </form>

          <p class="cta-microcopy">Check your inbox within a minute to confirm your email. No spam, unsubscribe anytime — see our <a href="/privacy-policy/">Privacy Policy</a>.</p>

          <h2>Step-by-Step Preview: What’s Inside</h2>
          <p>
            Designed to print or keep saved on your phone, the one-page checklist lays out a repeatable five-minute morning sequence without crowded shelves or complicated layering:
          </p>
          <ul>
            <li><strong>Step 1 — Gentle Prep:</strong> A calm morning rinse or mild cleanser, plus a simple note on keeping leave-on BHA exfoliation to one or two evenings a week (always patch test first).</li>
            <li><strong>Step 2 — Barrier Hydration:</strong> A plain, fragrance-free moisturizing layer so skin feels comfortable before makeup or cold weather.</li>
            <li><strong>Step 3 — Daily Broad-Spectrum SPF:</strong> Applying invisible or lightweight sunscreen as your final skincare step every morning.</li>
            <li><strong>Step 4 — Sheer Base &amp; Soft Flush:</strong> One light complexion layer paired with a blendable neutral blush for an awake, natural finish.</li>
            <li><strong>Step 5 — Muted Everyday Lip:</strong> A low-maintenance neutral-rose lip finish that pairs smoothly with workwear and weekend outfits.</li>
          </ul>

          <h2>Who This Checklist Is For</h2>
          <p>
            This guide is built for busy readers who want a reliable weekday beauty order they can finish in five minutes—especially beginners simplifying an overcrowded bathroom drawer, travelers packing light, or anyone pairing a calm neutral vanity with a <a href="/guides/everyday-5-minute-neutral-beauty-routine/">minimalist everyday routine</a>. You can start with the basics you already own and build slowly rather than buying a full new shelf at once. It is general routine guidance, not medical advice.
          </p>

          <h2>What Happens After You Sign Up</h2>
          <p>
            We use double opt-in so your inbox stays protected and clutter-free. Within a minute of submitting your email, you will receive a short confirmation message asking you to verify your address. Once you click the confirmation link, your welcome email arrives immediately with the one-page checklist, followed by occasional curated beauty and modest fashion edits when new guides are published. We never sell or share subscriber addresses, and every email includes a one-click unsubscribe link—review full details in our <a href="/privacy-policy/">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </section>

${renderFaqSection(CHECKLIST_FAQS, "free-checklist", { proseWidth: true })}`,
    })
  );

  writeOut(
    "404.html",
    renderLayout({
      title: "Page Not Found — Explore Current Edits | BigBird Curation",
      description: "This page has moved or been retired. Browse BigBird Curation's latest Women's Fashion and Cosmetics & Beauty edits.",
      canonicalPath: "/404.html",
      noindex: true,
      mainContent: `    <section class="page-intro">
      <div class="container">
        <div class="page-intro-inner">
          <span class="eyebrow">404 &middot; Page Not Found</span>
          <h1>We couldn’t find that page.</h1>
          <p>The link you followed may have moved or been retired. Explore our current Women’s Fashion and Cosmetics &amp; Beauty collections below.</p>
          <div class="action-row">
            <a class="btn-dark" href="/womens-fashion/">Women's Fashion</a>
            <a class="btn-outline" href="/cosmetics-beauty/">Cosmetics &amp; Beauty</a>
            <a class="btn-outline" href="/guides/">Blog</a>
          </div>
        </div>
      </div>
    </section>

    <section class="page-section">
      <div class="container">
        <div class="section-header">
          <h2>Editor’s picks</h2>
        </div>
        <div class="picks-grid">
${featured.map((p) => renderProductCard(p, { headingTag: "h3" })).join("\n\n")}
        </div>
      </div>
    </section>`,
    })
  );

  /* Permanent redirect stubs (including /blog/ -> /guides/) */
  const legacyRedirects = [
    ["blog/index.html", "/guides/"],
    ["bags-accessories.html", "/womens-fashion/"],
    ["bags-accessories/index.html", "/womens-fashion/"],
    ["about.html", "/about/"],
    ["contact.html", "/contact/"],
    ["affiliate-disclosure.html", "/affiliate-disclosure/"],
    ["privacy-policy.html", "/privacy-policy/"],
  ];
  for (const [legacyFile, targetPath] of legacyRedirects) {
    const targetUrl = `${site.siteUrl}${targetPath}`;
    writeOut(
      legacyFile,
      `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Redirecting to ${esc(targetPath)}</title>
  <meta name="robots" content="noindex, follow" />
  <link rel="canonical" href="${esc(targetUrl)}" />
  <meta http-equiv="refresh" content="0; url=${esc(targetPath)}" />
  <script>window.location.replace(${JSON.stringify(targetPath)} + (window.location.hash || ""));</script>
</head>
<body>
  <p>Redirecting to <a href="${esc(targetPath)}">${esc(targetUrl)}</a>...</p>
</body>
</html>
`
    );
  }
}

/* 6. Sitemap (all product pages + categories + guides + core pages), Robots, RSS Feed & .htaccess */
function buildSystemFiles() {
  const latestGuideDate = latestIsoDate(
    guides.map((g) => g.updatedDate || g.publishedDate),
    site.updatedDate
  );
  const latestSiteDate = latestIsoDate(
    [
      site.updatedDate,
      ...guides.map((g) => g.updatedDate || g.publishedDate),
      ...products.map((p) => p.updatedDate || p.publishedDate),
    ],
    site.updatedDate
  );

  const urls = [
    { loc: "/", priority: "1.0", lastmod: latestSiteDate },
    ...categories.map((c) => {
      const catDates = [
        ...products.filter((p) => p.category === c.id).map((p) => p.updatedDate || p.publishedDate),
        ...guides.filter((g) => g.category === c.id).map((g) => g.updatedDate || g.publishedDate),
      ];
      return { loc: `/${c.slug}/`, priority: "0.9", lastmod: latestIsoDate(catDates, site.updatedDate) };
    }),
    { loc: "/guides/", priority: "0.9", lastmod: latestGuideDate },
    ...guides.map((g) => ({
      loc: `/guides/${g.slug}/`,
      priority: "0.8",
      lastmod: g.updatedDate || g.publishedDate || site.updatedDate,
    })),
    ...products.map((p) => ({
      loc: `/picks/${p.slug}/`,
      priority: "0.8",
      lastmod: p.updatedDate || p.publishedDate || site.updatedDate,
    })),
    { loc: "/free-checklist/", priority: "0.8", lastmod: "2026-12-20" },
    { loc: "/about/", priority: "0.6", lastmod: site.updatedDate },
    { loc: "/contact/", priority: "0.5", lastmod: site.updatedDate },
    { loc: "/affiliate-disclosure/", priority: "0.4", lastmod: site.updatedDate },
    { loc: "/privacy-policy/", priority: "0.4", lastmod: site.updatedDate },
    { loc: "/terms/", priority: "0.4", lastmod: site.updatedDate },
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${site.siteUrl}${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
  writeOut("sitemap.xml", sitemapXml);

  writeOut(
    "robots.txt",
    `User-agent: *
Allow: /

Sitemap: ${site.siteUrl}/sitemap.xml
`
  );

  const llmsTxt = `# ${site.brandName}

> ${site.description}

## Collections
${categories.map((c) => `- [${c.title}](${site.siteUrl}/${c.slug}/): ${c.metaDescription}`).join("\n")}

## Editorial Buying & Routine Guides
${guides.map((g) => `- [${g.title}](${site.siteUrl}/guides/${g.slug}/): ${g.metaDescription}`).join("\n")}

## Curated Product Pages (${products.length} Picks)
${products.map((p) => `- [${p.title}](${site.siteUrl}/picks/${p.slug}/): ${p.metaDescription}`).join("\n")}

## About & Policies
- [Free 5-Minute Beauty Routine Checklist](${site.siteUrl}/free-checklist/)
- [About ${site.brandName}](${site.siteUrl}/about/)
- [Privacy Policy](${site.siteUrl}/privacy-policy/)
- [Terms of Use](${site.siteUrl}/terms/)
- [Affiliate Disclosure](${site.siteUrl}/affiliate-disclosure/)
`;
  writeOut("llms.txt", llmsTxt);

  const feedItems = [
    ...guides.map((g) => ({
      title: g.title,
      link: `${site.siteUrl}/guides/${g.slug}/`,
      desc: g.excerpt,
      media: `${site.siteUrl}${g.pinImage}`,
      pubDate: new Date(`${g.updatedDate}T12:00:00Z`).toUTCString(),
    })),
    ...products.map((p) => ({
      title: p.title,
      link: `${site.siteUrl}/picks/${p.slug}/`,
      desc: p.shortSummary,
      media: `${site.siteUrl}${p.cardImage}`,
      pubDate: new Date(`${p.updatedDate}T12:00:00Z`).toUTCString(),
    })),
  ];

  const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(site.brandName)} — Women's Fashion &amp; Beauty</title>
    <link>${site.siteUrl}/</link>
    <description>${esc(site.description)}</description>
    <language>en-us</language>
    <atom:link href="${site.siteUrl}/feed.xml" rel="self" type="application/rss+xml" />
${feedItems
  .map(
    (it) => `    <item>
      <title>${esc(it.title)}</title>
      <link>${esc(it.link)}</link>
      <guid isPermaLink="true">${esc(it.link)}</guid>
      <pubDate>${esc(it.pubDate)}</pubDate>
      <description>${esc(it.desc)}</description>
      <media:content url="${esc(it.media)}" medium="image" type="image/webp" width="800" height="1200" />
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`;
  writeOut("feed.xml", feedXml);

  writeOut(
    ".htaccess",
    `# BigBird Curation — Hostinger Production Configuration (v4 — ${products.length}-Product Catalog)
Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On

  # 1. Force HTTPS and non-www canonical domain
  RewriteCond %{HTTPS} !=on [OR]
  RewriteCond %{HTTP_HOST} ^www\\.bigbirdcuration\\.com$ [NC]
  RewriteRule ^ https://bigbirdcuration.com%{REQUEST_URI} [L,R=301]

  # 2. Permanent redirect /blog/ and /blog/* -> /guides/
  RewriteRule ^blog(/.*)?$ /guides/ [L,R=301]

  # 3. Clean 301 redirects from legacy URLs
  RewriteRule ^picks/beauty/2026-06-13-it-cosmetics-cc-cream-foundation-spf-50-full-coverage-color-corrector/?$ /picks/it-cosmetics-cc-cream-spf-50/ [L,R=301]
  RewriteRule ^bags-accessories(\\.html|/)?$ /womens-fashion/ [L,R=301]
  RewriteRule ^about\\.html$ /about/ [L,R=301]
  RewriteRule ^contact\\.html$ /contact/ [L,R=301]
  RewriteRule ^affiliate-disclosure\\.html$ /affiliate-disclosure/ [L,R=301]
  RewriteRule ^privacy-policy\\.html$ /privacy-policy/ [L,R=301]
  RewriteRule ^modest-fashion\\.html$ /cosmetics-beauty/ [L,R=301]
</IfModule>

<IfModule mod_headers.c>
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set X-Frame-Options "SAMEORIGIN"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json application/xml application/rss+xml image/svg+xml
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/html "access plus 10 minutes"
  ExpiresByType application/xml "access plus 1 hour"
  ExpiresByType application/rss+xml "access plus 1 hour"
  ExpiresByType text/css "access plus 7 days"
  ExpiresByType application/javascript "access plus 7 days"
  ExpiresByType image/webp "access plus 30 days"
  ExpiresByType image/jpeg "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 30 days"
</IfModule>
`
  );
}

const legacyPreviewCss = path.join(PUBLIC_DIR, "css", "home-editorial.css");
if (fs.existsSync(legacyPreviewCss)) {
  fs.rmSync(legacyPreviewCss, { force: true });
}

syncCatalogAssets();
buildHome();
buildCategories();
buildProductBriefs();
buildGuides();
buildStaticPages();
buildSystemFiles();

console.log(
  `Built BigBird Curation v4: ${categories.length} categories, ${products.length} product pages, ${guides.length} guides, /free-checklist/, /blog/ redirect, /terms/, 404.html, sitemap.xml (${10 + guides.length + products.length} URLs), feed.xml`
);
