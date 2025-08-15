/**
 * Default threshold and configuration constants for SOLID principles
 * Centralized numeric values and limits used across analyzers
 */

// Single Responsibility Principle Thresholds
export const SRP_THRESHOLDS = {
  MAX_METHODS_PER_CLASS: 10,
  MAX_METHOD_LENGTH: 50,
  MAX_CONCERNS_PER_CLASS: 1,
  MAX_CONSTRUCTOR_PARAMETERS: 5,
  MAX_CLASS_LENGTH: 200
};

// Open/Closed Principle Thresholds
export const OCP_THRESHOLDS = {
  MAX_SWITCH_CASES: 3,
  MAX_IF_ELSE_CHAIN: 3,
  MIN_EXTENSION_POINTS: 1
};

// Liskov Substitution Principle Thresholds
export const LSP_THRESHOLDS = {
  MAX_INSTANCEOF_USAGE: 2,
  MAX_TYPE_CHECKS: 2,
  MAX_INHERITANCE_DEPTH: 3
};

// Interface Segregation Principle Thresholds
export const ISP_THRESHOLDS = {
  MAX_INTERFACE_METHODS: 5,
  MAX_INTERFACE_PROPERTIES: 8,
  MAX_UNIMPLEMENTED_METHODS: 1
};

// Dependency Inversion Principle Thresholds
export const DIP_THRESHOLDS = {
  MAX_DIRECT_INSTANTIATIONS: 3,
  MAX_CONCRETE_IMPORTS: 5,
  MAX_HARD_CODED_DEPENDENCIES: 1
};

// General Analysis Thresholds
export const ANALYSIS_THRESHOLDS = {
  MAX_FILE_SIZE: 1000, // lines
  MAX_CYCLOMATIC_COMPLEXITY: 10,
  MIN_TEST_COVERAGE: 80, // percentage
  MAX_NESTING_DEPTH: 4
};

// Severity Levels
export const SEVERITY_LEVELS = {
  ERROR: 'error' as const,
  WARNING: 'warning' as const,
  INFO: 'info' as const
};

// Default Configurations by Principle
export const DEFAULT_CONFIGS = {
  SRP: {
    maxMethodsPerClass: SRP_THRESHOLDS.MAX_METHODS_PER_CLASS,
    maxMethodLength: SRP_THRESHOLDS.MAX_METHOD_LENGTH,
    maxConcerns: SRP_THRESHOLDS.MAX_CONCERNS_PER_CLASS,
    enabled: true,
    severity: SEVERITY_LEVELS.WARNING
  },
  OCP: {
    checkForDirectModification: true,
    checkForExtensionPoints: true,
    maxSwitchCases: OCP_THRESHOLDS.MAX_SWITCH_CASES,
    enabled: true,
    severity: SEVERITY_LEVELS.WARNING
  },
  LSP: {
    checkInheritanceViolations: true,
    checkInstanceofUsage: true,
    checkTypeChecking: true,
    maxInstanceofUsage: LSP_THRESHOLDS.MAX_INSTANCEOF_USAGE,
    enabled: true,
    severity: SEVERITY_LEVELS.WARNING
  },
  ISP: {
    maxInterfaceMethods: ISP_THRESHOLDS.MAX_INTERFACE_METHODS,
    checkUnimplementedMethods: true,
    checkMixedConcerns: true,
    enabled: true,
    severity: SEVERITY_LEVELS.WARNING
  },
  DIP: {
    checkDirectInstantiation: true,
    checkMissingDependencyInjection: true,
    checkHardCodedDependencies: true,
    maxDirectInstantiations: DIP_THRESHOLDS.MAX_DIRECT_INSTANTIATIONS,
    enabled: true,
    severity: SEVERITY_LEVELS.WARNING
  }
};

// Built-in Types and Classes (to exclude from analysis)
export const BUILT_IN_TYPES = {
  PRIMITIVES: ['string', 'number', 'boolean', 'symbol', 'bigint', 'undefined', 'null'],
  BASIC_OBJECTS: ['String', 'Number', 'Boolean', 'Array', 'Object', 'Date', 'RegExp'],
  COLLECTIONS: ['Map', 'Set', 'WeakMap', 'WeakSet'],
  ASYNC: ['Promise', 'Generator', 'AsyncGenerator'],
  ERRORS: ['Error', 'TypeError', 'ReferenceError', 'SyntaxError'],
  WEB_API: ['XMLHttpRequest', 'FormData', 'URLSearchParams', 'Headers', 'Request', 'Response', 'WebSocket', 'Worker', 'MessageChannel']
};

// Common Framework Types (to consider in analysis)
export const FRAMEWORK_TYPES = {
  REACT: ['Component', 'PureComponent', 'useState', 'useEffect', 'useContext'],
  ANGULAR: ['Component', 'Injectable', 'Service', 'Module', 'Directive'],
  NESTJS: ['Controller', 'Service', 'Module', 'Injectable', 'Guard'],
  EXPRESS: ['Router', 'Request', 'Response', 'NextFunction']
};
