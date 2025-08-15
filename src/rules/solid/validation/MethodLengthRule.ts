/**
 * Method length validation rule
 */

import { ValidationRule, ValidationContext } from '../types/interfaces';

export class MethodLengthRule implements ValidationRule {
  validate(value: number, threshold: number): boolean {
    return value <= threshold;
  }

  getMessage(context: ValidationContext): string {
    return `Method '${context.entityName}' is ${context.value} lines long. Long methods often indicate multiple responsibilities.`;
  }
}
