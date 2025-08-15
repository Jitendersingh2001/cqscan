/**
 * Interface Segregation Principle (ISP) Checker
 * 
 * No client should be forced to depend on methods it does not use.
 * This checker identifies potential ISP violations by looking for:
 * - Large interfaces with many methods
 * - Classes implementing interfaces but throwing "not implemented" errors
 * - Interfaces with unrelated methods grouped together
 */

import { Issue, CodeAnalyzer, LineNumberFinder, ConcernDetector } from '../types/interfaces';
import { DefaultLineNumberFinder, MixedConcernDetector } from '../utils';

interface ISPConfig {
  maxInterfaceMethods: number;
  maxImplementedInterfaces: number;
  maxConcernsPerInterface: number;
}

export class InterfaceSegregationAnalyzer implements CodeAnalyzer {
  private readonly config: ISPConfig;
  private readonly lineNumberFinder: LineNumberFinder;
  private readonly concernDetector: ConcernDetector;

  constructor(
    config: ISPConfig = {
      maxInterfaceMethods: 10,
      maxImplementedInterfaces: 3,
      maxConcernsPerInterface: 2
    },
    lineNumberFinder: LineNumberFinder = new DefaultLineNumberFinder(),
    concernDetector: ConcernDetector = new MixedConcernDetector()
  ) {
    this.config = config;
    this.lineNumberFinder = lineNumberFinder;
    this.concernDetector = concernDetector;
  }

  analyze(code: string, filePath: string): Issue[] {
    const issues: Issue[] = [];
    const lines = code.split('\n');

    try {
      issues.push(...this.checkLargeInterfaces(code, filePath, lines));
      issues.push(...this.checkUnimplementedMethods(code, filePath, lines));
      issues.push(...this.checkMixedConcernInterfaces(code, filePath, lines));
      issues.push(...this.checkMultipleInterfaceImplementations(code, filePath, lines));
    } catch (error) {
      issues.push(this.createErrorIssue(filePath, error));
    }

    return issues;
  }

  private checkLargeInterfaces(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const interfaceMatches = code.match(/interface\s+(\w+)[\s\S]*?{([\s\S]*?)}/g);

    if (!interfaceMatches) {
      return issues;
    }

    interfaceMatches.forEach((interfaceCode) => {
      const interfaceName = this.extractInterfaceName(interfaceCode);
      const methodCount = this.countInterfaceMethods(interfaceCode);

      if (methodCount > this.config.maxInterfaceMethods) {
        const lineNumber = this.lineNumberFinder.findInterfaceLine(lines, interfaceName);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Interface '${interfaceName}' has ${methodCount} methods. Large interfaces may violate ISP - consider splitting into smaller, focused interfaces.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkUnimplementedMethods(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const notImplementedPatterns = [
      /throw\s+new\s+Error\s*\(\s*['"`]not\s+implemented['"`]/gi,
      /throw\s+new\s+Error\s*\(\s*['"`]method\s+not\s+implemented['"`]/gi,
      /throw\s+new\s+NotImplementedError/gi,
      /console\.warn\s*\(\s*['"`]not\s+implemented['"`]/gi
    ];

    notImplementedPatterns.forEach(pattern => {
      const matches = code.match(pattern);
      if (matches) {
        matches.forEach(() => {
          const lineNumber = this.findNotImplementedLineNumber(lines);
          issues.push({
            file: filePath,
            line: lineNumber,
            message: `Method marked as "not implemented" found. This suggests the interface may be too large (ISP violation).`,
            severity: 'warning'
          });
        });
      }
    });

    return issues;
  }

  private checkMixedConcernInterfaces(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const interfaceMatches = code.match(/interface\s+(\w+)[\s\S]*?{([\s\S]*?)}/g);

    if (!interfaceMatches) {
      return issues;
    }

    interfaceMatches.forEach((interfaceCode) => {
      const interfaceName = this.extractInterfaceName(interfaceCode);
      const concerns = this.concernDetector.detectConcerns(interfaceCode);

      if (concerns.length > this.config.maxConcernsPerInterface) {
        const lineNumber = this.lineNumberFinder.findInterfaceLine(lines, interfaceName);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Interface '${interfaceName}' appears to handle multiple concerns: ${concerns.join(', ')}. Consider splitting into focused interfaces (ISP).`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkMultipleInterfaceImplementations(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const implementsMatches = code.match(/class\s+(\w+)\s+implements\s+([\w\s,]+)/g);

    if (!implementsMatches) {
      return issues;
    }

    implementsMatches.forEach((match) => {
      const className = this.extractClassNameFromImplements(match);
      const interfaces = this.extractImplementedInterfaces(match);

      if (interfaces.length > this.config.maxImplementedInterfaces) {
        const lineNumber = this.lineNumberFinder.findClassLine(lines, className);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Class '${className}' implements ${interfaces.length} interfaces (${interfaces.join(', ')}). This may indicate interfaces are too granular or the class has too many responsibilities.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private countInterfaceMethods(interfaceCode: string): number {
    // Count method signatures in interface
    const methodPattern = /(\w+)\s*\([^)]*\)\s*:/g;
    const matches = interfaceCode.match(methodPattern);
    return matches ? matches.length : 0;
  }

  private extractInterfaceName(interfaceCode: string): string {
    const match = interfaceCode.match(/interface\s+(\w+)/);
    return match?.[1] || 'Unknown';
  }

  private extractClassNameFromImplements(implementsMatch: string): string {
    const match = implementsMatch.match(/class\s+(\w+)/);
    return match?.[1] || 'Unknown';
  }

  private extractImplementedInterfaces(implementsMatch: string): string[] {
    const match = implementsMatch.match(/implements\s+([\w\s,]+)/);
    if (!match) return [];
    
    const interfaces = match[1];
    return interfaces.split(',').map(i => i.trim()).filter(Boolean);
  }

  private findNotImplementedLineNumber(lines: string[]): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes('not implemented')) {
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
      message: `ISP checker encountered an error: ${message}`,
      severity: 'warning'
    };
  }
}

/**
 * Factory function to maintain backwards compatibility
 */
export function checkInterfaceSegregation(code: string, filePath: string): Issue[] {
  const analyzer = new InterfaceSegregationAnalyzer();
  return analyzer.analyze(code, filePath);
}
