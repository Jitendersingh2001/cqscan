/**
 * Concern count validation rule
 */

import { ValidationRule, ValidationContext } from '../types/interfaces';

export class ConcernCountRule implements ValidationRule {
  validate(value: number, threshold: number): boolean {
    return value <= threshold;
  }

  getMessage(context: ValidationContext): string {
    return `${context.entityType} '${context.entityName}' appears to handle multiple concerns. Consider separating these responsibilities.`;
  }
}
