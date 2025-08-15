/**
 * SOLID analyzers exports
 */

export { SingleResponsibilityAnalyzer } from './singleResponsibilityAnalyzer';
export { OpenClosedAnalyzer } from './openClosedAnalyzer';
export { LiskovSubstitutionAnalyzer } from './liskovSubstitutionAnalyzer';
export { InterfaceSegregationAnalyzer } from './interfaceSegregationAnalyzer';
export { DependencyInversionAnalyzer } from './dependencyInversionAnalyzer';

// Export legacy functions for backwards compatibility
export { checkSingleResponsibility } from './singleResponsibilityAnalyzer';
export { checkOpenClosed } from './openClosedAnalyzer';
export { checkLiskovSubstitution } from './liskovSubstitutionAnalyzer';
export { checkInterfaceSegregation } from './interfaceSegregationAnalyzer';
export { checkDependencyInversion } from './dependencyInversionAnalyzer';
