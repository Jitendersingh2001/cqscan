/**
 * Single Responsibility Principle (SRP) Checker
 * 
 * A class should have only one reason to change.
 * This checker identifies potential SRP violations by looking for:
 * - Classes with too many methods
 * - Classes with mixed concerns (data access + business logic + UI)
 * - Methods that are too long or complex
 */

import { 
  Issue, 
  CodeAnalyzer, 
  LineNumberFinder, 
  PatternMatcher, 
  ConcernDetector,
  ValidationRule,
  ValidationContext 
} from '../types/interfaces';
import { 
  DefaultLineNumberFinder, 
  RegexPatternMatcher, 
  MixedConcernDetector 
} from '../utils';
import { 
  MethodCountRule, 
  MethodLengthRule, 
  ConcernCountRule 
} from '../validation';

/**
 * Configuration for SRP thresholds
 */
interface SRPConfig {
  maxMethodsPerClass: number;
  maxMethodLength: number;
  maxConcernsPerClass: number;
}

/**
 * Single Responsibility Principle analyzer
 * Follows SRP itself by delegating specific responsibilities to specialized classes
 */
export class SingleResponsibilityAnalyzer implements CodeAnalyzer {
  private readonly config: SRPConfig;
  private readonly lineNumberFinder: LineNumberFinder;
  private readonly patternMatcher: PatternMatcher;
  private readonly concernDetector: ConcernDetector;
  private readonly methodCountRule: ValidationRule;
  private readonly methodLengthRule: ValidationRule;
  private readonly concernCountRule: ValidationRule;

  constructor(
    config: SRPConfig = {
      maxMethodsPerClass: 15,
      maxMethodLength: 50,
      maxConcernsPerClass: 2
    },
    lineNumberFinder: LineNumberFinder = new DefaultLineNumberFinder(),
    patternMatcher: PatternMatcher = new RegexPatternMatcher(),
    concernDetector: ConcernDetector = new MixedConcernDetector(),
    methodCountRule: ValidationRule = new MethodCountRule(),
    methodLengthRule: ValidationRule = new MethodLengthRule(),
    concernCountRule: ValidationRule = new ConcernCountRule()
  ) {
    this.config = config;
    this.lineNumberFinder = lineNumberFinder;
    this.patternMatcher = patternMatcher;
    this.concernDetector = concernDetector;
    this.methodCountRule = methodCountRule;
    this.methodLengthRule = methodLengthRule;
    this.concernCountRule = concernCountRule;
  }

  analyze(code: string, filePath: string): Issue[] {
    const issues: Issue[] = [];
    const lines = code.split('\n');

    try {
      issues.push(...this.checkClassMethodCount(code, filePath, lines));
      issues.push(...this.checkMixedConcerns(code, filePath, lines));
      issues.push(...this.checkMethodLength(code, filePath, lines));
    } catch (error) {
      issues.push(this.createErrorIssue(filePath, error));
    }

    return issues;
  }

  private checkClassMethodCount(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const classMatches = code.match(/class\s+(\w+)[\s\S]*?{([\s\S]*?)}/g);

    if (!classMatches) {
      return issues;
    }

    classMatches.forEach((classCode) => {
      const className = this.extractClassName(classCode);
      const methodCount = this.countMethods(classCode);

      if (!this.methodCountRule.validate(methodCount, this.config.maxMethodsPerClass)) {
        const context: ValidationContext = {
          entityName: className,
          entityType: 'Class',
          value: methodCount,
          threshold: this.config.maxMethodsPerClass,
          filePath
        };

        issues.push({
          file: filePath,
          line: this.lineNumberFinder.findClassLine(lines, className),
          message: this.methodCountRule.getMessage(context),
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkMixedConcerns(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const classMatches = code.match(/class\s+(\w+)[\s\S]*?{([\s\S]*?)}/g);

    if (!classMatches) {
      return issues;
    }

    classMatches.forEach((classCode) => {
      const className = this.extractClassName(classCode);
      const concerns = this.concernDetector.detectConcerns(classCode);

      if (!this.concernCountRule.validate(concerns.length, this.config.maxConcernsPerClass)) {
        const context: ValidationContext = {
          entityName: className,
          entityType: 'Class',
          value: concerns.length,
          threshold: this.config.maxConcernsPerClass,
          filePath
        };

        issues.push({
          file: filePath,
          line: this.lineNumberFinder.findClassLine(lines, className),
          message: `${this.concernCountRule.getMessage(context)} Concerns: ${concerns.join(', ')}.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkMethodLength(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const methodMatches = code.match(/(async\s+)?(\w+)\s*\([^)]*\)\s*{[\s\S]*?}/g);

    if (!methodMatches) {
      return issues;
    }

    methodMatches.forEach((methodCode) => {
      const methodName = this.extractMethodName(methodCode);
      const methodLength = methodCode.split('\n').length;

      if (!this.methodLengthRule.validate(methodLength, this.config.maxMethodLength)) {
        const context: ValidationContext = {
          entityName: methodName,
          entityType: 'Method',
          value: methodLength,
          threshold: this.config.maxMethodLength,
          filePath
        };

        issues.push({
          file: filePath,
          line: this.lineNumberFinder.findMethodLine(lines, methodName),
          message: this.methodLengthRule.getMessage(context),
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private extractClassName(classCode: string): string {
    const match = classCode.match(/class\s+(\w+)/);
    return match?.[1] || 'Unknown';
  }

  private extractMethodName(methodCode: string): string {
    const match = methodCode.match(/(async\s+)?(\w+)\s*\(/);
    return match?.[2] || 'Unknown';
  }

  private countMethods(classCode: string): number {
    const methodMatches = classCode.match(/\s+(async\s+)?(\w+)\s*\(/g);
    return methodMatches ? methodMatches.length : 0;
  }

  private createErrorIssue(filePath: string, error: unknown): Issue {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      file: filePath,
      line: 1,
      message: `SRP checker encountered an error: ${message}`,
      severity: 'warning'
    };
  }
}

/**
 * Factory function to maintain backwards compatibility
 */
export function checkSingleResponsibility(code: string, filePath: string): Issue[] {
  const analyzer = new SingleResponsibilityAnalyzer();
  return analyzer.analyze(code, filePath);
}
