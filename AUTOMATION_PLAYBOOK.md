# BigBird Reviews — Pinterest + GitHub + Hostinger Automation Playbook

This project is streamlined around the two strongest evergreen niches for a **Pinterest → Static Editorial Website → Amazon Associates (US)** funnel:

1. **Home & Kitchen** (`home-kitchen`) — coffee bar essentials, pantry/cabinet organization, durable daily tools.
2. **Everyday & Travel** (`everyday-travel`) — commuter backpacks, packing cubes, carry-on organizers, low-return-rate gear.

Paused categories (`Fashion & Apparel` and `Electronics & Tech`) are safely saved in `src/data/categories-backlog.json` so you can reactivate them anytime.

---

## How Maximum Automation Works (Step-by-Step)

### Step 1: Add Products (Your 2-Minute Input)
Send the AI (or edit `src/data/products.json` directly with):
- Exact product name & brand
- Official manufacturer specs (materials, dimensions, warranty, care)
- Your official **Amazon Associates affiliate URL** (from SiteStripe / Associates Central)
- Your **authorized product image** (never scrape Amazon images!)
- Honest `dataMode`: `"research-based"` (from verified specs) or `"hands-on"` (only if you physically tested it)
- Set `"indexable": true`

### Step 2: Generate Site + Vertical Pinterest Pins (1 Command)
```bash
npm run pins && npm run check
```
This automatically:
1. Generates **2 distinct `1000×1500` (2:3) Pinterest Pin images** for every product and buying guide inside `src/assets/images/pins/`:
   - `*-pin-a.jpg` — Warm Alabaster Editorial Cover
   - `*-pin-b.jpg` — Deep Forest Pine Decision Checklist
2. Builds `exports/pinterest-pins.csv` (formatted for **Pinterest Business → Bulk Create Pins**, spaced safely at **2 pins/day**, excluding sample items automatically so demo pins are never uploaded by mistake) plus `exports/pinterest-pins-preview.csv` (includes sample entries so you can inspect the format now).
3. Upgrades `dist/feed.xml` (RSS 2.0) with `<media:content width="1000" height="1500">` pointing straight to each indexable item's vertical Pinterest Pin!
4. Validates JSON, broken links, canonicals, schema, and mobile rules.

### Step 3: Auto-Build & Auto-Deploy via GitHub → Hostinger
Once your GitHub repository is pushed:
1. Every push to `main` automatically runs `.github/workflows/build-and-deploy.yml` (validates, builds `dist/`, runs QA checks, and stores `dist/` as a downloadable artifact).
2. **Optional zero-click Hostinger deploy:**
   - In **GitHub → Settings → Secrets and variables → Actions → Variables**, create `ENABLE_DEPLOY_BRANCH` = `true`.
   - In **Hostinger hPanel → Advanced → Git**, set the branch to `hostinger-deploy` pointing to `public_html`.
   - From that point on, pushing `main` only updates your live Hostinger site *after* every automated QA check passes!
   - *(Always keep `backups/` zip snapshots before big changes.)*

### Step 4: Auto-Post to Pinterest (Two Free Official Methods)
- **Option A — RSS Auto-Publish (Hands-Free):** Once your real domain is live and `products.json` has real `indexable: true` items, connect **Pinterest Business → Settings → Bulk create Pins → Auto-publish from RSS feed** to `https://yourdomain.com/feed.xml`. Pinterest automatically reads each new vertical Pin (`-pin-a.jpg`), title, description, and article link!
- **Option B — Bulk CSV Upload (Best for Extra Variety):** Upload `exports/pinterest-pins.csv` in **Pinterest Business → Bulk create Pins** to schedule **both** Pin designs (`-pin-a.jpg` & `-pin-b.jpg`) spaced safely at 2 pins/day.

---

## Compliance & Account-Safety Checklist (Never Skip)
- Always use real domain & email in `src/data/site.json` before connecting Pinterest RSS or Amazon Associates.
- Never scrape Amazon images or paste static dollar prices into Pins or HTML pages.
- Never publish sample data entries (`SAMPLE DATA`) to live Pinterest boards.
- Keep Pin cadence calm and consistent (**2–5 unique pins/day**), never dumping dozens in one burst.
- Remember Amazon Associates requires **3 qualifying sales within 180 days** after application to keep your account active — populate 15–20 real, honest products and start steady Pinterest distribution before/right as you apply.
