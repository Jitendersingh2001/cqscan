/**
 * Open/Closed Principle (OCP) Checker
 * 
 * Software entities should be open for extension but closed for modification.
 * This checker identifies potential OCP violations by looking for:
 * - Large switch/case statements that may need extension
 * - Direct class modifications for new features
 * - Missing abstractions or interfaces
 */

import { Issue, CodeAnalyzer, LineNumberFinder, PatternMatcher } from '../types/interfaces';
import { DefaultLineNumberFinder, RegexPatternMatcher } from '../utils';

interface OCPConfig {
  maxSwitchCases: number;
  maxIfElseChains: number;
  maxTypeChecks: number;
  maxDirectInstantiations: number;
}

export class OpenClosedAnalyzer implements CodeAnalyzer {
  private readonly config: OCPConfig;
  private readonly lineNumberFinder: LineNumberFinder;
  private readonly patternMatcher: PatternMatcher;

  constructor(
    config: OCPConfig = {
      maxSwitchCases: 5,
      maxIfElseChains: 4,
      maxTypeChecks: 3,
      maxDirectInstantiations: 3
    },
    lineNumberFinder: LineNumberFinder = new DefaultLineNumberFinder(),
    patternMatcher: PatternMatcher = new RegexPatternMatcher()
  ) {
    this.config = config;
    this.lineNumberFinder = lineNumberFinder;
    this.patternMatcher = patternMatcher;
  }

  analyze(code: string, filePath: string): Issue[] {
    const issues: Issue[] = [];
    const lines = code.split('\n');

    try {
      issues.push(...this.checkSwitchStatements(code, filePath, lines));
      issues.push(...this.checkIfElseChains(code, filePath, lines));
      issues.push(...this.checkTypeChecking(code, filePath, lines));
      issues.push(...this.checkDirectInstantiations(code, filePath, lines));
    } catch (error) {
      issues.push(this.createErrorIssue(filePath, error));
    }

    return issues;
  }

  private checkSwitchStatements(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const switchMatches = code.match(/switch\s*\([^)]*\)\s*{[\s\S]*?}/g);

    if (!switchMatches) {
      return issues;
    }

    switchMatches.forEach((switchCode) => {
      const caseCount = this.patternMatcher.countMatches(switchCode, /case\s+/g);
      
      if (caseCount > this.config.maxSwitchCases) {
        const lineNumber = this.findSwitchLineNumber(lines);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Large switch statement with ${caseCount} cases detected. Consider using polymorphism or strategy pattern for better extensibility.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkIfElseChains(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const ifElseChains = this.findIfElseChains(code);

    ifElseChains.forEach((chain) => {
      if (chain.count > this.config.maxIfElseChains) {
        const lineNumber = this.lineNumberFinder.findPatternLine(lines, chain.code);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Long if-else chain with ${chain.count} conditions detected. Consider using polymorphism or strategy pattern.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkTypeChecking(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const classMatches = code.match(/class\s+(\w+)[\s\S]*?{([\s\S]*?)}/g);

    if (!classMatches) {
      return issues;
    }

    classMatches.forEach((classCode) => {
      const className = this.extractClassName(classCode);
      const typeChecks = this.countTypeChecks(classCode);

      if (typeChecks > this.config.maxTypeChecks) {
        const lineNumber = this.lineNumberFinder.findClassLine(lines, className);
        issues.push({
          file: filePath,
          line: lineNumber,
          message: `Class '${className}' contains multiple type checks (${typeChecks}). Consider using interfaces or abstract classes for better extensibility.`,
          severity: 'warning'
        });
      }
    });

    return issues;
  }

  private checkDirectInstantiations(code: string, filePath: string, lines: string[]): Issue[] {
    const issues: Issue[] = [];
    const newKeywordMatches = code.match(/new\s+(\w+)\s*\(/g);

    if (!newKeywordMatches || newKeywordMatches.length <= this.config.maxDirectInstantiations) {
      return issues;
    }

    const classesInstantiated = new Set(
      newKeywordMatches
        .map(match => match.match(/new\s+(\w+)/)?.[1])
        .filter(Boolean)
    );

    if (classesInstantiated.size > 2) {
      issues.push({
        file: filePath,
        line: 1,
        message: `Multiple direct instantiations detected (${classesInstantiated.size} different classes). Consider using factory pattern or dependency injection.`,
        severity: 'warning'
      });
    }

    return issues;
  }

  private findIfElseChains(code: string): Array<{ code: string; count: number }> {
    const chains: Array<{ code: string; count: number }> = [];
    const ifElsePattern = /if\s*\([^)]+\)[\s\S]*?(?=else\s+if|else|$)/g;
    let match;
    
    while ((match = ifElsePattern.exec(code)) !== null) {
      const chainCode = match[0];
      const elseIfCount = this.patternMatcher.countMatches(chainCode, /else\s+if/g);
      const elseCount = this.patternMatcher.countMatches(chainCode, /\belse\b/g);
      
      const totalCount = 1 + elseIfCount + Math.min(elseCount, 1);
      
      if (totalCount > 1) {
        chains.push({ code: chainCode, count: totalCount });
      }
    }
    
    return chains;
  }

  private countTypeChecks(classCode: string): number {
    const typeCheckPatterns = [
      /instanceof\s+\w+/g,
      /typeof\s+\w+\s*[!=]==?\s*['"`]\w+['"`]/g,
      /\.constructor\s*[!=]==?\s*\w+/g
    ];

    return typeCheckPatterns.reduce((total, pattern) => {
      return total + this.patternMatcher.countMatches(classCode, pattern);
    }, 0);
  }

  private extractClassName(classCode: string): string {
    const match = classCode.match(/class\s+(\w+)/);
    return match?.[1] || 'Unknown';
  }

  private findSwitchLineNumber(lines: string[]): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes('switch')) {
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
      message: `OCP checker encountered an error: ${message}`,
      severity: 'warning'
    };
  }
}

/**
 * Factory function to maintain backwards compatibility
 */
export function checkOpenClosed(code: string, filePath: string): Issue[] {
  const analyzer = new OpenClosedAnalyzer();
  return analyzer.analyze(code, filePath);
}
