#!/usr/bin/env node
/**
 * BigBird Reviews — Production Backup Archive Creator
 * Packages contents of dist/ into backups/bigbird-reviews-prod-YYYY-MM-DD.zip
 * Uses Python zipfile for cross-platform reliability (no extra npm packages).
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");
const BACKUPS = path.join(ROOT, "backups");

if (!fs.existsSync(DIST)) {
  console.error("dist/ does not exist. Run node scripts/build.mjs first.");
  process.exit(1);
}

fs.mkdirSync(BACKUPS, { recursive: true });
const dateStamp = new Date().toISOString().slice(0, 10);
const zipPath = path.join(BACKUPS, `bigbird-reviews-prod-${dateStamp}.zip`);

const pyScript = `
import os, zipfile, sys
dist_dir, out_zip = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(out_zip, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, _, files in os.walk(dist_dir):
        for name in sorted(files):
            full = os.path.join(root, name)
            arc = os.path.relpath(full, dist_dir).replace('\\\\', '/')
            zf.write(full, arc)
print(f"Created {out_zip} ({os.path.getsize(out_zip):,} bytes)")
`;

const result = spawnSync("python", ["-c", pyScript, DIST, zipPath], {
  stdio: "inherit"
});
if (result.status !== 0) {
  process.exit(result.status || 1);
}
