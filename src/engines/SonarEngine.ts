import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { IRuleEngine, RuleResult } from "./RuleOrchestrator";
import { CQScanConfig } from "../config/ConfigManager";

/**
 * SonarJS rule engine implementation
 * Single Responsibility: Handles SonarJS rule execution
 * Note: This is a simplified implementation. In production, you might want to use
 * the official SonarJS API or integrate with SonarQube/SonarCloud
 */
export class SonarEngine implements IRuleEngine {
  private sonarAvailable: boolean | null = null;

  getName(): string {
    return "Sonar";
  }

  isEnabled(config: CQScanConfig): boolean {
    return config?.rules?.sonar?.enabled === true;
  }

  canHandle(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return [".js", ".jsx", ".ts", ".tsx"].includes(ext);
  }

  async execute(files: string[]): Promise<RuleResult[]> {
    if (!this.isSonarAvailable()) {
      return [{
        file: files[0] || "unknown",
        line: 1,
        message: "SonarJS not available. Install with: npm install -D sonarjs",
        severity: "warning",
        rule: "sonar-unavailable",
        engine: this.getName()
      }];
    }

    const results: RuleResult[] = [];

    // For now, implement basic Sonar-like rules
    // In production, you would integrate with actual SonarJS
    for (const filePath of files) {
      try {
        if (!fs.existsSync(filePath)) continue;
        
        const code = fs.readFileSync(filePath, "utf8");
        const sonarResults = this.runBasicSonarRules(code, filePath);
        results.push(...sonarResults);
      } catch (error) {
        results.push({
          file: filePath,
          line: 1,
          message: `Sonar analysis error: ${error instanceof Error ? error.message : String(error)}`,
          severity: "error",
          rule: "sonar-error",
          engine: this.getName()
        });
      }
    }

    return results;
  }

  private isSonarAvailable(): boolean {
    if (this.sonarAvailable !== null) {
      return this.sonarAvailable;
    }

    try {
      // Check if sonarjs is available
      execSync("npm list sonarjs", { stdio: "ignore" });
      this.sonarAvailable = true;
    } catch {
      this.sonarAvailable = false;
    }

    return this.sonarAvailable;
  }

  private runBasicSonarRules(code: string, filePath: string): RuleResult[] {
    const results: RuleResult[] = [];
    const lines = code.split("\n");

    // Basic Sonar-like rules implementation
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const lineNumber = i + 1;

      // Cognitive complexity - nested if statements
      const nestedIfCount = (line.match(/\s+if\s*\(/g) || []).length;
      if (nestedIfCount > 0 && line.trim().startsWith("if")) {
        const indentLevel = line.length - line.trimStart().length;
        if (indentLevel > 12) { // More than 3 levels of nesting
          results.push({
            file: filePath,
            line: lineNumber,
            column: 1,
            message: "Cognitive complexity: deeply nested if statement",
            severity: "warning",
            rule: "cognitive-complexity",
            engine: this.getName()
          });
        }
      }

      // Magic numbers
      const magicNumberRegex = /\b(?!0|1|2|100|1000)\d{3,}\b/g;
      if (magicNumberRegex.test(line) && !line.includes("//") && !line.includes("*")) {
        results.push({
          file: filePath,
          line: lineNumber,
          column: 1,
          message: "Magic number detected. Consider using a named constant",
          severity: "info",
          rule: "magic-numbers",
          engine: this.getName()
        });
      }

      // TODO comments
      if (line.toLowerCase().includes("todo") && line.includes("//")) {
        results.push({
          file: filePath,
          line: lineNumber,
          column: 1,
          message: "TODO comment found",
          severity: "info",
          rule: "todo-comments",
          engine: this.getName()
        });
      }

      // Duplicated string literals
      const stringLiteralRegex = /["'`]([^"'`]{10,})["'`]/g;
      const matches = line.match(stringLiteralRegex);
      if (matches && matches.length > 1) {
        results.push({
          file: filePath,
          line: lineNumber,
          column: 1,
          message: "Duplicated string literal detected",
          severity: "info",
          rule: "duplicated-strings",
          engine: this.getName()
        });
      }
    }

    // File-level rules
    if (lines.length > 1000) {
      results.push({
        file: filePath,
        line: 1,
        message: `File is too long (${lines.length} lines). Consider splitting into smaller files`,
        severity: "warning",
        rule: "file-length",
        engine: this.getName()
      });
    }

    return results;
  }
}
