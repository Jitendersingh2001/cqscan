export function formatReport(results: any[]) {
  if (!results.length) {
    console.log("✅ No issues found!");
    return;
  }
  for (const r of results) {
    console.log(`[${r.severity.toUpperCase()}] ${r.file}:${r.line} - ${r.message}`);
  }
}