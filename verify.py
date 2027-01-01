import json
import os
import re
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(ROOT, "public")
DATA = os.path.join(ROOT, "src", "data")

products = json.load(open(os.path.join(DATA, "products.json"), encoding="utf-8"))
guides = json.load(open(os.path.join(DATA, "guides.json"), encoding="utf-8"))
categories = json.load(open(os.path.join(DATA, "categories.json"), encoding="utf-8"))
site = json.load(open(os.path.join(DATA, "site.json"), encoding="utf-8"))

LEGACY_STUBS = {
    "blog/index.html",
    "bags-accessories.html",
    "bags-accessories/index.html",
    "about.html",
    "contact.html",
    "affiliate-disclosure.html",
    "privacy-policy.html",
}

FORBIDDEN_WORDS = [
    "abaya",
    "hijab",
    "dubai customs",
    "exit certificate",
    "typelingo",
    "stanley tumbler",
]
DEPRECATED_SCHEMA = {
    "HowTo",
    "FAQPage",
    "SpecialAnnouncement",
    "ClaimReview",
    "PracticeProblem",
    "Quiz",
}

EXPECTED_SLUGS = {p["slug"] for p in products}
EXPECTED_HOME_FEATURED = {
    "suuksess-cashmere-blend-crew-neck-sweater-sand",
    "paulas-choice-2-bha-liquid-exfoliant",
    "jw-pei-gabbi-ruched-hobo-bag",
    "charlotte-tilbury-matte-revolution-pillow-talk",
}

pages = []
for dirpath, _, files in os.walk(PUB):
    for f in sorted(files):
        if f.endswith(".html"):
            pages.append(os.path.relpath(os.path.join(dirpath, f), PUB))
pages.sort()

errors = []
seen_titles = {}
seen_descs = {}
seen_canonicals = {}
canonical_page_count = 0

if len(products) != 24:
    errors.append(f"products.json: expected 24 products, found {len(products)}")

# Ensure ONLY the 20 expected product directories exist in public/picks/
picks_dir = os.path.join(PUB, "picks")
actual_pick_dirs = set(os.listdir(picks_dir)) if os.path.isdir(picks_dir) else set()
if actual_pick_dirs != EXPECTED_SLUGS:
    missing = EXPECTED_SLUGS - actual_pick_dirs
    extra = actual_pick_dirs - EXPECTED_SLUGS
    if missing:
        errors.append(f"public/picks: missing product pages: {sorted(missing)}")
    if extra:
        errors.append(f"public/picks: leftover old product pages: {sorted(extra)}")

for page in pages:
    norm_page = page.replace("\\", "/")
    html = open(os.path.join(PUB, page), encoding="utf-8").read()
    lower_html = html.lower()

    for word in FORBIDDEN_WORDS:
        if word in lower_html:
            errors.append(f"{norm_page}: contains removed/stale phrase '{word}'")
    if "pinterest.com/bigbirdreviews" in lower_html or "@bigbirdreviews" in lower_html:
        errors.append(f"{norm_page}: contains outdated @BigBirdReviews Pinterest reference")

    if norm_page in LEGACY_STUBS:
        if 'name="robots" content="noindex, follow"' not in html:
            errors.append(f"{norm_page}: legacy redirect stub missing noindex")
        continue

    canonical_page_count += 1
    is_404 = norm_page == "404.html"

    h1s = re.findall(r"<h1\b", html)
    if len(h1s) != 1:
        errors.append(f"{norm_page}: expected 1 <h1>, found {len(h1s)}")

    tm = re.search(r"<title>(.*?)</title>", html, re.S)
    if not tm:
        errors.append(f"{norm_page}: missing <title>")
    else:
        raw_title = tm.group(1).strip().replace("&amp;", "&").replace("&quot;", '"')
        if not (30 <= len(raw_title) <= 80):
            errors.append(f"{norm_page}: title length {len(raw_title)} outside 30-80 chars ('{raw_title}')")
        if raw_title in seen_titles:
            errors.append(f"{norm_page}: duplicate title with {seen_titles[raw_title]}")
        seen_titles[raw_title] = norm_page

    dm = re.search(r'<meta name="description" content="([^"]+)"', html)
    if not dm:
        errors.append(f"{norm_page}: missing meta description")
    else:
        desc = dm.group(1)
        if desc in seen_descs:
            errors.append(f"{norm_page}: duplicate meta description with {seen_descs[desc]}")
        seen_descs[desc] = norm_page

    for meta_tag in [
        'property="og:title"',
        'property="og:description"',
        'property="og:image"',
        'property="og:url"',
        'property="og:type"',
        'name="twitter:card"',
        'name="twitter:title"',
        'name="twitter:description"',
        'name="twitter:image"',
    ]:
        if meta_tag not in html:
            errors.append(f"{norm_page}: missing {meta_tag}")

    cm = re.search(r'<link rel="canonical" href="([^"]+)"', html)
    if not cm:
        errors.append(f"{norm_page}: missing canonical")
    else:
        can = cm.group(1)
        if can in seen_canonicals:
            errors.append(f"{norm_page}: duplicate canonical with {seen_canonicals[can]}")
        seen_canonicals[can] = norm_page

    if 'name="p:domain_verify" content="289ee0d69a4b767fc961328643026c49"' not in html:
        errors.append(f"{norm_page}: missing verified p:domain_verify tag")
    expected_pin_url = site["pinterestUrl"]
    expected_pin_label = f"Follow {site['pinterestHandle']} on Pinterest"
    if expected_pin_url not in html or expected_pin_label not in html:
        errors.append(f"{norm_page}: missing {expected_pin_label} ({expected_pin_url}) link")

    # Lead capture required on homepage, /free-checklist/, categories, guides, and all product pages
    needs_lead = (
        norm_page in {"index.html", "free-checklist/index.html", "womens-fashion/index.html", "cosmetics-beauty/index.html"}
        or norm_page.startswith("guides/")
        or norm_page.startswith("picks/")
    )
    if needs_lead and ("data-lead-form" not in html or "Send my free checklist" not in html):
        errors.append(f"{norm_page}: missing email lead capture component")

    # No affiliate links allowed on /free-checklist/
    if norm_page == "free-checklist/index.html":
        if "link.amazon" in lower_html or "amazon.com" in lower_html:
            errors.append("free-checklist/index.html: must not contain affiliate links")

    # Homepage checks: hero preload + ONLY ranks 1, 3, 5, 7 in Editor's Picks
    if norm_page == "index.html":
        if '<link rel="preload" as="image" href="/images/hero-banner.webp"' not in html:
            errors.append("index.html: missing hero WebP preload link")
        if 'src="/images/hero-banner.jpg"' not in html or 'loading="eager"' not in html:
            errors.append("index.html: hero image must load eagerly")
        home_picks = set(re.findall(r'href="/picks/([^/"]+)/"', html))
        if home_picks != EXPECTED_HOME_FEATURED:
            errors.append(f"index.html: Editor's Picks mismatch; expected {sorted(EXPECTED_HOME_FEATURED)}, got {sorted(home_picks)}")

    # Disclosure above first affiliate link on all 20 product pages and both guides
    if norm_page.startswith("picks/") or (norm_page.startswith("guides/") and norm_page != "guides/index.html"):
        disc_pos = html.find("Affiliate links: we may earn a commission at no extra cost to you.")
        cta_pos = html.find("Shop at Amazon")
        if disc_pos == -1:
            errors.append(f"{norm_page}: missing affiliate disclosure line above first CTA")
        elif cta_pos != -1 and disc_pos > cta_pos:
            errors.append(f"{norm_page}: affiliate disclosure appears after first Shop at Amazon link")

    # Verify exact affiliate link for each product page
    if norm_page.startswith("picks/"):
        slug = norm_page.split("/")[1]
        prod = next((p for p in products if p["slug"] == slug), None)
        if prod and prod["affiliateUrl"] not in html:
            errors.append(f"{norm_page}: missing exact affiliate link {prod['affiliateUrl']}")

    # Local asset & link resolution
    for attr in ("href", "src", "srcset"):
        for m in re.finditer(attr + r'="(/[^"#?\s]+)', html):
            p = m.group(1)
            rel = "index.html" if p == "/" else p.lstrip("/")
            target = os.path.join(PUB, rel)
            if os.path.isdir(target):
                target = os.path.join(target, "index.html")
            if not os.path.exists(target):
                errors.append(f"{norm_page}: broken {attr}={p}")

    # Images alt, width, height
    for m in re.finditer(r"<img\b[^>]*>", html):
        tag = m.group(0)
        for req in ("width=", "height="):
            if req not in tag:
                errors.append(f"{norm_page}: <img> missing {req}: {tag[:80]}")
        alt_m = re.search(r'alt="([^"]*)"', tag)
        if not alt_m or not alt_m.group(1).strip():
            errors.append(f"{norm_page}: <img> has missing or empty alt: {tag[:80]}")

    # Affiliate links compliance
    for m in re.finditer(r"<a\b[^>]*(?:amazon\.com|link\.amazon)[^>]*>", html):
        tag = m.group(0)
        if "nofollow" not in tag or "sponsored" not in tag or 'target="_blank"' not in tag:
            errors.append(f"{norm_page}: affiliate link missing rel/target: {tag[:80]}")

    # JSON-LD schema validation
    schema_blocks = re.findall(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', html, re.S)
    if not is_404 and not schema_blocks:
        errors.append(f"{norm_page}: missing JSON-LD structured data")
    types_seen = set()
    for blk in schema_blocks:
        try:
            data = json.loads(blk)
            stype = data.get("@type")
            types_seen.add(stype)
            if not data.get("@context") or not stype:
                errors.append(f"{norm_page}: JSON-LD missing @context or @type")
            if stype in DEPRECATED_SCHEMA:
                errors.append(f"{norm_page}: uses deprecated schema type {stype}")
            if "AggregateRating" in blk or '"offers"' in blk:
                errors.append(f"{norm_page}: JSON-LD contains unverified rating/offers")
        except Exception as exc:
            errors.append(f"{norm_page}: invalid JSON-LD ({exc})")

    if norm_page.startswith("picks/") and "Product" not in types_seen:
        errors.append(f"{norm_page}: missing Product JSON-LD schema")
    if norm_page.startswith("guides/") and norm_page != "guides/index.html" and "Article" not in types_seen:
        errors.append(f"{norm_page}: missing Article JSON-LD schema")

# Check .htaccess /blog/ redirect & Task 8 legacy IT Cosmetics redirect
htaccess = open(os.path.join(PUB, ".htaccess"), encoding="utf-8").read()
if "RewriteRule ^blog(/.*)?$ /guides/ [L,R=301]" not in htaccess:
    errors.append(".htaccess: missing /blog/ -> /guides/ 301 redirect")
if "RewriteRule ^picks/beauty/2026-06-13-it-cosmetics-cc-cream-foundation-spf-50-full-coverage-color-corrector/?$ /picks/it-cosmetics-cc-cream-spf-50/ [L,R=301]" not in htaccess:
    errors.append(".htaccess: missing Task 8 legacy IT Cosmetics 301 redirect")

# Check /free-checklist/ exists
if not os.path.exists(os.path.join(PUB, "free-checklist", "index.html")):
    errors.append("Missing free-checklist/index.html")

# Check 60 pin images exist in public/images/pins/
pins_dir = os.path.join(PUB, "images", "pins")
day_pins = [f for f in os.listdir(pins_dir) if re.match(r"^day\d{2}-pin[12]\.webp$", f)] if os.path.isdir(pins_dir) else []
if len(day_pins) != 60:
    errors.append(f"public/images/pins: expected 60 dayXX-pinY.webp images, found {len(day_pins)}")

# Validate sitemap.xml (/, categories, /guides/, guides, products, /free-checklist/, 5 static pages)
expected_sitemap_count = 1 + len(categories) + 1 + len(guides) + len(products) + 6
sitemap_path = os.path.join(PUB, "sitemap.xml")
if not os.path.exists(sitemap_path):
    errors.append("Missing sitemap.xml")
else:
    tree = ET.parse(sitemap_path)
    locs = [el.text for el in tree.getroot().findall("{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
    if len(locs) != expected_sitemap_count:
        errors.append(f"sitemap.xml: expected {expected_sitemap_count} canonical URLs, found {len(locs)}")
    if "https://bigbirdcuration.com/free-checklist/" not in locs:
        errors.append("sitemap.xml: missing https://bigbirdcuration.com/free-checklist/")
    for loc in locs:
        if loc.endswith(".html"):
            errors.append(f"sitemap.xml: should not contain .html URL {loc}")

robots_txt = open(os.path.join(PUB, "robots.txt"), encoding="utf-8").read()
if "Sitemap: https://bigbirdcuration.com/sitemap.xml" not in robots_txt:
    errors.append("robots.txt: missing Sitemap reference")

feed_path = os.path.join(PUB, "feed.xml")
if not os.path.exists(feed_path):
    errors.append("Missing feed.xml")
else:
    ftree = ET.parse(feed_path)
    items = ftree.getroot().findall("./channel/item")
    expected_feed_min = len(products) + len(guides)
    if len(items) < expected_feed_min:
        errors.append(f"feed.xml: expected >={expected_feed_min} items ({len(products)} picks + {len(guides)} guides), found {len(items)}")

print(f"Verified {canonical_page_count} canonical pages + {len(LEGACY_STUBS)} redirect stubs + sitemap.xml + robots.txt + feed.xml")
if errors:
    print("VERIFICATION ERRORS:")
    for e in errors:
        print(" -", e)
    raise SystemExit(1)
print(f"ALL QA CHECKS PASSED: {len(products)} product pages, {len(guides)} guides, /free-checklist/, 60 pin images, 0 broken links, {site['pinterestHandle']}, lead capture, /blog/ redirect, hero preload & SEO/Schema verified!")
