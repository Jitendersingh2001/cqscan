/**
 * Interface method count validation rule
 */

import { ValidationRule, ValidationContext } from '../types/interfaces';

export class InterfaceMethodCountRule implements ValidationRule {
  validate(value: number, threshold: number): boolean {
    return value <= threshold;
  }

  getMessage(context: ValidationContext): string {
    return `Interface '${context.entityName}' has ${context.value} methods. Large interfaces may violate ISP - consider splitting into smaller, focused interfaces.`;
  }
}
