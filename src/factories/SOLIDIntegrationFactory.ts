/**
 * Factory for creating SOLID principle integrations
 * Implements Factory Pattern and helps with Dependency Inversion
 * Single Responsibility: Creates and configures SOLID integration instances
 */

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
} from '../rules/solid/integrations';

export interface SOLIDConfig {
  singleResponsibility?: SRPConfig;
  openClosed?: OCPConfig;
  liskovSubstitution?: LSPConfig;
  interfaceSegregation?: ISPConfig;
  dependencyInversion?: DIPConfig;
}

export enum SOLIDIntegrationType {
  SINGLE_RESPONSIBILITY = "singleResponsibility",
  OPEN_CLOSED = "openClosed",
  LISKOV_SUBSTITUTION = "liskovSubstitution",
  INTERFACE_SEGREGATION = "interfaceSegregation",
  DEPENDENCY_INVERSION = "dependencyInversion"
}

export interface ISOLIDIntegrationFactory {
  createIntegration(
    type: SOLIDIntegrationType, 
    config?: SRPConfig | OCPConfig | LSPConfig | ISPConfig | DIPConfig
  ): SingleResponsibilityIntegration | OpenClosedIntegration | LiskovSubstitutionIntegration | InterfaceSegregationIntegration | DependencyInversionIntegration;
  createAllIntegrations(config?: SOLIDConfig): {
    srpIntegration: SingleResponsibilityIntegration;
    ocpIntegration: OpenClosedIntegration;
    lspIntegration: LiskovSubstitutionIntegration;
    ispIntegration: InterfaceSegregationIntegration;
    dipIntegration: DependencyInversionIntegration;
  };
}

/**
 * Concrete factory implementation
 * Single Responsibility: Creates SOLID integration instances with proper dependencies
 * Open/Closed: New integration types can be added without modifying existing code
 */
export class SOLIDIntegrationFactory implements ISOLIDIntegrationFactory {
  createIntegration(
    type: SOLIDIntegrationType, 
    config?: SRPConfig | OCPConfig | LSPConfig | ISPConfig | DIPConfig
  ): SingleResponsibilityIntegration | OpenClosedIntegration | LiskovSubstitutionIntegration | InterfaceSegregationIntegration | DependencyInversionIntegration {
    switch (type) {
      case SOLIDIntegrationType.SINGLE_RESPONSIBILITY:
        return new SingleResponsibilityIntegration(config as SRPConfig);
      case SOLIDIntegrationType.OPEN_CLOSED:
        return new OpenClosedIntegration(config as OCPConfig);
      case SOLIDIntegrationType.LISKOV_SUBSTITUTION:
        return new LiskovSubstitutionIntegration(config as LSPConfig);
      case SOLIDIntegrationType.INTERFACE_SEGREGATION:
        return new InterfaceSegregationIntegration(config as ISPConfig);
      case SOLIDIntegrationType.DEPENDENCY_INVERSION:
        return new DependencyInversionIntegration(config as DIPConfig);
      default:
        throw new Error(`Unknown SOLID integration type: ${type}`);
    }
  }

  createAllIntegrations(config?: SOLIDConfig) {
    return {
      srpIntegration: this.createIntegration(
        SOLIDIntegrationType.SINGLE_RESPONSIBILITY, 
        config?.singleResponsibility
      ) as SingleResponsibilityIntegration,
      ocpIntegration: this.createIntegration(
        SOLIDIntegrationType.OPEN_CLOSED, 
        config?.openClosed
      ) as OpenClosedIntegration,
      lspIntegration: this.createIntegration(
        SOLIDIntegrationType.LISKOV_SUBSTITUTION, 
        config?.liskovSubstitution
      ) as LiskovSubstitutionIntegration,
      ispIntegration: this.createIntegration(
        SOLIDIntegrationType.INTERFACE_SEGREGATION, 
        config?.interfaceSegregation
      ) as InterfaceSegregationIntegration,
      dipIntegration: this.createIntegration(
        SOLIDIntegrationType.DEPENDENCY_INVERSION, 
        config?.dependencyInversion
      ) as DependencyInversionIntegration
    };
  }
}

/**
 * Static factory method for convenient access
 */
export class SOLIDIntegrationFactoryProvider {
  static create(): ISOLIDIntegrationFactory {
    return new SOLIDIntegrationFactory();
  }
}
