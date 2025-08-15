/**
 * Dependency Injection Container
 * Implements Dependency Inversion Principle and helps with Single Responsibility
 * Manages object creation and dependency resolution
 */

import { ILogger } from "./Logger";

export interface IDependency {
  readonly name: string;
}

export interface IContainer {
  register<T>(name: string, factory: () => T): void;
  resolve<T>(name: string): T;
  registerSingleton<T>(name: string, factory: () => T): void;
}

/**
 * Simple DI Container implementation
 * Single Responsibility: Manages dependency creation and resolution
 * Open/Closed: Can be extended with new dependency types without modification
 */
export class DIContainer implements IContainer {
  private readonly factories = new Map<string, () => unknown>();
  private readonly singletons = new Map<string, unknown>();
  private readonly singletonFactories = new Map<string, () => unknown>();

  register<T>(name: string, factory: () => T): void {
    this.factories.set(name, factory);
  }

  registerSingleton<T>(name: string, factory: () => T): void {
    this.singletonFactories.set(name, factory);
  }

  resolve<T>(name: string): T {
    // Check if it's a singleton
    if (this.singletonFactories.has(name)) {
      if (!this.singletons.has(name)) {
        const factory = this.singletonFactories.get(name)!;
        this.singletons.set(name, factory());
      }
      return this.singletons.get(name) as T;
    }

    // Check regular factories
    const factory = this.factories.get(name);
    if (!factory) {
      throw new Error(`Dependency '${name}' not registered`);
    }

    return factory() as T;
  }
}

/**
 * Dependency names as constants to avoid magic strings
 * Single Responsibility: Centralized dependency naming
 */
export const DEPENDENCIES = {
  LOGGER: "logger",
  CONFIG_MANAGER: "configManager",
  FILE_SCANNER: "fileScanner",
  RULE_ORCHESTRATOR: "ruleOrchestrator",
  REPORTER: "reporter",
  HOOK_INSTALLER: "hookInstaller",
  ESLINT_ENGINE: "eslintEngine",
  SOLID_ENGINE: "solidEngine",
  SONAR_ENGINE: "sonarEngine"
} as const;

/**
 * Global container instance
 * Provides application-wide dependency resolution
 */
export const container = new DIContainer();

/**
 * Base class for services that need dependency injection
 * Single Responsibility: Provides common DI functionality
 */
export abstract class Injectable {
  protected readonly logger: ILogger;

  constructor(logger?: ILogger) {
    this.logger = logger || container.resolve<ILogger>(DEPENDENCIES.LOGGER);
  }
}
