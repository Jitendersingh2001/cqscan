/**
 * Open/Closed Principle Integration
 * Handles the complete workflow for OCP checking
 */

import { Issue, CodeAnalyzer } from '../types/interfaces';
import { OpenClosedAnalyzer } from '../analyzers/openClosedAnalyzer';

export interface OCPConfig {
  checkForDirectModification: boolean;
  checkForExtensionPoints: boolean;
  enabled: boolean;
  severity: 'error' | 'warning';
}

export class OpenClosedIntegration {
  private readonly analyzer: CodeAnalyzer;
  private readonly config: OCPConfig;

  constructor(config: OCPConfig = {
    checkForDirectModification: true,
    checkForExtensionPoints: true,
    enabled: true,
    severity: 'warning'
  }) {
    this.config = config;
    this.analyzer = new OpenClosedAnalyzer();
  }

  /**
   * Run Open/Closed Principle checks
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
  getConfig(): OCPConfig {
    return { ...this.config };
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<OCPConfig>): void {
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
      message: `OCP checker encountered an error: ${message}`,
      severity: this.config.severity
    };
  }
}
