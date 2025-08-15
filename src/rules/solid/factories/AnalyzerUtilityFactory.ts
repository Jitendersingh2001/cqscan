/**
 * Factory for SOLID analyzer utilities
 * Implements Factory Pattern to eliminate direct instantiations
 * Single Responsibility: Creates utility instances for analyzers
 */

import { 
  LineNumberFinder, 
  PatternMatcher, 
  ConcernDetector,
  ValidationRule 
} from '../types/interfaces';
import { 
  DefaultLineNumberFinder, 
  RegexPatternMatcher, 
  MixedConcernDetector 
} from '../utils';
import { 
  MethodCountRule, 
  MethodLengthRule, 
  ConcernCountRule,
  InterfaceMethodCountRule 
} from '../validation';

export interface IAnalyzerUtilityFactory {
  createLineNumberFinder(): LineNumberFinder;
  createPatternMatcher(): PatternMatcher;
  createConcernDetector(): ConcernDetector;
  createMethodCountRule(): ValidationRule;
  createMethodLengthRule(): ValidationRule;
  createConcernCountRule(): ValidationRule;
  createInterfaceMethodCountRule(): ValidationRule;
}

/**
 * Concrete factory implementation
 * Single Responsibility: Creates analyzer utility instances
 * Open/Closed: New utility types can be added without modifying existing code
 */
export class AnalyzerUtilityFactory implements IAnalyzerUtilityFactory {
  createLineNumberFinder(): LineNumberFinder {
    return new DefaultLineNumberFinder();
  }

  createPatternMatcher(): PatternMatcher {
    return new RegexPatternMatcher();
  }

  createConcernDetector(): ConcernDetector {
    return new MixedConcernDetector();
  }

  createMethodCountRule(): ValidationRule {
    return new MethodCountRule();
  }

  createMethodLengthRule(): ValidationRule {
    return new MethodLengthRule();
  }

  createConcernCountRule(): ValidationRule {
    return new ConcernCountRule();
  }

  createInterfaceMethodCountRule(): ValidationRule {
    return new InterfaceMethodCountRule();
  }
}

/**
 * Static factory method for convenient access
 */
export class AnalyzerUtilityFactoryProvider {
  static create(): IAnalyzerUtilityFactory {
    return new AnalyzerUtilityFactory();
  }
}
