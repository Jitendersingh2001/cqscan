/**
 * Dependency Inversion Principle (DIP) Checker
 * 
 * High-level modules should not depend on low-level modules.
 * Both should depend on abstractions.
 * This checker identifies potential DIP violations by looking for:
 * - Direct dependencies on concrete classes
 * - Missing dependency injection
 * - Hard-coded dependencies
 */

import { Issue, CodeAnalyzer, LineNumberFinder } from '../types/interfaces';
import { DefaultLineNumberFinder } from '../utils';
import { 
  CLASS_PATTERN, 
  NEW_INSTANTIATION_PATTERN, 
  CONSTRUCTOR_PATTERN, 
  DATABASE_CONNECTION_PATTERN, 
  API_ENDPOINT_PATTERN, 
  INFRASTRUCTURE_DEPENDENCY_PATTERN, 
  DIRECT_IMPORT_PATTERN 
} from '../constants/regex.constants';
import { 
  DIP_MESSAGES 
} from '../constants/messages.constants';
import { 
  DIP_THRESHOLDS, 
  BUILT_IN_TYPES, 
  DEFAULT_CONFIGS 
} from '../constants/thresholds.constants';

interface DIPConfig {
  maxDirectInstantiations: number;
  checkDirectInstantiation: boolean;
  checkMissingDependencyInjection: boolean;
  checkHardCodedDependencies: boolean;
}

export class DependencyInversionAnalyzer implements CodeAnalyzer {
  private readonly config: DIPConfig;
  private readonly lineNumberFinder: LineNumberFinder;

  constructor(
    config: DIPConfig = DEFAULT_CONFIGS.DIP,
    lineNumberFinder: LineNumberFinder = new DefaultLineNumberFinder()
  ) {
    this.config = config;
    this.lineNumberFinder = lineNumberFinder;
  }

  analyze(code: string, filePath: string): Issue[] {
    const issues: Issue[] = [];
    const lines = code.split('\n');

    try {
      issues.push(...this.checkDirectInstantiation(code, filePath, lines));
      issues.push(...this.checkMissingDependencyInjection(code, filePath, lines));
      
      if (this.config.checkHardCodedDependencies) {
        issues.push(...this.checkHardCodedDependencies(code, filePath, lines));
      }
      
      issues.push(...this.checkConcreteImports(code, filePath));
    } catch (error) {
      issues.push(this.createErrorIssue(filePath, error));
    }

    return issues;
  }

  private checkDirectInstantiation(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    
    // Skip factory pattern files - they're supposed to create multiple instances
    if (this.isFactoryPattern(code, filePath)) {
      return issues;
    }
    
    const classMatches = code.match(CLASS_PATTERN);

    if (!classMatches) {
      return issues;
    }

    classMatches.forEach((classCode) => {
      const className = this.extractClassName(classCode);
      const newMatches = classCode.match(NEW_INSTANTIATION_PATTERN);

      if (!newMatches || newMatches.length === 0) {
        return;
      }

      const instantiatedClasses = newMatches
        .map(match => match.match(/new\s+([A-Z]\w+)/)?.[1])
        .filter((cls): cls is string => cls !== undefined && !this.isBasicType(cls) && !this.isBuiltInClass(cls));

      if (instantiatedClasses.length > this.config.maxDirectInstantiations) {
        const lineNumber = this.lineNumberFinder.findClassLine(lines, className);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: DIP_MESSAGES.DIRECT_INSTANTIATION(className, instantiatedClasses.length, instantiatedClasses),
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkMissingDependencyInjection(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const constructorMatches = code.match(CONSTRUCTOR_PATTERN);

    if (!constructorMatches) {
      return issues;
    }

    constructorMatches.forEach((constructorCode) => {
      const hasNewStatements = NEW_INSTANTIATION_PATTERN.test(constructorCode);
      const hasParameters = /constructor\s*\(\s*\w+/.test(constructorCode);

      if (hasNewStatements && !hasParameters) {
        const lineNumber = this.findConstructorLineNumber(lines);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: DIP_MESSAGES.MISSING_DEPENDENCY_INJECTION(),
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkHardCodedDependencies(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const hardCodedPatterns = [
      { pattern: DATABASE_CONNECTION_PATTERN, type: 'database connection' },
      { pattern: API_ENDPOINT_PATTERN, type: 'API endpoint' },
      { pattern: INFRASTRUCTURE_DEPENDENCY_PATTERN, type: 'infrastructure dependency' }
    ];

    hardCodedPatterns.forEach(({ pattern, type }) => {
      const matches = code.match(pattern);
      if (matches && matches.length > 0) {
        const lineNumber = this.lineNumberFinder.findPatternLine(lines, matches[0]);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: DIP_MESSAGES.HARD_CODED_DEPENDENCY(type),
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkConcreteImports(code: string, filePath: string): Issue[] {
    const issues: Issue[] = [];
    const importMatches = code.match(DIRECT_IMPORT_PATTERN);

    if (!importMatches) {
      return issues;
    }

    const concreteImports = importMatches.filter(imp => {
      const importPath = imp.match(/from\s+['"`]([^'"`]+)['"`]/)?.[1];
      return importPath && this.isConcreteImplementation(importPath);
    });

    if (concreteImports.length > DIP_THRESHOLDS.MAX_CONCRETE_IMPORTS) {
      issues.push({
        file: filePath,
        line: 1, // Imports are typically at the top
        message: DIP_MESSAGES.CONCRETE_IMPORTS(concreteImports.length),
        severity: 'warning'
      });
    }

    return issues;
  }

  private isConcreteImplementation(importPath: string): boolean {
    return (
      importPath.includes('impl') ||
      importPath.includes('concrete') ||
      importPath.endsWith('Service') ||
      importPath.endsWith('Repository') ||
      importPath.endsWith('Client')
    );
  }

  private isBasicType(className: string): boolean {
    return BUILT_IN_TYPES.BASIC_OBJECTS.includes(className) || 
           BUILT_IN_TYPES.COLLECTIONS.includes(className) ||
           BUILT_IN_TYPES.ASYNC.includes(className) ||
           BUILT_IN_TYPES.ERRORS.includes(className);
  }

  private isBuiltInClass(className: string): boolean {
    return BUILT_IN_TYPES.WEB_API.includes(className);
  }

  private extractClassName(classCode: string): string {
    const match = classCode.match(CLASS_PATTERN);
    return match?.[1] || 'Unknown';
  }

  private findConstructorLineNumber(lines: string[]): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('constructor')) {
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
      message: DIP_MESSAGES.ERROR(message),
      severity: 'warning'
    };
  }

  private isFactoryPattern(code: string, filePath: string): boolean {
    // Check if file is in factories directory
    if (filePath.includes('/factories/') || filePath.includes('Factory')) {
      return true;
    }
    
    // Check for factory pattern indicators in code
    const factoryIndicators = [
      /class\s+\w*Factory/,                    // Factory class name
      /interface\s+I\w*Factory/,               // Factory interface
      /create\w*\(\)/,                         // Create methods
      /Factory\s*{/,                           // Factory in class body
      /implements\s+I\w*Factory/,              // Implements factory interface
      /createIntegration/,                     // SOLID integration factory method
      /createAllIntegrations/,                 // SOLID integration factory method
      /SOLIDIntegrationFactory/,               // Specific SOLID factory
      /FormatterFactory/,                      // Specific formatter factory
      /RuleEngineFactory/,                     // Specific rule engine factory
      /AnalyzerUtilityFactory/                 // Specific analyzer utility factory
    ];
    
    // Check for factory method patterns (multiple create methods)
    const createMethods = code.match(/create\w+\s*\(/g);
    if (createMethods && createMethods.length >= 2) {
      return true;
    }
    
    // Check for Factory pattern class structure
    if (code.includes('implements') && code.includes('Factory') && code.includes('create')) {
      return true;
    }
    
    return factoryIndicators.some(pattern => pattern.test(code));
  }
}

/**
 * Factory function to maintain backwards compatibility
 */
export function checkDependencyInversion(code: string, filePath: string): Issue[] {
  const analyzer = new DependencyInversionAnalyzer();
  return analyzer.analyze(code, filePath);
}
