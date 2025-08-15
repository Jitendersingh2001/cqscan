/**
 * Dependency Inversion Principle Integration
 * Handles the complete workflow for DIP checking
 */

import { Issue, CodeAnalyzer } from '../types/interfaces';
import { DependencyInversionAnalyzer } from '../analyzers/dependencyInversionAnalyzer';

export interface DIPConfig {
  checkDirectInstantiation: boolean;
  checkMissingDependencyInjection: boolean;
  checkHardCodedDependencies: boolean;
  enabled: boolean;
  severity: 'error' | 'warning';
}

export class DependencyInversionIntegration {
  private readonly analyzer: CodeAnalyzer;
  private readonly config: DIPConfig;

  constructor(config: DIPConfig = {
    checkDirectInstantiation: true,
    checkMissingDependencyInjection: true,
    checkHardCodedDependencies: true,
    enabled: true,
    severity: 'warning'
  }) {
    this.config = config;
    this.analyzer = new DependencyInversionAnalyzer();
  }

  /**
   * Run Dependency Inversion Principle checks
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
  getConfig(): DIPConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<DIPConfig>): void {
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
      message: `DIP checker encountered an error: ${message}`,
      severity: this.config.severity
    };
  }
}
