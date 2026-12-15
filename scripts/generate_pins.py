#!/usr/bin/env python3
"""
BigBird Reviews — Zero-Cost Automated Pinterest Pin Generator
Creates 2 distinct vertical 1000x1500 (2:3) Pinterest Pin images per product
and buying guide inside src/assets/images/pins/, plus ready-to-upload Pinterest
Business Bulk CSV files inside exports/.

Usage:
  python scripts/generate_pins.py                     # live CSV excludes sample items
  python scripts/generate_pins.py --include-samples   # also exports preview CSV with samples
"""

import argparse
import csv
import datetime as dt
import json
import textwrap
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
DATA = SRC / "data"
PINS_DIR = SRC / "assets" / "images" / "pins"
EXPORTS_DIR = ROOT / "exports"

W, H = 1000, 1500

# Brand palette matching tokens.css
BG_CANVAS = (248, 246, 241)
BG_SURFACE = (255, 255, 255)
BG_LINEN = (239, 236, 228)
RULE = (212, 205, 189)
INK = (27, 30, 33)
INK_SOFT = (75, 80, 85)
PINE = (31, 74, 62)
PINE_LIGHT = (184, 206, 198)
OCHRE = (150, 82, 16)
OCHRE_SOFT = (246, 239, 227)


def load_font(candidates, size):
    for p in candidates:
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


FONT_SERIF = [
    r"C:\Windows\Fonts\georgia.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
]
FONT_SERIF_BOLD = [
    r"C:\Windows\Fonts\georgiab.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
]
FONT_SANS = [
    r"C:\Windows\Fonts\segoeui.ttf",
    r"C:\Windows\Fonts\arial.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]
FONT_SANS_BOLD = [
    r"C:\Windows\Fonts\segoeuib.ttf",
    r"C:\Windows\Fonts\arialbd.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
]


def draw_wrapped(draw, text, font, fill, x, y, max_w, line_gap=10, max_lines=4):
    avg_char = max(8, draw.textlength("M", font=font) * 0.62)
    wrap_chars = max(12, int(max_w / avg_char))
    lines = textwrap.wrap(text, width=wrap_chars)
    # Tighten wrap against actual pixel width
    refined = []
    words = text.split()
    cur = ""
    for word in words:
        trial = f"{cur} {word}".strip()
        if draw.textlength(trial, font=font) <= max_w or not cur:
            cur = trial
        else:
            refined.append(cur)
            cur = word
    if cur:
        refined.append(cur)
    lines = refined[:max_lines]
    if len(refined) > max_lines and lines:
        while len(lines[-1]) > 4 and draw.textlength(lines[-1] + "…", font=font) > max_w:
            lines[-1] = lines[-1][:-1]
        lines[-1] = lines[-1].rstrip(" .,-") + "…"

    curr_y = y
    for line in lines:
        draw.text((x, curr_y), line, fill=fill, font=font)
        bbox = draw.textbbox((x, curr_y), line, font=font)
        curr_y = bbox[3] + line_gap
    return curr_y


def resolve_src_image(web_path: str) -> Path:
    return SRC / web_path.lstrip("/")


def draw_sample_ribbon(draw, is_sample: bool):
    if not is_sample:
        return
    f_badge = load_font(FONT_SANS_BOLD, 18)
    label = "SAMPLE DATA · DEMO"
    tw = draw.textlength(label, font=f_badge)
    pad_x = 18
    bx1 = W - 64 - tw - pad_x * 2
    by1 = 56
    bx2 = W - 64
    by2 = by1 + 42
    draw.rounded_rectangle([bx1, by1, bx2, by2], radius=6, fill=OCHRE_SOFT, outline=OCHRE, width=2)
    draw.text((bx1 + pad_x, by1 + 9), label, fill=OCHRE, font=f_badge)


def render_pin_a(item, image_path: Path, domain: str, out_path: Path):
    """Design A: Warm Alabaster Editorial Magazine Cover (1000x1500)."""
    img = Image.new("RGB", (W, H), BG_CANVAS)
    d = ImageDraw.Draw(img)

    # Top pine rule bar
    d.rectangle([0, 0, W, 16], fill=PINE)

    f_brand = load_font(FONT_SANS_BOLD, 20)
    f_kicker = load_font(FONT_SANS_BOLD, 21)
    f_title = load_font(FONT_SERIF, 62)
    f_sub = load_font(FONT_SANS, 28)
    f_cta = load_font(FONT_SANS_BOLD, 24)
    f_foot = load_font(FONT_SANS, 21)

    # Brand mark strip
    d.text((64, 64), "BIGBIRD REVIEWS", fill=PINE, font=f_brand)
    draw_sample_ribbon(d, item["is_sample"])
    d.line([(64, 114), (W - 64, 114)], fill=RULE, width=2)

    # Framed hero photo/plate (872 x 654 — exact 4:3)
    src_im = Image.open(image_path).convert("RGB")
    fitted = ImageOps.fit(src_im, (872, 654), method=Image.Resampling.LANCZOS)
    d.rectangle([62, 148, 938, 806], outline=RULE, width=2)
    img.paste(fitted, (64, 150))

    # Category kicker + Headline + short description
    y = 852
    d.line([(64, y + 12), (96, y + 12)], fill=OCHRE, width=3)
    d.text((112, y), item["kicker"].upper(), fill=OCHRE, font=f_kicker)
    y += 48
    y = draw_wrapped(d, item["headline"], f_title, INK, 64, y, W - 128, line_gap=10, max_lines=3)
    y += 18
    y = draw_wrapped(d, item["summary"], f_sub, INK_SOFT, 64, y, W - 128, line_gap=10, max_lines=3)

    # Bottom CTA pill + domain footer
    pill_y = 1320
    cta_label = item["cta_text"]
    cta_w = d.textlength(cta_label, font=f_cta) + 64
    d.rounded_rectangle([64, pill_y, 64 + cta_w, pill_y + 68], radius=6, fill=PINE)
    d.text((96, pill_y + 18), cta_label, fill=(255, 255, 255), font=f_cta)

    d.line([(64, 1420), (W - 64, 1420)], fill=RULE, width=2)
    d.text((64, 1438), domain, fill=INK_SOFT, font=f_foot)
    note = "Honest trade-offs · No fake ratings"
    nw = d.textlength(note, font=f_foot)
    d.text((W - 64 - nw, 1438), note, fill=INK_SOFT, font=f_foot)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "JPEG", quality=86, optimize=True, progressive=True)


def render_pin_b(item, image_path: Path, domain: str, out_path: Path):
    """Design B: Deep Forest Pine Decision Checklist Card (1000x1500)."""
    img = Image.new("RGB", (W, H), BG_CANVAS)
    d = ImageDraw.Draw(img)

    # Dark Pine upper editorial block
    d.rectangle([0, 0, W, 520], fill=PINE)

    f_kicker = load_font(FONT_SANS_BOLD, 20)
    f_hook = load_font(FONT_SERIF, 58)
    f_brand = load_font(FONT_SANS_BOLD, 19)
    f_bullet_head = load_font(FONT_SANS_BOLD, 22)
    f_bullet = load_font(FONT_SANS, 25)
    f_foot = load_font(FONT_SANS, 20)

    d.text((68, 62), item["kicker"].upper(), fill=PINE_LIGHT, font=f_kicker)
    draw_sample_ribbon(d, item["is_sample"])
    draw_wrapped(d, item["hook"], f_hook, (255, 255, 255), 68, 126, W - 136, line_gap=12, max_lines=3)

    # Inset framed product image straddling the dark/light split
    src_im = Image.open(image_path).convert("RGB")
    fitted = ImageOps.fit(src_im, (864, 486), method=Image.Resampling.LANCZOS)
    d.rectangle([62, 394, 938, 892], fill=BG_SURFACE, outline=RULE, width=2)
    img.paste(fitted, (68, 400))

    # Three key takeaway checklist items
    y = 936
    d.text((68, y), "WHAT TO CHECK BEFORE YOU BUY", fill=OCHRE, font=f_bullet_head)
    d.line([(68, y + 38), (W - 68, y + 38)], fill=RULE, width=2)
    y += 62

    for bullet in item["bullets"][:3]:
        d.ellipse([68, y + 10, 82, y + 24], fill=PINE)
        y = draw_wrapped(d, bullet, f_bullet, INK, 106, y, W - 174, line_gap=8, max_lines=2)
        y += 26

    # Quiet footer & affiliate honesty line
    d.rectangle([0, H - 122, W, H], fill=BG_LINEN)
    d.line([(0, H - 122), (W, H - 122)], fill=RULE, width=2)
    d.text((68, H - 88), f"BIGBIRD REVIEWS  ·  {domain}", fill=PINE, font=f_brand)
    d.text((68, H - 52), "Independent guide. Affiliate links on site; check live price on Amazon.", fill=INK_SOFT, font=f_foot)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(out_path, "JPEG", quality=86, optimize=True, progressive=True)


def clean_headline(name: str) -> str:
    return name.replace(" (Sample)", "")


def build_pin_items(categories, products, guides):
    cat_map = {c["slug"]: c for c in categories}
    items = []

    for p in products:
        cat = cat_map.get(p["category"], {})
        is_sample = p.get("dataMode") == "sample"
        clean_title = clean_headline(p["name"])
        items.append({
            "slug": p["slug"],
            "is_sample": is_sample,
            "board": cat.get("pinterestBoard", cat.get("name", "Home & Kitchen")),
            "kicker": cat.get("shortName", p["category"]),
            "headline": p["name"] if is_sample else clean_title,
            "hook": p.get("pinterestHook") or f"Before You Buy: {clean_title}",
            "summary": p["bestFor"] + ".",
            "bullets": p.get("pros", [])[:3],
            "cta_text": "Read the full brief  →",
            "url_path": f"/reviews/{p['slug']}/",
            "image_web": p["image"]["fallback"],
            "pin_title_a": clean_title if not is_sample else f"{clean_title} (Template Preview)",
            "pin_title_b": p.get("pinterestHook") or f"Key Trade-Offs: {clean_title}",
            "description": (
                f"{p['shortDescription']} Best for: {p['bestFor']}. "
                "Read honest pros, cons, and specs on BigBird Reviews. "
                "Affiliate links on site; check live price on Amazon."
            ),
            "keywords": ", ".join(p.get("keywords", [cat.get("shortName", "")])),
        })

    for g in guides:
        cat = cat_map.get(g["category"], {})
        first_bullets = []
        for sec in g.get("sections", []):
            first_bullets.extend(sec.get("bullets", []))
        if len(first_bullets) < 3:
            first_bullets = [s["heading"] for s in g.get("sections", [])][:3]
        items.append({
            "slug": g["slug"],
            "is_sample": False,
            "board": cat.get("pinterestBoard", cat.get("name", "Buying Guides")),
            "kicker": f"{cat.get('shortName', g['category'])} Guide",
            "headline": g["title"],
            "hook": g["shortTitle"] + ": 3 Things to Check",
            "summary": g["description"],
            "bullets": first_bullets[:3],
            "cta_text": "Read the checklist  →",
            "url_path": f"/guides/{g['slug']}/",
            "image_web": g["image"]["fallback"],
            "pin_title_a": g["title"],
            "pin_title_b": f"{g['shortTitle']} — Practical Buyer Checklist",
            "description": (
                f"{g['description']} Save this practical buying checklist from BigBird Reviews "
                "and check details before ordering. Affiliate links on site; prices vary on Amazon."
            ),
            "keywords": f"{cat.get('shortName', '')}, buying guide, checklist, honest review",
        })
    return items


def write_bulk_csv(rows, out_path: Path):
    out_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
        "Title",
        "Media URL",
        "Pinterest board",
        "Thumbnail",
        "Description",
        "Link",
        "Publish date",
        "Keywords",
    ]
    with out_path.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--include-samples", action="store_true", help="Include sample items in preview CSV")
    args = parser.parse_args()

    site = json.loads((DATA / "site.json").read_text("utf-8"))
    categories = json.loads((DATA / "categories.json").read_text("utf-8"))
    products = json.loads((DATA / "products.json").read_text("utf-8"))
    guides = json.loads((DATA / "guides.json").read_text("utf-8"))

    site_url = site["siteUrl"].rstrip("/")
    domain_label = site_url.replace("https://", "").replace("http://", "")

    # Clear stale pins before regenerating
    PINS_DIR.mkdir(parents=True, exist_ok=True)
    for old in PINS_DIR.glob("*.jpg"):
        old.unlink()

    items = build_pin_items(categories, products, guides)
    live_rows = []
    preview_rows = []

    start_date = dt.date.today() + dt.timedelta(days=1)
    live_slot = 0
    preview_slot = 0
    hours = [14, 19]  # Safe 2 pins/day pace (US morning & afternoon rhythm)

    def make_slot_date(idx: int) -> str:
        d = start_date + dt.timedelta(days=idx // 2)
        h = hours[idx % 2]
        return f"{d.isoformat()}T{h:02d}:00:00"

    for item in items:
        img_src = resolve_src_image(item["image_web"])
        pin_a_name = f"{item['slug']}-pin-a.jpg"
        pin_b_name = f"{item['slug']}-pin-b.jpg"

        render_pin_a(item, img_src, domain_label, PINS_DIR / pin_a_name)
        render_pin_b(item, img_src, domain_label, PINS_DIR / pin_b_name)

        pair = [
            (item["pin_title_a"], pin_a_name),
            (item["pin_title_b"], pin_b_name),
        ]
        for title, filename in pair:
            row_base = {
                "Title": title[:100],
                "Media URL": f"{site_url}/assets/images/pins/{filename}",
                "Pinterest board": item["board"],
                "Thumbnail": "",
                "Description": item["description"][:500],
                "Link": f"{site_url}{item['url_path']}",
                "Keywords": item["keywords"],
            }
            preview_row = dict(row_base, **{"Publish date": make_slot_date(preview_slot)})
            preview_rows.append(preview_row)
            preview_slot += 1

            if not item["is_sample"]:
                live_row = dict(row_base, **{"Publish date": make_slot_date(live_slot)})
                live_rows.append(live_row)
                live_slot += 1

    write_bulk_csv(live_rows, EXPORTS_DIR / "pinterest-pins.csv")
    if args.include_samples or True:
        write_bulk_csv(preview_rows, EXPORTS_DIR / "pinterest-pins-preview.csv")

    print(
        f"Generated {len(items) * 2} vertical 1000x1500 Pinterest pins in src/assets/images/pins/."
    )
    print(
        f"CSV ready: exports/pinterest-pins.csv ({len(live_rows)} live non-sample pins) | "
        f"exports/pinterest-pins-preview.csv ({len(preview_rows)} total preview pins)."
    )


if __name__ == "__main__":
    main()
