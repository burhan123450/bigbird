#!/usr/bin/env node
/**
 * BigBird Reviews — One-Command GitHub Push Helper (main + hostinger-deploy)
 * Run when ready: node scripts/push-deploy.mjs
 * Never runs automatically without user request.
 */

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DIST = path.join(ROOT, "dist");

function run(cmd, args, cwd = ROOT) {
  const res = spawnSync(cmd, args, { cwd, stdio: "inherit" });
  if (res.status !== 0) process.exit(res.status || 1);
}

if (!fs.existsSync(DIST)) {
  console.error("dist/ not found. Run npm run check first.");
  process.exit(1);
}

// 1. Push source branch (main)
console.log("Pushing main branch to origin...");
run("git", ["push", "origin", "main"]);

// 2. Stage clean dist/ into temp repo and push hostinger-deploy
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "bigbird-deploy-"));
try {
  fs.cpSync(DIST, tmp, { recursive: true });
  const remoteUrl = spawnSync("git", ["remote", "get-url", "origin"], {
    cwd: ROOT,
    encoding: "utf8"
  }).stdout.trim();

  run("git", ["init", "-b", "hostinger-deploy"], tmp);
  run("git", ["add", "-f", "."], tmp);
  run("git", ["commit", "-m", `Deploy verified dist/ (${new Date().toISOString().slice(0, 10)})`], tmp);
  console.log("Pushing hostinger-deploy branch to origin...");
  run("git", ["push", "--force", remoteUrl, "hostinger-deploy:hostinger-deploy"], tmp);
  console.log("Done! Both main and hostinger-deploy pushed cleanly.");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
