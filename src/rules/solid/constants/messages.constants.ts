/**
 * Error messages and log messages used throughout the SOLID rules system
 * Centralized to ensure consistency and easy maintenance
 */

// Single Responsibility Principle Messages
export const SRP_MESSAGES = {
  TOO_MANY_METHODS: (className: string, count: number, max: number) =>
    `Class '${className}' has ${count} methods, exceeding the limit of ${max}. Consider splitting responsibilities (SRP).`,
  METHOD_TOO_LONG: (methodName: string, lines: number, max: number) =>
    `Method '${methodName}' has ${lines} lines, exceeding the limit of ${max}. Consider breaking it down (SRP).`,
  MULTIPLE_CONCERNS: (className: string, concerns: string[]) =>
    `Class '${className}' appears to handle multiple concerns: ${concerns.join(', ')}. Consider separation of responsibilities (SRP).`,
  ERROR: (error: string) => `SRP checker encountered an error: ${error}`
};

// Open/Closed Principle Messages
export const OCP_MESSAGES = {
  SWITCH_STATEMENT: (className: string) =>
    `Class '${className}' contains switch/case statements that may require modification for new types. Consider using polymorphism (OCP).`,
  IF_ELSE_CHAIN: (className: string) =>
    `Class '${className}' contains long if-else chains that may require modification for new conditions. Consider strategy pattern (OCP).`,
  MISSING_EXTENSION_POINTS: (className: string) =>
    `Class '${className}' may be difficult to extend. Consider adding interfaces or abstract methods (OCP).`,
  ERROR: (error: string) => `OCP checker encountered an error: ${error}`
};

// Liskov Substitution Principle Messages
export const LSP_MESSAGES = {
  INHERITANCE_VIOLATION: (subclass: string, baseclass: string) =>
    `Class '${subclass}' may violate LSP when substituting '${baseclass}'. Ensure behavioral compatibility.`,
  INSTANCEOF_USAGE: (className: string) =>
    `Class '${className}' uses instanceof checks, which may indicate LSP violations. Consider polymorphism instead.`,
  TYPE_CHECKING: (className: string) =>
    `Class '${className}' performs explicit type checking, which may violate LSP. Consider using polymorphic behavior.`,
  ERROR: (error: string) => `LSP checker encountered an error: ${error}`
};

// Interface Segregation Principle Messages
export const ISP_MESSAGES = {
  LARGE_INTERFACE: (interfaceName: string, methodCount: number, max: number) =>
    `Interface '${interfaceName}' has ${methodCount} methods, exceeding the limit of ${max}. Consider splitting into smaller, focused interfaces (ISP).`,
  UNIMPLEMENTED_METHODS: (className: string, interfaceName: string) =>
    `Class '${className}' may have unimplemented methods from interface '${interfaceName}'. This suggests the interface is too broad (ISP).`,
  MIXED_CONCERNS: (interfaceName: string, concerns: string[]) =>
    `Interface '${interfaceName}' appears to mix concerns: ${concerns.join(', ')}. Consider segregating into focused interfaces (ISP).`,
  ERROR: (error: string) => `ISP checker encountered an error: ${error}`
};

// Dependency Inversion Principle Messages
export const DIP_MESSAGES = {
  DIRECT_INSTANTIATION: (className: string, count: number, classes: string[]) =>
    `Class '${className}' directly instantiates ${count} concrete classes: ${classes.join(', ')}. Consider using dependency injection or factory pattern (DIP).`,
  MISSING_DEPENDENCY_INJECTION: () =>
    `Constructor creates dependencies directly but doesn't accept injected dependencies. Consider dependency injection (DIP).`,
  HARD_CODED_DEPENDENCY: (type: string) =>
    `Hard-coded ${type} detected. Consider using configuration or dependency injection (DIP).`,
  CONCRETE_IMPORTS: (count: number) =>
    `Multiple concrete implementation imports detected (${count}). Consider depending on interfaces/abstractions instead (DIP).`,
  ERROR: (error: string) => `DIP checker encountered an error: ${error}`
};

// General SOLID Messages
export const SOLID_MESSAGES = {
  ANALYSIS_ERROR: (filePath: string, error: string) =>
    `SOLID analysis failed for ${filePath}: ${error}`,
  ORCHESTRATOR_ERROR: (error: string) =>
    `SOLID rules orchestrator encountered an error: ${error}`,
  PRINCIPLE_NOT_FOUND: (principle: string) =>
    `Unknown principle: ${principle}`,
  INTEGRATION_ERROR: (principle: string, error: string) =>
    `${principle} integration encountered an error: ${error}`
};

// Configuration Messages
export const CONFIG_MESSAGES = {
  INVALID_CONFIG: (property: string) =>
    `Invalid configuration property: ${property}`,
  CONFIG_UPDATED: (principle: string) =>
    `Configuration updated for ${principle} principle`,
  DEFAULT_CONFIG_LOADED: () =>
    `Default SOLID configuration loaded`
};

// Validation Messages
export const VALIDATION_MESSAGES = {
  THRESHOLD_EXCEEDED: (entityType: string, entityName: string, value: number, threshold: number) =>
    `${entityType} '${entityName}' has ${value} which exceeds threshold of ${threshold}`,
  VALIDATION_PASSED: (entityType: string, entityName: string) =>
    `${entityType} '${entityName}' passed validation`,
  INVALID_THRESHOLD: (threshold: number) =>
    `Invalid threshold value: ${threshold}. Must be a positive number.`
};
