import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = import.meta.dirname;
const PUBLIC_DIR = path.join(ROOT, "public");
const REMOTE = "https://github.com/burhan123450/bigbird.git";
const BRANCH = "hostinger-deploy";

function git(args, cwd) {
  return execFileSync("git", args, { cwd, stdio: "inherit" });
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bigbirdcuration-deploy-"));
try {
  git(["init", "-b", BRANCH], tmpDir);
  git(["config", "user.name", "bigbirdcuration"], tmpDir);
  git(["config", "user.email", "hello@bigbirdcuration.com"], tmpDir);
  git(["config", "http.postBuffer", "524288000"], tmpDir);
  git(["config", "http.version", "HTTP/1.1"], tmpDir);
  git(["remote", "add", "origin", REMOTE], tmpDir);

  /* Fetch existing branch blobs so Git only uploads the delta instead of re-sending unchanged JPEGs */
  try {
    git(["fetch", "--depth=1", "origin", BRANCH], tmpDir);
    git(["reset", "--soft", "FETCH_HEAD"], tmpDir);
  } catch {
    console.log("Proceeding with fresh branch commit...");
  }

  fs.cpSync(PUBLIC_DIR, tmpDir, { recursive: true });
  git(["add", "-A"], tmpDir);
  git(
    ["commit", "--allow-empty", "-m", "Deploy BigBird Curation v4 (24-Product Merged Catalog, Lead Capture, @BigBirdReviews, /blog/ Redirect & SEO)"],
    tmpDir
  );
  git(["push", "origin", `${BRANCH}:${BRANCH}`], tmpDir);
  console.log("Successfully pushed bigbirdcuration/public to origin/hostinger-deploy!");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
