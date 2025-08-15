import { ESLint } from "eslint";
import fs from "fs";
import path from "path";
import { IRuleEngine, RuleResult } from "./RuleOrchestrator";
import { CQScanConfig } from "../config/ConfigManager";

/**
 * ESLint rule engine implementation
 * Single Responsibility: Handles ESLint rule execution
 */
export class ESLintEngine implements IRuleEngine {
  private eslint: ESLint | null = null;

  getName(): string {
    return "ESLint";
  }

  isEnabled(config: CQScanConfig): boolean {
    return config?.rules?.eslint?.enabled !== false;
  }

  canHandle(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"].includes(ext);
  }

  async execute(files: string[], config?: CQScanConfig): Promise<RuleResult[]> {
    if (!this.eslint) {
      this.eslint = new ESLint({
        fix: false,
        ...config?.rules?.eslint?.options
      });
    }

    const results: RuleResult[] = [];

    for (const filePath of files) {
      try {
        if (!fs.existsSync(filePath)) continue;
        
        const code = fs.readFileSync(filePath, "utf8");
        const lintResults = await this.eslint.lintText(code, { filePath });
        
        for (const result of lintResults) {
          for (const message of result.messages) {
            results.push({
              file: filePath,
              line: message.line,
              column: message.column,
              message: message.message,
              severity: this.mapSeverity(message.severity),
              rule: message.ruleId || "unknown",
              engine: this.getName()
            });
          }
        }
      } catch (error) {
        results.push({
          file: filePath,
          line: 1,
          message: `ESLint error: ${error instanceof Error ? error.message : String(error)}`,
          severity: "error",
          rule: "eslint-error",
          engine: this.getName()
        });
      }
    }

    return results;
  }

  private mapSeverity(eslintSeverity: number): "error" | "warning" | "info" {
    switch (eslintSeverity) {
      case 2: return "error";
      case 1: return "warning";
      default: return "info";
    }
  }
}
