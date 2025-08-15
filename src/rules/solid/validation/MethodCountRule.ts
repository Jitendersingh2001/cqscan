/**
 * Method count validation rule
 */

import { ValidationRule, ValidationContext } from '../types/interfaces';

export class MethodCountRule implements ValidationRule {
  validate(value: number, threshold: number): boolean {
    return value <= threshold;
  }

  getMessage(context: ValidationContext): string {
    return `${context.entityType} '${context.entityName}' has ${context.value} methods, which may violate SRP. Consider splitting into smaller, focused classes.`;
  }
}
