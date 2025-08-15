import { getStagedFiles } from "../core/fileScanner";
import { runRules } from "../core/ruleEngine";
import { formatReport } from "../core/reporter";

export async function runScan({ staged = false }: { staged?: boolean }) {
  const files = staged ? getStagedFiles() : [];
  const results = await runRules(files);
  formatReport(results);
  const hasErrors = results.some(r => r.severity === "error");
  process.exit(hasErrors ? 1 : 0);
}