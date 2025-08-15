/**
 * Strategy Pattern implementation for different rule engines
 * Single Responsibility: Each strategy handles one type of rule checking
 * Open/Closed: New rule engines can be added without modifying existing code
 */

import { CQScanConfig } from "../config/ConfigManager";
import { ILogger } from "../common/Logger";
import { Injectable } from "../common/DIContainer";

export interface RuleResult {
  file: string;
  line: number;
  column?: number;
  message: string;
  severity: "error" | "warning" | "info";
  rule: string;
  engine: string;
}

export interface IRuleEngine {
  getName(): string;
  isEnabled(config: CQScanConfig): boolean;
  canHandle(filePath: string): boolean;
  execute(files: string[], config?: CQScanConfig): Promise<RuleResult[]>;
}

/**
 * Orchestrates multiple rule engines
 * Single Responsibility: Coordinates rule execution
 * Dependency Inversion: Depends on IRuleEngine abstraction
 */
export class RuleOrchestrator extends Injectable {
  private engines: IRuleEngine[] = [];

  constructor(engines: IRuleEngine[], logger?: ILogger) {
    super(logger);
    this.engines = engines;
  }

  addEngine(engine: IRuleEngine): void {
    this.engines.push(engine);
  }

  async executeAll(files: string[], config: CQScanConfig): Promise<RuleResult[]> {
    const results: RuleResult[] = [];
    
    // Execute all enabled engines in parallel for better performance
    const promises = this.engines
      .filter(engine => engine.isEnabled(config))
      .map(async engine => {
        try {
          const relevantFiles = files.filter(file => engine.canHandle(file));
          if (relevantFiles.length === 0) return [];
          
          return await engine.execute(relevantFiles, config);
        } catch (error) {
                    this.logger.warn(`${engine.getName()} engine failed: ${error}`);
          return [];
        }
      });

    const engineResults = await Promise.all(promises);
    
    // Flatten results
    for (const engineResult of engineResults) {
      results.push(...engineResult);
    }

    return results;
  }

  getEnabledEngines(config: CQScanConfig): string[] {
    return this.engines
      .filter(engine => engine.isEnabled(config))
      .map(engine => engine.getName());
  }
}
