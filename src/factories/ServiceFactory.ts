/**
 * Factory for creating application services
 * Implements Factory Pattern to reduce direct instantiations
 * Single Responsibility: Creates configured service instances
 */

import { ILogger } from "../common/Logger";
import { ConfigManager } from "../config/ConfigManager";
import { EnhancedFileScanner } from "../scanning/EnhancedFileScanner";
import { RuleOrchestrator } from "../engines/RuleOrchestrator";
import { EnhancedReporter } from "../reporting/EnhancedReporter";
import { RuleEngineFactoryProvider } from "./RuleEngineFactory";
import { FormatterFactoryProvider } from "./FormatterFactory";

/**
 * Service factory interface
 * Open/Closed: New services can be added without modifying existing code
 */
export interface IServiceFactory {
  createFileScanner(): EnhancedFileScanner;
  createRuleOrchestrator(logger: ILogger): RuleOrchestrator;
  createReporter(logger: ILogger): EnhancedReporter;
}

/**
 * Concrete service factory implementation
 * Single Responsibility: Creates application services with proper dependencies
 */
export class ServiceFactory implements IServiceFactory {
  createFileScanner(): EnhancedFileScanner {
    const config = ConfigManager.loadConfig();
    return new EnhancedFileScanner(config);
  }

  createRuleOrchestrator(logger: ILogger): RuleOrchestrator {
    const config = ConfigManager.loadConfig();
    const engineFactory = RuleEngineFactoryProvider.create(logger);
    const engines = engineFactory.createAllEnabledEngines(config);
    return new RuleOrchestrator(engines, logger);
  }

  createReporter(logger: ILogger): EnhancedReporter {
    const formatterFactory = FormatterFactoryProvider.create();
    const formatters = formatterFactory.createAllFormatters();
    return new EnhancedReporter(logger, formatters);
  }
}

/**
 * Service factory provider
 * Single Responsibility: Provides access to service factory
 */
export class ServiceFactoryProvider {
  private static instance: IServiceFactory | null = null;

  static getInstance(): IServiceFactory {
    if (!this.instance) {
      this.instance = new ServiceFactory();
    }
    return this.instance;
  }

  static setInstance(factory: IServiceFactory): void {
    this.instance = factory;
  }
}
