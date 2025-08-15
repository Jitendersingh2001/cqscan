/**
 * Single Responsibility Principle Integration
 * Handles the complete workflow for SRP checking
 */

import { Issue, CodeAnalyzer } from '../types/interfaces';
import { SingleResponsibilityAnalyzer } from '../analyzers/singleResponsibilityAnalyzer';

export interface SRPConfig {
  maxMethodsPerClass: number;
  maxMethodLength: number;
  maxConcerns: number;
  enabled: boolean;
  severity: 'error' | 'warning';
}

export class SingleResponsibilityIntegration {
  private readonly analyzer: CodeAnalyzer;
  private readonly config: SRPConfig;

  constructor(config: SRPConfig = {
    maxMethodsPerClass: 10,
    maxMethodLength: 50,
    maxConcerns: 1,
    enabled: true,
    severity: 'warning'
  }) {
    this.config = config;
    this.analyzer = new SingleResponsibilityAnalyzer();
  }

  /**
   * Run Single Responsibility Principle checks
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
  getConfig(): SRPConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<SRPConfig>): void {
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
      message: `SRP checker encountered an error: ${message}`,
      severity: this.config.severity
    };
  }
}
