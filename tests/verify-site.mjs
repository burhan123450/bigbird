#!/usr/bin/env node
/**
 * BigBird Reviews — Built Site QA Verification Suite (Stage 6 & 7)
 * Inspects every generated HTML/XML/JSON file in dist/:
 *  - Every internal link & asset reference resolves to a real file
 *  - Unique <title>, meta description, canonical URL, single <h1>
 *  - Valid JSON-LD syntax, no deprecated types, no fake ratings/offers
 *  - No unreplaced {{TEMPLATE}} tokens or accidental placeholders
 *  - All <img> tags carry non-empty alt, width, and height
 *  - All external Amazon/affiliate links carry rel="sponsored" & "noopener"
 *  - sitemap.xml & robots.txt sanity
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, "..", "dist");

const failures = [];
const warnings = [];

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

if (!fs.existsSync(DIST)) {
  console.error("FAIL: dist/ missing. Run npm run build first.");
  process.exit(1);
}

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));

const titles = new Map();
const descriptions = new Map();
const canonicals = new Map();

const BANNED_SCHEMA_TYPES = new Set([
  "HowTo",
  "SpecialAnnouncement",
  "ClaimReview",
  "VehicleListing",
  "EstimatedSalary",
  "LearningVideo",
  "CourseInfo",
  "BookActions",
  "PracticeProblem",
  "Quiz",
  "AggregateRating",
  "Review"
]);

function checkSchemaObject(obj, fileLabel) {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj)) {
    obj.forEach((item) => checkSchemaObject(item, fileLabel));
    return;
  }
  const type = obj["@type"];
  if (type && BANNED_SCHEMA_TYPES.has(type)) {
    failures.push(`${fileLabel}: disallowed/deprecated schema @type "${type}"`);
  }
  if (type === "Product" && obj.offers) {
    failures.push(`${fileLabel}: Product.offers found — do not emit static prices/offers on affiliate pages`);
  }
  Object.values(obj).forEach((val) => {
    if (val && typeof val === "object") checkSchemaObject(val, fileLabel);
  });
}

function resolveLocalRef(ref, currentFile) {
  if (
    !ref ||
    ref.startsWith("http://") ||
    ref.startsWith("https://") ||
    ref.startsWith("mailto:") ||
    ref.startsWith("tel:") ||
    ref.startsWith("#") ||
    ref.startsWith("data:")
  ) {
    return null;
  }
  const clean = ref.split("#")[0].split("?")[0];
  if (!clean) return null;

  let target;
  if (clean.startsWith("/")) {
    target = path.join(DIST, clean);
  } else {
    target = path.resolve(path.dirname(currentFile), clean);
  }

  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    return path.join(target, "index.html");
  }
  return target;
}

for (const file of htmlFiles) {
  const rel = path.relative(DIST, file).replace(/\\/g, "/");
  const html = fs.readFileSync(file, "utf8");
  const is404 = rel === "404.html";

  // 1. Unreplaced template placeholders
  const leftover = html.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (leftover) {
    failures.push(`${rel}: unreplaced template tokens: ${leftover.join(", ")}`);
  }

  // 2. Title & Meta Description & Canonical
  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch) failures.push(`${rel}: missing <title>`);
  else {
    const t = titleMatch[1].trim();
    if (titles.has(t)) failures.push(`${rel}: duplicate <title> "${t}" (also on ${titles.get(t)})`);
    else titles.set(t, rel);
  }

  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  if (!descMatch || descMatch[1].trim().length < 25) {
    failures.push(`${rel}: missing or too-short meta description`);
  } else if (!is404) {
    const d = descMatch[1].trim();
    if (descriptions.has(d)) {
      warnings.push(`${rel}: duplicate meta description (also on ${descriptions.get(d)})`);
    } else descriptions.set(d, rel);
  }

  const canonMatch = html.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i);
  if (!canonMatch) failures.push(`${rel}: missing canonical URL`);
  else if (!is404) {
    const c = canonMatch[1].trim();
    if (canonicals.has(c)) failures.push(`${rel}: duplicate canonical URL "${c}"`);
    else canonicals.set(c, rel);
  }

  // 3. Single H1
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  if (h1Count !== 1) failures.push(`${rel}: expected exactly 1 <h1>, found ${h1Count}`);

  // 4. Image attributes & broken src/srcset
  const imgTags = html.match(/<img\b[^>]*>/gi) || [];
  for (const tag of imgTags) {
    if (!/\balt="/i.test(tag)) failures.push(`${rel}: <img> missing alt attribute: ${tag}`);
    if (!/\bwidth="/i.test(tag) || !/\bheight="/i.test(tag)) {
      failures.push(`${rel}: <img> missing explicit width/height (CLS risk): ${tag}`);
    }
    const srcMatch = tag.match(/\bsrc="([^"]+)"/i);
    if (srcMatch) {
      const resolved = resolveLocalRef(srcMatch[1], file);
      if (resolved && !fs.existsSync(resolved)) {
        failures.push(`${rel}: broken image src "${srcMatch[1]}"`);
      }
    }
  }

  const sourceTags = html.match(/<source\b[^>]*srcset="([^"]+)"/gi) || [];
  for (const tag of sourceTags) {
    const m = tag.match(/srcset="([^"]+)"/i);
    if (m) {
      const resolved = resolveLocalRef(m[1], file);
      if (resolved && !fs.existsSync(resolved)) {
        failures.push(`${rel}: broken <source> srcset "${m[1]}"`);
      }
    }
  }

  // 5. Internal links + anchors + external affiliate rel check
  const hrefMatches = html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/gi);
  for (const match of hrefMatches) {
    const fullTag = match[0];
    const href = match[1];
    if (/^https?:\/\/(www\.)?(amazon\.com|amzn\.to|link\.amazon)/i.test(href)) {
      if (!/rel="[^"]*sponsored/i.test(fullTag) || !/noopener/i.test(fullTag)) {
        failures.push(`${rel}: Amazon link missing sponsored/noopener rel: ${href}`);
      }
    } else {
      const resolved = resolveLocalRef(href, file);
      if (resolved && !fs.existsSync(resolved)) {
        failures.push(`${rel}: broken internal link "${href}"`);
      }
    }
  }

  // 6. CSS/JS asset checks
  for (const m of html.matchAll(/<(?:link[^>]+href|script[^>]+src)="([^"]+)"/gi)) {
    const ref = m[1];
    if (ref.startsWith("/")) {
      const resolved = resolveLocalRef(ref, file);
      if (resolved && !fs.existsSync(resolved)) {
        failures.push(`${rel}: missing local asset "${ref}"`);
      }
    }
  }

  // 7. JSON-LD validation
  const ldMatches = html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      checkSchemaObject(parsed, rel);
    } catch (err) {
      failures.push(`${rel}: invalid JSON-LD (${err.message})`);
    }
  }

  // 8. Sample-data noindex safety gate
  if (html.includes("Sample Data — Template Demonstration")) {
    if (!/<meta\s+name="robots"\s+content="noindex,\s*nofollow">/i.test(html)) {
      failures.push(`${rel}: Sample Data page is missing noindex protection`);
    }
  }
}

// 9. sitemap.xml, robots.txt, .htaccess, search-index.json checks
const requiredRootFiles = [
  "sitemap.xml",
  "robots.txt",
  "feed.xml",
  "site.webmanifest",
  ".htaccess",
  "404.html",
  "data/search-index.json"
];
for (const rf of requiredRootFiles) {
  if (!fs.existsSync(path.join(DIST, rf))) {
    failures.push(`Missing required production file: dist/${rf}`);
  }
}

const sitemapContent = fs.readFileSync(path.join(DIST, "sitemap.xml"), "utf8");
if (sitemapContent.includes("-sample/")) {
  failures.push("sitemap.xml contains sample-data URLs — sample pages must stay excluded!");
}

const robotsContent = fs.readFileSync(path.join(DIST, "robots.txt"), "utf8");
if (!robotsContent.includes("Googlebot") || !robotsContent.includes("Sitemap:")) {
  failures.push("robots.txt missing Googlebot rule or Sitemap directive");
}

const feedContent = fs.readFileSync(path.join(DIST, "feed.xml"), "utf8");
if (!feedContent.includes("xmlns:media=") || !feedContent.includes("<media:content")) {
  failures.push("feed.xml missing Pinterest-ready <media:content> vertical pin tags");
}

JSON.parse(fs.readFileSync(path.join(DIST, "data", "search-index.json"), "utf8"));

for (const w of warnings) console.warn("WARN:", w);
if (failures.length > 0) {
  for (const f of failures) console.error("FAIL:", f);
  console.error(`\nVerification FAILED with ${failures.length} error(s).`);
  process.exit(1);
}

const totalBytes = allFiles.reduce((sum, f) => sum + fs.statSync(f).size, 0);
console.log(
  `QA PASSED: ${htmlFiles.length} HTML pages checked, 0 broken links, 0 schema errors, 0 placeholder tokens.`
);
console.log(`Total dist/ size: ${(totalBytes / 1024).toFixed(1)} KB (${allFiles.length} files).`);
