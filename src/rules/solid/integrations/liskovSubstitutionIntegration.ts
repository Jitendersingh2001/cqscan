/**
 * Liskov Substitution Principle Integration
 * Handles the complete workflow for LSP checking
 */

import { Issue, CodeAnalyzer } from '../types/interfaces';
import { LiskovSubstitutionAnalyzer } from '../analyzers/liskovSubstitutionAnalyzer';

export interface LSPConfig {
  checkInheritanceViolations: boolean;
  checkInstanceofUsage: boolean;
  checkTypeChecking: boolean;
  enabled: boolean;
  severity: 'error' | 'warning';
}

export class LiskovSubstitutionIntegration {
  private readonly analyzer: CodeAnalyzer;
  private readonly config: LSPConfig;

  constructor(config: LSPConfig = {
    checkInheritanceViolations: true,
    checkInstanceofUsage: true,
    checkTypeChecking: true,
    enabled: true,
    severity: 'warning'
  }) {
    this.config = config;
    this.analyzer = new LiskovSubstitutionAnalyzer();
  }

  /**
   * Run Liskov Substitution Principle checks
   */
  check(code: string, filePath: string): Issue[] {
    if (!this.config.enabled) {
      return [];
    }

    try {
      const issues = this.analyzer.analyze(code, filePath);
      return this.applySeverityOverride(issues);
    } catch (error) {
      return [this.createErrorIssue(filePath, error)];
    }
  }

  /**
   * Get configuration for this principle
   */
  getConfig(): LSPConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<LSPConfig>): void {
    Object.assign(this.config, newConfig);
  }

  private applySeverityOverride(issues: Issue[]): Issue[] {
    return issues.map(issue => ({
      ...issue,
      severity: this.config.severity
    }));
  }

  private createErrorIssue(filePath: string, error: unknown): Issue {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      file: filePath,
      line: 1,
      message: `LSP checker encountered an error: ${message}`,
      severity: this.config.severity
    };
  }
}
