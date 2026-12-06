/**
 * Fails when policy Markdown still contains `[รอยืนยัน:` placeholders
 * or a reviewer note (ผู้ตรวจร่าง / หมายเหตุถึงนักพัฒนา).
 *
 * Not wired into `npm run build` or CI yet, because the drafts are
 * intentionally unpublished. Before launch:
 * 1. Replace every placeholder and re-run `npm run check:policies` (it must exit 0).
 * 2. Prefix the production build with this script, in package.json:
 *      "build": "npm run check:policies && next build"
 *    and add the same step to `.github/workflows/ci.yml` before `npm run build`.
 * 3. Remove `robots: { index: false, follow: false }` from `policyHead`
 *    in `lib/policies.ts` (and the matching export in `app/(policies)/layout.tsx`).
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { findPolicyIssues } from "./policy-scan.mjs";

const dir = path.join(process.cwd(), "content", "policies");
const files = readdirSync(dir).filter((name) => name.endsWith(".md"));
const issues = files.flatMap((name) => findPolicyIssues(name, readFileSync(path.join(dir, name), "utf8")));

if (issues.length === 0) {
  console.log(`check:policies passed (${files.length} files, no [รอยืนยัน: placeholders).`);
  process.exit(0);
}

const placeholders = issues.filter((issue) => issue.kind === "placeholder");
const notes = issues.filter((issue) => issue.kind === "reviewer");
console.error(`check:policies failed: ${placeholders.length} placeholder(s), ${notes.length} reviewer note(s).`);
for (const issue of issues) {
  console.error(`${issue.file}:${issue.line}: ${issue.text}`);
}
console.error("\nDrafts are expected to fail until the owner and counsel fill every [รอยืนยัน: blank.");
console.error("This script is not part of the production build. See the comment at the top of this file.");
process.exit(1);
