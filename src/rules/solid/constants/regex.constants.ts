/**
 * Regex patterns used throughout the SOLID rules system
 * Centralized to ensure consistency and maintainability
 */

// Class and Interface Patterns
export const CLASS_PATTERN = /class\s+(\w+)[\s\S]*?{([\s\S]*?)}/g;
export const INTERFACE_PATTERN = /interface\s+(\w+)[\s\S]*?{([\s\S]*?)}/g;
export const ABSTRACT_CLASS_PATTERN = /abstract\s+class\s+(\w+)[\s\S]*?{([\s\S]*?)}/g;

// Method and Constructor Patterns
export const METHOD_PATTERN = /(async\s+)?(\w+)\s*\([^)]*\)\s*{[\s\S]*?}/g;
export const CONSTRUCTOR_PATTERN = /constructor\s*\([^)]*\)\s*{[\s\S]*?}/g;
export const INTERFACE_CONSTRUCTOR_PATTERN = /new\s*\([^)]*\)\s*:\s*\w+/g;

// SOLID Principle Specific Patterns
export const SWITCH_CASE_PATTERN = /switch\s*\([^)]*\)\s*{[\s\S]*?}/g;
export const IF_ELSE_CHAIN_PATTERN = /if\s*\([^)]*\)\s*{[\s\S]*?}\s*else\s+if/g;
export const INSTANCEOF_PATTERN = /instanceof\s+\w+/g;
export const TYPE_CHECK_PATTERN = /typeof\s+\w+\s*===?\s*['"`]\w+['"`]/g;

// Dependency Injection and Instantiation Patterns
export const NEW_INSTANTIATION_PATTERN = /new\s+([A-Z]\w+)\s*\(/g;
export const DIRECT_IMPORT_PATTERN = /import\s+.*\s+from\s+['"`][^'"`]+['"`]/g;
export const REQUIRE_PATTERN = /require\s*\(\s*['"`]\.\.?\/.*['"`]\s*\)/g;

// Hard-coded Dependencies Patterns
export const DATABASE_CONNECTION_PATTERN = /(mongodb|mysql|postgresql):\/\/localhost/gi;
export const API_ENDPOINT_PATTERN = /http:\/\/localhost:\d+/gi;
export const INFRASTRUCTURE_DEPENDENCY_PATTERN = /new\s+(Database|Connection|HttpClient)\s*\(/gi;

// Interface and Method Analysis Patterns
export const INTERFACE_METHOD_PATTERN = /^\s*(\w+)\s*\([^)]*\)\s*:\s*\w+/gm;
export const UNIMPLEMENTED_METHOD_PATTERN = /throw\s+new\s+Error\s*\(\s*['"`]Not implemented['"`]\s*\)/g;
export const TODO_COMMENT_PATTERN = /\/\/\s*TODO|\/\*\s*TODO[\s\S]*?\*\//gi;

// Extension and Inheritance Patterns
export const EXTENDS_PATTERN = /class\s+\w+\s+extends\s+(\w+)/g;
export const IMPLEMENTS_PATTERN = /class\s+\w+\s+implements\s+([\w\s,]+)/g;

// Method Detection Patterns
export const GETTER_PATTERN = /get\s+(\w+)\s*\(\s*\)/g;
export const SETTER_PATTERN = /set\s+(\w+)\s*\([^)]+\)/g;
export const ASYNC_METHOD_PATTERN = /async\s+(\w+)\s*\([^)]*\)/g;
export const STATIC_METHOD_PATTERN = /static\s+(\w+)\s*\([^)]*\)/g;
