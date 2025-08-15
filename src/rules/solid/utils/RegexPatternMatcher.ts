/**
 * Regex-based pattern matcher for code analysis
 */

import { PatternMatcher } from '../types/interfaces';
import { 
  CLASS_PATTERN, 
  METHOD_PATTERN, 
  INTERFACE_PATTERN, 
  CONSTRUCTOR_PATTERN, 
  INTERFACE_CONSTRUCTOR_PATTERN 
} from '../constants/regex.constants';

export class RegexPatternMatcher implements PatternMatcher {
  findClasses(code: string): string[] {
    const matches = Array.from(code.matchAll(CLASS_PATTERN));
    return matches.map(match => match[1]).filter(Boolean);
  }

  findMethods(code: string): string[] {
    const matches = Array.from(code.matchAll(METHOD_PATTERN));
    return matches.map(match => match[2]).filter(Boolean);
  }

  findInterfaces(code: string): string[] {
    const matches = Array.from(code.matchAll(INTERFACE_PATTERN));
    return matches.map(match => match[1]).filter(Boolean);
  }

  findConstructors(code: string): string[] {
    const matches = Array.from(code.matchAll(CONSTRUCTOR_PATTERN));
    return matches.map(match => 'constructor').filter(Boolean);
  }

  findInterfaceConstructors(code: string): string[] {
    const matches = Array.from(code.matchAll(INTERFACE_CONSTRUCTOR_PATTERN));
    return matches.map(match => match[0]).filter(Boolean);
  }

  countMatches(code: string, pattern: RegExp): number {
    const matches = code.match(pattern);
    return matches ? matches.length : 0;
  }
}
