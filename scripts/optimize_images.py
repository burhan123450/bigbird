import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "public", "images")

jpg_bytes = 0
webp_bytes = 0
converted = 0

for dirpath, _, filenames in os.walk(IMG_DIR):
    for fn in sorted(filenames):
        if fn.lower().endswith((".jpg", ".jpeg")):
            src = os.path.join(dirpath, fn)
            base, _ = os.path.splitext(src)
            dst = base + ".webp"
            with Image.open(src) as im:
                im.convert("RGB").save(dst, "WEBP", quality=82, method=6)
            jb = os.path.getsize(src)
            wb = os.path.getsize(dst)
            jpg_bytes += jb
            webp_bytes += wb
            converted += 1

saving_pct = (1.0 - (webp_bytes / jpg_bytes)) * 100 if jpg_bytes else 0
print(
    f"Generated {converted} WebP images: "
    f"JPEG total {jpg_bytes/1024:.1f} KB -> WebP total {webp_bytes/1024:.1f} KB "
    f"({saving_pct:.1f}% payload reduction)"
)
