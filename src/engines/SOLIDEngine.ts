import fs from "fs";
import path from "path";
import { IRuleEngine, RuleResult } from "./RuleOrchestrator";
import { CQScanConfig } from "../config/ConfigManager";
import { runChecks as runSolidChecks } from "../rules/solid";

/**
 * SOLID principles rule engine implementation
 * Single Responsibility: Handles SOLID principle violations
 */
export class SOLIDEngine implements IRuleEngine {
  getName(): string {
    return "SOLID";
  }

  isEnabled(config: CQScanConfig): boolean {
    return config?.rules?.solid?.enabled !== false;
  }

  canHandle(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase();
    return [".js", ".jsx", ".ts", ".tsx"].includes(ext);
  }

  async execute(files: string[]): Promise<RuleResult[]> {
    const results: RuleResult[] = [];

    for (const filePath of files) {
      try {
        if (!fs.existsSync(filePath)) continue;
        
        const code = fs.readFileSync(filePath, "utf8");
        const solidResults = runSolidChecks(code, filePath);
        
        // Convert existing SOLID results to new format
        for (const result of solidResults) {
          results.push({
            file: result.file,
            line: result.line,
            column: 1, // SOLID rules don't provide column info
            message: result.message,
            severity: result.severity as "error" | "warning" | "info",
            rule: this.extractRuleName(result.message),
            engine: this.getName()
          });
        }
      } catch (error) {
        results.push({
          file: filePath,
          line: 1,
          message: `SOLID analysis error: ${error instanceof Error ? error.message : String(error)}`,
          severity: "error",
          rule: "solid-error",
          engine: this.getName()
        });
      }
    }

    return results;
  }

  private extractRuleName(message: string): string {
    // Extract rule name from message patterns
    if (message.includes("Single Responsibility")) return "SRP";
    if (message.includes("Open/Closed")) return "OCP";
    if (message.includes("Liskov Substitution")) return "LSP";
    if (message.includes("Interface Segregation")) return "ISP";
    if (message.includes("Dependency Inversion")) return "DIP";
    return "solid-violation";
  }
}
