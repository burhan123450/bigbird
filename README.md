# BigBird Reviews

> **"We test the hype. We keep only what works."**

Lightweight static editorial affiliate review website built with **HTML5, modern CSS, Vanilla JavaScript, JSON data, and reusable templates** — zero frameworks, zero databases, zero paid dependencies. Designed to upload directly into Hostinger's `public_html/` folder.

---

## Quick Start (3 Simple Commands)

Open a terminal inside `bigbird-reviews/` and run:

| Goal | Command |
|---|---|
| Rebuild website & run all checks | `npm run check` |
| Preview locally (like Hostinger URLs) | `npm run serve` → open `http://127.0.0.1:4173/` |
| Save a dated backup `.zip` of `dist/` | `npm run backup` |

---

## Before You Publish Live (Required Updates)

Right now, the site safely uses placeholder configuration and **5 clearly labeled Sample Data entries** (automatically set to `noindex` so Google ignores them). Before uploading publicly:

1. **Update your domain, email, and brand details** in `src/data/site.json`:
   - `siteUrl`: change `https://bigbirdreviews.example` to your real Namecheap domain (e.g., `https://yourdomain.com`).
   - `domainIsPlaceholder`: set to `false`.
   - `contactEmail`: change `hello@bigbirdreviews.example` to your real email.
   - `emailIsPlaceholder`: set to `false`.
   - `amazonAssociates.trackingTagConfigured`: set to `true` once your Amazon Associates links are added.
2. **Replace the 5 sample products** in `src/data/products.json` with real products:
   - Use only **honest evaluation labels** (`"hands-on"` if you physically tested it, `"research-based"` if compiled from verified specs/documentation).
   - Add **authorized photos** inside `src/assets/images/products/` (`.webp` + `.jpg` fallback — never scrape or hotlink Amazon images).
   - Paste your official **Amazon Associates URL** in `affiliateUrl`.
   - Change `indexable` from `false` to `true` so Google and `sitemap.xml` pick up the page.
3. **Update or remove the sample comparison** in `src/data/comparisons.json` (or add real comparisons referencing your new product IDs).
4. **Review Privacy Policy & legal copy** (`src/pages/privacy-policy.html`) with qualified legal guidance before scaling.
5. **Run `npm run check`** and inspect the site locally before uploading.

---

## How to Add a New Product (5 Minutes — No Redesign Needed)

1. Save an optimized product image (recommended `1200×900`, `4:3`) into `src/assets/images/products/`.
2. Copy an existing object in `src/data/products.json`, give it a unique `id` and `slug`, and fill in:
   - `name`, `brand`, `category`, `dataMode`, `indexable`
   - `image` (`webp`, `fallback`, `width`, `height`, `alt`, `caption`)
   - `shortDescription`, `bestFor`, `avoidSummary`
   - `keySpecs`, `pros`, `cons`, `whoShouldBuy`, `whoShouldAvoid`
   - `affiliateUrl` (official Amazon Associates link), `datePublished`, `lastUpdated`
   - `bottomLine`, `reviewContent`
3. Run `npm run check`. Your new review page, category card, homepage listing, search index, RSS feed, and `sitemap.xml` update automatically!

---

## How to Upload to Hostinger (`public_html/`)

*(Never upload automatically without confirming your backup first.)*

1. Run `npm run check` and confirm zero errors.
2. Run `npm run backup` to save a dated zip inside `backups/bigbird-reviews-prod-YYYY-MM-DD.zip`.
3. Log in to Hostinger **hPanel → Websites → File Manager**.
4. Open `public_html/`. If an empty placeholder file exists (`default.php`), keep a backup or confirm before removing it.
5. Upload the **contents of `dist/`** (or upload `bigbird-reviews-prod-YYYY-MM-DD.zip` and extract inside `public_html/` so `index.html` and `.htaccess` sit directly in `public_html/`).
6. Enable SSL on Hostinger (usually active by default) and verify every page in a private browser window.

> **Namecheap DNS:** No DNS changes are required from this project. Your existing domain connection stays untouched.

---

## Folder Map

- `src/data/` — All editable content (`site.json`, `categories.json`, `products.json`, `comparisons.json`, `guides.json`, `authors.json`)
- `src/templates/` — Reusable HTML page layouts
- `src/pages/` — About, Contact, Privacy Policy, Affiliate Disclosure, Editorial Policy
- `src/assets/` — CSS, Vanilla JS, self-hosted fonts, brand SVGs, images, and Hostinger `.htaccess`
- `scripts/` — Zero-dependency build, validation, preview server, and backup zip tools
- `tests/` — Automated link, SEO, accessibility, schema, and placeholder checks
- `dist/` — Clean production output (upload **contents** to Hostinger `public_html/`)
- `backups/` — Timestamped `.zip` snapshots of verified production builds
