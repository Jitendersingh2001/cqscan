/**
 * Liskov Substitution Principle (LSP) Checker
 * 
 * Objects of a superclass should be replaceable with objects of a subclass
 * without breaking the application.
 * This checker identifies potential LSP violations by looking for:
 * - Subclasses that strengthen preconditions
 * - Subclasses that weaken postconditions
 * - Subclasses that throw exceptions not thrown by the parent
 */

import { Issue, CodeAnalyzer, LineNumberFinder } from '../types/interfaces';
import { DefaultLineNumberFinder } from '../utils';

interface LSPConfig {
  maxInstanceofChecks: number;
  maxTypeChecks: number;
  maxParameterValidations: number;
}

export class LiskovSubstitutionAnalyzer implements CodeAnalyzer {
  private readonly config: LSPConfig;
  private readonly lineNumberFinder: LineNumberFinder;

  constructor(
    config: LSPConfig = {
      maxInstanceofChecks: 2,
      maxTypeChecks: 1,
      maxParameterValidations: 3
    },
    lineNumberFinder: LineNumberFinder = new DefaultLineNumberFinder()
  ) {
    this.config = config;
    this.lineNumberFinder = lineNumberFinder;
  }

  analyze(code: string, filePath: string): Issue[] {
    const issues: Issue[] = [];
    const lines = code.split('\n');

    try {
      issues.push(...this.checkInheritanceViolations(code, filePath, lines));
      issues.push(...this.checkInstanceofUsage(code, filePath, lines));
      issues.push(...this.checkTypeChecking(code, filePath, lines));
    } catch (error) {
      issues.push(this.createErrorIssue(filePath, error));
    }

    return issues;
  }

  private checkInheritanceViolations(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const inheritanceMatches = code.match(/class\s+(\w+)\s+extends\s+(\w+)[\s\S]*?{([\s\S]*?)}/g);

    if (!inheritanceMatches) {
      return issues;
    }

    inheritanceMatches.forEach((classCode) => {
      const match = classCode.match(/class\s+(\w+)\s+extends\s+(\w+)/);
      if (!match) return;

      const childClass = match[1];
      const parentClass = match[2];

      issues.push(...this.checkMethodOverrides(classCode, childClass, parentClass, filePath, lines));
      issues.push(...this.checkExceptionHandling(classCode, childClass, parentClass, filePath, lines));
      issues.push(...this.checkParameterValidation(classCode, childClass, parentClass, filePath, lines));
    });

    return issues;
  }

  private checkMethodOverrides(
    classCode: string,
    childClass: string,
    parentClass: string,
    filePath: string,
    lines: string[]
  ): Issue[] {
    const issues: Issue[] = [];
    const methodMatches = classCode.match(/(async\s+)?(\w+)\s*\([^)]*\)\s*{[\s\S]*?}/g);

    if (!methodMatches) {
      return issues;
    }

    methodMatches.forEach((methodCode) => {
      const methodName = this.extractMethodName(methodCode);

      // Check for methods that return null/undefined when parent might not
      if (methodCode.includes('return null') || methodCode.includes('return undefined')) {
        const lineNumber = this.lineNumberFinder.findMethodLine(lines, methodName);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Method '${methodName}' in class '${childClass}' returns null/undefined. Ensure this doesn't violate LSP if parent class '${parentClass}' doesn't return null.`,
          severity: 'warning'
        });
      }

      // Check for methods that throw new exceptions
      const throwMatches = methodCode.match(/throw\s+new\s+(\w+)/g);
      if (throwMatches && throwMatches.length > 0) {
        const lineNumber = this.lineNumberFinder.findMethodLine(lines, methodName);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Method '${methodName}' in class '${childClass}' throws exceptions. Ensure parent class '${parentClass}' documents these exceptions to avoid LSP violations.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkExceptionHandling(
    classCode: string,
    childClass: string,
    parentClass: string,
    filePath: string,
    lines: string[]
  ): Issue[] {
    const issues: Issue[] = [];
    const throwMatches = classCode.match(/throw\s+new\s+\w+/g);

    if (throwMatches && throwMatches.length > 2) {
      const lineNumber = this.lineNumberFinder.findClassLine(lines, childClass);
      issues.push({
        file: filePath,
        line: lineNumber,
        message: `Class '${childClass}' throws multiple types of exceptions. Ensure these don't violate the contract established by '${parentClass}'.`,
        severity: 'warning'
      });
    }

    return issues;
  }

  private checkParameterValidation(
    classCode: string,
    childClass: string,
    parentClass: string,
    filePath: string,
    lines: string[]
  ): Issue[] {
    const issues: Issue[] = [];
    const validationPatterns = [
      /if\s*\([^)]*null[^)]*\)\s*{[\s\S]*?throw/g,
      /if\s*\([^)]*undefined[^)]*\)\s*{[\s\S]*?throw/g,
      /if\s*\(!\w+\)\s*{[\s\S]*?throw/g
    ];

    let validationCount = 0;
    validationPatterns.forEach(pattern => {
      const matches = classCode.match(pattern);
      if (matches) validationCount += matches.length;
    });

    if (validationCount > this.config.maxParameterValidations) {
      const lineNumber = this.lineNumberFinder.findClassLine(lines, childClass);
      issues.push({
        file: filePath,
        line: lineNumber,
        message: `Class '${childClass}' has extensive parameter validation (${validationCount} checks). Ensure this doesn't strengthen preconditions beyond what '${parentClass}' requires (LSP violation).`,
        severity: 'warning'
      });
    }

    return issues;
  }

  private checkInstanceofUsage(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const instanceofMatches = code.match(/instanceof\s+\w+/g);

    if (instanceofMatches && instanceofMatches.length > this.config.maxInstanceofChecks) {
      const lineNumber = this.findInstanceofLineNumber(lines);
      issues.push({
        file: filePath,
        line: lineNumber,
        message: `Multiple instanceof checks detected (${instanceofMatches.length}). This might indicate LSP violations - consider using polymorphism instead.`,
        severity: 'warning'
      });
    }

    return issues;
  }

  private checkTypeChecking(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const typeCheckingPatterns = [
      /\.constructor\s*[!=]==?\s*\w+/g,
      /typeof\s+\w+\s*[!=]==?\s*['"`]\w+['"`]/g
    ];

    let totalTypeChecks = 0;
    typeCheckingPatterns.forEach(pattern => {
      const matches = code.match(pattern);
      if (matches) totalTypeChecks += matches.length;
    });

    if (totalTypeChecks > this.config.maxTypeChecks) {
      const lineNumber = this.findTypeCheckLineNumber(lines);
      issues.push({
        file: filePath,
        line: lineNumber,
        message: `Type checking detected in inheritance context (${totalTypeChecks} checks). This may violate LSP - subclasses should be substitutable for their parent classes.`,
        severity: 'warning'
      });
    }

    return issues;
  }

  private extractMethodName(methodCode: string): string {
    const match = methodCode.match(/(async\s+)?(\w+)\s*\(/);
    return match?.[2] || 'Unknown';
  }

  private findInstanceofLineNumber(lines: string[]): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('instanceof')) {
        return i + 1;
      }
    }
    return 1;
  }

  private findTypeCheckLineNumber(lines: string[]): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('.constructor') || lines[i].includes('typeof')) {
        return i + 1;
      }
    }
    return 1;
  }

  private createErrorIssue(filePath: string, error: unknown): Issue {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      file: filePath,
      line: 1,
      message: `LSP checker encountered an error: ${message}`,
      severity: 'warning'
    };
  }
}

/**
 * Factory function to maintain backwards compatibility
 */
export function checkLiskovSubstitution(code: string, filePath: string): Issue[] {
  const analyzer = new LiskovSubstitutionAnalyzer();
  return analyzer.analyze(code, filePath);
}
