/**
 * Interface Segregation Principle Integration
 * Handles the complete workflow for ISP checking
 */

import { Issue, CodeAnalyzer } from '../types/interfaces';
import { InterfaceSegregationAnalyzer } from '../analyzers/interfaceSegregationAnalyzer';

export interface ISPConfig {
  maxInterfaceMethods: number;
  checkUnimplementedMethods: boolean;
  checkMixedConcerns: boolean;
  enabled: boolean;
  severity: 'error' | 'warning';
}

export class InterfaceSegregationIntegration {
  private readonly analyzer: CodeAnalyzer;
  private readonly config: ISPConfig;

  constructor(config: ISPConfig = {
    maxInterfaceMethods: 5,
    checkUnimplementedMethods: true,
    checkMixedConcerns: true,
    enabled: true,
    severity: 'warning'
  }) {
    this.config = config;
    this.analyzer = new InterfaceSegregationAnalyzer();
  }

  /**
   * Run Interface Segregation Principle checks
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
  getConfig(): ISPConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<ISPConfig>): void {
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
      message: `ISP checker encountered an error: ${message}`,
      severity: this.config.severity
    };
  }
}
