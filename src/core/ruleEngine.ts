import fs from "fs";
import { ESLint } from "eslint";
import { runChecks as solidChecks } from "../rules/solid";

interface Result {
  file: string;
  line: number;
  message: string;
  severity: string;
}

export async function runRules(files: { path: string }[]): Promise<Result[]> {
  const results: Result[] = [];
  const cli = new ESLint({ fix: false });

  for (const f of files) {
    if (!f.path.endsWith(".js") && !f.path.endsWith(".ts")) continue;
    const code = fs.readFileSync(f.path, "utf8");

    const lintRes = await cli.lintText(code, { filePath: f.path });
    const messages = lintRes[0].messages || [];
    for (const m of messages) {
      results.push({
        file: f.path,
        line: m.line,
        message: m.message,
        severity: m.severity === 2 ? "error" : "warning"
      });
    }

    const solidIssues = solidChecks(code, f.path);
    results.push(...solidIssues);
  }

  return results;
}