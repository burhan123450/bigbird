#!/usr/bin/env node
/**
 * BigBird Reviews — Source Data Validator
 * Checks JSON structure, required product fields, image files, and cross-references.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");

const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const errors = [];
const warnings = [];

const site = readJson(path.join(SRC, "data", "site.json"));
const categories = readJson(path.join(SRC, "data", "categories.json"));
const products = readJson(path.join(SRC, "data", "products.json"));
const comparisons = readJson(path.join(SRC, "data", "comparisons.json"));
const guides = readJson(path.join(SRC, "data", "guides.json"));

const catSlugs = new Set(categories.map((c) => c.slug));
const prodIds = new Set();
const prodSlugs = new Set();

const REQUIRED_PRODUCT_FIELDS = [
  "id",
  "slug",
  "name",
  "brand",
  "category",
  "dataMode",
  "image",
  "shortDescription",
  "bestFor",
  "keySpecs",
  "pros",
  "cons",
  "whoShouldBuy",
  "whoShouldAvoid",
  "lastUpdated",
  "datePublished",
  "bottomLine",
  "reviewContent"
];

const checkLocalAsset = (webPath, context) => {
  if (!webPath) return;
  const rel = webPath.replace(/^\/+/, "");
  const full = path.join(SRC, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing asset file for ${context}: ${full}`);
  }
};

for (const p of products) {
  for (const field of REQUIRED_PRODUCT_FIELDS) {
    if (p[field] === undefined || p[field] === null || p[field] === "") {
      errors.push(`Product "${p.id || "?"}" missing required field: ${field}`);
    }
  }
  if (prodIds.has(p.id)) errors.push(`Duplicate product id: ${p.id}`);
  if (prodSlugs.has(p.slug)) errors.push(`Duplicate product slug: ${p.slug}`);
  prodIds.add(p.id);
  prodSlugs.add(p.slug);

  if (!catSlugs.has(p.category)) {
    errors.push(`Product "${p.id}" references unknown category "${p.category}"`);
  }
  if (!["sample", "draft", "research-based", "hands-on"].includes(p.dataMode)) {
    errors.push(`Product "${p.id}" has invalid dataMode "${p.dataMode}"`);
  }
  if (p.dataMode === "sample" && p.indexable === true) {
    errors.push(`Product "${p.id}" is sample data but has indexable: true`);
  }
  if (p.image) {
    if (!p.image.alt || p.image.alt.length < 12) {
      warnings.push(`Product "${p.id}" has short/missing image alt text`);
    }
    checkLocalAsset(p.image.fallback, `product:${p.id} fallback`);
    if (p.image.webp) checkLocalAsset(p.image.webp, `product:${p.id} webp`);
  }
}

for (const comp of comparisons) {
  if (!catSlugs.has(comp.category)) {
    errors.push(`Comparison "${comp.slug}" references unknown category "${comp.category}"`);
  }
  for (const pid of comp.productIds || []) {
    if (!prodIds.has(pid)) {
      errors.push(`Comparison "${comp.slug}" references unknown productId "${pid}"`);
    }
  }
}

for (const g of guides) {
  if (!catSlugs.has(g.category)) {
    errors.push(`Guide "${g.slug}" references unknown category "${g.category}"`);
  }
  if (g.image) {
    checkLocalAsset(g.image.fallback, `guide:${g.slug} fallback`);
    if (g.image.webp) checkLocalAsset(g.image.webp, `guide:${g.slug} webp`);
  }
  for (const pid of g.relatedProductIds || []) {
    if (!prodIds.has(pid)) {
      errors.push(`Guide "${g.slug}" references unknown relatedProductId "${pid}"`);
    }
  }
}

if (site.domainIsPlaceholder) {
  warnings.push(`site.json still uses placeholder domain (${site.siteUrl}) — update before public launch.`);
}
if (site.emailIsPlaceholder) {
  warnings.push(`site.json contactEmail (${site.contactEmail}) marked unconfirmed — verify mailbox exists before public launch.`);
}
if (!site.amazonAssociates.trackingTagConfigured) {
  warnings.push("Amazon Associates tracking tag not yet configured — sample CTAs safely point to disclosure note.");
}

for (const w of warnings) console.warn("WARN:", w);
if (errors.length > 0) {
  for (const e of errors) console.error("ERROR:", e);
  process.exit(1);
}
console.log(
  `Validation passed (${categories.length} categories, ${products.length} products, ${comparisons.length} comparisons, ${guides.length} guides, ${warnings.length} launch reminders).`
);
