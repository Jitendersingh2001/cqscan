/**
 * Path constants used throughout the SOLID rules system
 * Centralized directory paths and file patterns
 */

// Directory Paths
export const SOLID_PATHS = {
  ROOT: 'src/rules/solid',
  ANALYZERS: 'src/rules/solid/analyzers',
  INTEGRATIONS: 'src/rules/solid/integrations',
  TYPES: 'src/rules/solid/types',
  UTILS: 'src/rules/solid/utils',
  VALIDATION: 'src/rules/solid/validation',
  CONSTANTS: 'src/rules/solid/constants',
  EXAMPLES: 'src/rules/solid/examples',
  TESTS: 'src/rules/solid/tests'
};

// File Extensions
export const FILE_EXTENSIONS = {
  TYPESCRIPT: '.ts',
  JAVASCRIPT: '.js',
  JSON: '.json',
  MARKDOWN: '.md'
};

// File Patterns for Analysis
export const FILE_PATTERNS = {
  TYPESCRIPT_FILES: '**/*.ts',
  JAVASCRIPT_FILES: '**/*.js',
  CONFIG_FILES: '**/*.config.{js,ts,json}',
  TEST_FILES: '**/*.{test,spec}.{js,ts}',
  INDEX_FILES: '**/index.{js,ts}'
};

// Import Path Patterns
export const IMPORT_PATTERNS = {
  RELATIVE_IMPORT: /^\.\.?\//,
  NODE_MODULES: /^[^.]/,
  ABSOLUTE_IMPORT: /^@\//,
  SCOPED_PACKAGE: /^@[\w-]+\//
};

// Exclude Patterns (for file scanning)
export const EXCLUDE_PATTERNS = [
  'node_modules/**',
  'dist/**',
  'build/**',
  '**/*.d.ts',
  'coverage/**',
  '.git/**',
  '**/*.min.js'
];

// Common Directory Names
export const COMMON_DIRECTORIES = {
  SOURCE: 'src',
  TESTS: '__tests__',
  DIST: 'dist',
  BUILD: 'build',
  COVERAGE: 'coverage',
  NODE_MODULES: 'node_modules',
  CONFIG: 'config',
  TYPES: 'types',
  UTILS: 'utils',
  SERVICES: 'services',
  MODELS: 'models',
  CONTROLLERS: 'controllers',
  REPOSITORIES: 'repositories'
};

// Framework-specific paths
export const FRAMEWORK_PATHS = {
  REACT: {
    COMPONENTS: 'src/components',
    HOOKS: 'src/hooks',
    PAGES: 'src/pages',
    UTILS: 'src/utils'
  },
  ANGULAR: {
    COMPONENTS: 'src/app/components',
    SERVICES: 'src/app/services',
    MODULES: 'src/app/modules',
    GUARDS: 'src/app/guards'
  },
  NESTJS: {
    CONTROLLERS: 'src/controllers',
    SERVICES: 'src/services',
    MODULES: 'src/modules',
    GUARDS: 'src/guards',
    DECORATORS: 'src/decorators'
  }
};
