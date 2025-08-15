/**
 * SOLID Principles Checker
 * 
 * Orchestrates all SOLID principle checks using separate integration modules.
 * Each principle has its own integration for better separation of concerns.
 */

import { Issue } from './solid/types/interfaces';
import {
  SingleResponsibilityIntegration,
  OpenClosedIntegration,
  LiskovSubstitutionIntegration,
  InterfaceSegregationIntegration,
  DependencyInversionIntegration,
  type SRPConfig,
  type OCPConfig,
  type LSPConfig,
  type ISPConfig,
  type DIPConfig
} from './solid/integrations';

/**
 * Combined configuration for all SOLID principles
 */
export interface SOLIDConfig {
  singleResponsibility: SRPConfig;
  openClosed: OCPConfig;
  liskovSubstitution: LSPConfig;
  interfaceSegregation: ISPConfig;
  dependencyInversion: DIPConfig;
}

/**
 * Main SOLID principles orchestrator
 * Delegates to individual integration modules following SRP
 */
export class SOLIDAnalyzer {
  private readonly srpIntegration: SingleResponsibilityIntegration;
  private readonly ocpIntegration: OpenClosedIntegration;
  private readonly lspIntegration: LiskovSubstitutionIntegration;
  private readonly ispIntegration: InterfaceSegregationIntegration;
  private readonly dipIntegration: DependencyInversionIntegration;

  constructor(config?: Partial<SOLIDConfig>) {
    this.srpIntegration = new SingleResponsibilityIntegration(config?.singleResponsibility);
    this.ocpIntegration = new OpenClosedIntegration(config?.openClosed);
    this.lspIntegration = new LiskovSubstitutionIntegration(config?.liskovSubstitution);
    this.ispIntegration = new InterfaceSegregationIntegration(config?.interfaceSegregation);
    this.dipIntegration = new DependencyInversionIntegration(config?.dependencyInversion);
  }

  /**
   * Run all enabled SOLID principle checks
   */
  analyze(code: string, filePath: string): Issue[] {
    const allIssues: Issue[] = [];

    try {
      // Each integration handles its own configuration and error handling
      allIssues.push(...this.srpIntegration.check(code, filePath));
      allIssues.push(...this.ocpIntegration.check(code, filePath));
      allIssues.push(...this.lspIntegration.check(code, filePath));
      allIssues.push(...this.ispIntegration.check(code, filePath));
      allIssues.push(...this.dipIntegration.check(code, filePath));

      return allIssues;

    } catch (error) {
      return [this.createErrorIssue(filePath, error)];
    }
  }

  /**
   * Get configuration for a specific principle
   */
  getPrincipleConfig(principle: keyof SOLIDConfig): unknown {
    switch (principle) {
      case 'singleResponsibility':
        return this.srpIntegration.getConfig();
      case 'openClosed':
        return this.ocpIntegration.getConfig();
      case 'liskovSubstitution':
        return this.lspIntegration.getConfig();
      case 'interfaceSegregation':
        return this.ispIntegration.getConfig();
      case 'dependencyInversion':
        return this.dipIntegration.getConfig();
      default:
        throw new Error(`Unknown principle: ${principle}`);
    }
  }

  /**
   * Update configuration for a specific principle
   */
  updatePrincipleConfig(principle: keyof SOLIDConfig, config: unknown): void {
    switch (principle) {
      case 'singleResponsibility':
        this.srpIntegration.updateConfig(config as Partial<SRPConfig>);
        break;
      case 'openClosed':
        this.ocpIntegration.updateConfig(config as Partial<OCPConfig>);
        break;
      case 'liskovSubstitution':
        this.lspIntegration.updateConfig(config as Partial<LSPConfig>);
        break;
      case 'interfaceSegregation':
        this.ispIntegration.updateConfig(config as Partial<ISPConfig>);
        break;
      case 'dependencyInversion':
        this.dipIntegration.updateConfig(config as Partial<DIPConfig>);
        break;
      default:
        throw new Error(`Unknown principle: ${principle}`);
    }
  }

  private createErrorIssue(filePath: string, error: unknown): Issue {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return {
      file: filePath,
      line: 1,
      message: `SOLID rules orchestrator encountered an error: ${message}`,
      severity: 'warning'
    };
  }
}

/**
 * Factory function to maintain backwards compatibility
 * Creates and runs the SOLID analyzer with default configuration
 */
export function runChecks(code: string, filePath: string): Issue[] {
  const analyzer = new SOLIDAnalyzer();
  return analyzer.analyze(code, filePath);
}