import { execSync } from "child_process";

export function getStagedFiles(): { path: string }[] {
  const out = execSync("git diff --cached --name-only --diff-filter=ACM").toString().trim();
  if (!out) return [];
  return out.split("\n").filter(Boolean).map(p => ({ path: p }));
}