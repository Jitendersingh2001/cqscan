/**
 * Application service container setup
 * Implements Dependency Inversion Principle
 * Single Responsibility: Configures all application dependencies
 */

import { container, DEPENDENCIES } from "../common/DIContainer";
import { LoggerFactory, LogLevel, ILogger } from "../common/Logger";
import { ConfigManager } from "../config/ConfigManager";
import { EnhancedFileScanner } from "../scanning/EnhancedFileScanner";
import { RuleOrchestrator } from "../engines/RuleOrchestrator";
import { EnhancedReporter } from "../reporting/EnhancedReporter";
import { ServiceFactoryProvider } from "../factories/ServiceFactory";

/**
 * Configures all application dependencies
 * Single Responsibility: Centralized dependency configuration
 */
export function configureServices(silent: boolean = false, logLevel: LogLevel = LogLevel.INFO): void {
  // Clear any existing registrations using proper typing
  const containerInstance = container as unknown as { clear?(): void };
  if (containerInstance.clear) {
    containerInstance.clear();
  }

  // Register logger as singleton
  container.registerSingleton(DEPENDENCIES.LOGGER, () => 
    LoggerFactory.createLogger(silent, logLevel)
  );

  // Register config manager as singleton
  container.registerSingleton(DEPENDENCIES.CONFIG_MANAGER, () => {
    const logger = container.resolve<ILogger>(DEPENDENCIES.LOGGER);
    return new ConfigManager(logger);
  });

  // Register file scanner 
  container.register(DEPENDENCIES.FILE_SCANNER, () => {
    const serviceFactory = ServiceFactoryProvider.getInstance();
    return serviceFactory.createFileScanner();
  });

  // Register rule orchestrator
  container.register(DEPENDENCIES.RULE_ORCHESTRATOR, () => {
    const logger = container.resolve<ILogger>(DEPENDENCIES.LOGGER);
    const serviceFactory = ServiceFactoryProvider.getInstance();
    return serviceFactory.createRuleOrchestrator(logger);
  });

  // Register reporter
  container.register(DEPENDENCIES.REPORTER, () => {
    const logger = container.resolve<ILogger>(DEPENDENCIES.LOGGER);
    const serviceFactory = ServiceFactoryProvider.getInstance();
    return serviceFactory.createReporter(logger);
  });
}

/**
 * Service locator pattern for easy access to configured services
 * Dependency Inversion: Provides access to abstractions
 */
export class ServiceLocator {
  static getLogger(): ILogger {
    return container.resolve<ILogger>(DEPENDENCIES.LOGGER);
  }

  static getConfigManager(): ConfigManager {
    return container.resolve<ConfigManager>(DEPENDENCIES.CONFIG_MANAGER);
  }

  static getFileScanner(): EnhancedFileScanner {
    return container.resolve<EnhancedFileScanner>(DEPENDENCIES.FILE_SCANNER);
  }

  static getRuleOrchestrator(): RuleOrchestrator {
    return container.resolve<RuleOrchestrator>(DEPENDENCIES.RULE_ORCHESTRATOR);
  }

  static getReporter(): EnhancedReporter {
    return container.resolve<EnhancedReporter>(DEPENDENCIES.REPORTER);
  }
}
