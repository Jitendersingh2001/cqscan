/**
 * Factory for creating rule engines
 * Implements Factory Pattern and helps with Dependency Inversion
 * Single Responsibility: Creates and configures rule engines
 */

import { IRuleEngine } from "../engines/RuleOrchestrator";
import { ESLintEngine } from "../engines/ESLintEngine";
import { SOLIDEngine } from "../engines/SOLIDEngine";
import { SonarEngine } from "../engines/SonarEngine";
import { ILogger } from "../common/Logger";
import { CQScanConfig } from "../config/ConfigManager";

export interface IRuleEngineFactory {
  createEngine(type: RuleEngineType): IRuleEngine;
  createAllEnabledEngines(config: CQScanConfig): IRuleEngine[];
}

export enum RuleEngineType {
  ESLINT = "eslint",
  SOLID = "solid", 
  SONAR = "sonar"
}

/**
 * Concrete factory implementation
 * Single Responsibility: Creates rule engine instances with proper dependencies
 * Open/Closed: New engine types can be added without modifying existing code
 */
export class RuleEngineFactory implements IRuleEngineFactory {
  private readonly logger: ILogger;

  constructor(logger: ILogger) {
    this.logger = logger;
  }

  createEngine(type: RuleEngineType): IRuleEngine {
    switch (type) {
      case RuleEngineType.ESLINT:
        return new ESLintEngine();
      case RuleEngineType.SOLID:
        return new SOLIDEngine();
      case RuleEngineType.SONAR:
        return new SonarEngine();
      default:
        throw new Error(`Unknown rule engine type: ${type}`);
    }
  }

  createAllEnabledEngines(config: CQScanConfig): IRuleEngine[] {
    const engines: IRuleEngine[] = [];

    for (const type of Object.values(RuleEngineType)) {
      try {
        const engine = this.createEngine(type);
        if (engine.isEnabled(config)) {
          engines.push(engine);
          this.logger.debug(`Created engine: ${engine.getName()}`);
        }
      } catch (error) {
        this.logger.warn(`Failed to create engine ${type}: ${error}`);
      }
    }

    if (engines.length === 0) {
      this.logger.warn("No rule engines enabled");
    }

    return engines;
  }
}

/**
 * Static factory method for convenient access
 * Dependency Inversion: Depends on abstraction (ILogger) not concrete implementation
 */
export class RuleEngineFactoryProvider {
  static create(logger: ILogger): IRuleEngineFactory {
    return new RuleEngineFactory(logger);
  }
}
