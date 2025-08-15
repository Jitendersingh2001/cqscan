/**
 * Common interfaces and types for SOLID principle checkers
 */

export interface Issue {
  file: string;
  line: number;
  message: string;
  severity: 'error' | 'warning';
}

export interface CodeAnalyzer {
  analyze(code: string, filePath: string): Issue[];
}

export interface LineNumberFinder {
  findClassLine(lines: string[], className: string): number;
  findMethodLine(lines: string[], methodName: string): number;
  findInterfaceLine(lines: string[], interfaceName: string): number;
  findConstructorLine(lines: string[], className: string): number;
  findPatternLine(lines: string[], pattern: string): number;
}

export interface PatternMatcher {
  findClasses(code: string): string[];
  findMethods(code: string): string[];
  findInterfaces(code: string): string[];
  findConstructors(code: string): string[];
  findInterfaceConstructors(code: string): string[];
  countMatches(code: string, pattern: RegExp): number;
}

export interface ConcernDetector {
  detectConcerns(code: string): string[];
}

export interface ValidationRule {
  validate(value: number, threshold: number): boolean;
  getMessage(context: ValidationContext): string;
}

export interface ValidationContext {
  entityName: string;
  entityType: string;
  value: number;
  threshold: number;
  filePath: string;
}
