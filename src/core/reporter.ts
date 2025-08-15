interface ReportResult {
  severity: string;
  file: string;
  line: number;
  message: string;
}

export function formatReport(results: ReportResult[]): void {
  if (!results.length) {
    // eslint-disable-next-line no-console
    console.log("✅ No issues found!");
    return;
  }
  for (const r of results) {
    // eslint-disable-next-line no-console
    console.log(`[${r.severity.toUpperCase()}] ${r.file}:${r.line} - ${r.message}`);
  }
}