/**
 * Detector for mixed concerns in code
 */

import { ConcernDetector } from '../types/interfaces';

export class MixedConcernDetector implements ConcernDetector {
  private static readonly CONCERN_PATTERNS = [
    { pattern: /(database|db|sql|query)/i, concern: 'data access' },
    { pattern: /(render|component|jsx|html|dom)/i, concern: 'UI/presentation' },
    { pattern: /(validate|calculate|process|transform)/i, concern: 'business logic' },
    { pattern: /(http|fetch|axios|request|api)/i, concern: 'network/API' },
    { pattern: /(log|console|debug|trace)/i, concern: 'logging' },
    { pattern: /(save|delete|update|create|persist)/i, concern: 'persistence' },
    { pattern: /(email|sms|notification)/i, concern: 'communication' }
  ];

  detectConcerns(code: string): string[] {
    const detectedConcerns: string[] = [];

    MixedConcernDetector.CONCERN_PATTERNS.forEach(({ pattern, concern }) => {
      if (pattern.test(code)) {
        detectedConcerns.push(concern);
      }
    });

    return detectedConcerns;
  }
}
