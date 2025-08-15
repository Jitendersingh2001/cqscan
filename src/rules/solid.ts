export function runChecks(code: string, filePath: string) {
  const issues: any[] = [];
  if (code.includes("new") && code.includes("class") && !code.includes("interface")) {
    issues.push({
      file: filePath,
      line: 1,
      message: "Consider using dependency injection instead of direct instantiation.",
      severity: "warning"
    });
  }
  return issues;
}