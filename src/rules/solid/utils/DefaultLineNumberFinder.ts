/**
 * Default implementation for finding line numbers in code
 */

import { LineNumberFinder } from '../types/interfaces';

export class DefaultLineNumberFinder implements LineNumberFinder {
  findClassLine(lines: string[], className: string): number {
    return this.findLineContaining(lines, `class ${className}`);
  }

  findMethodLine(lines: string[], methodName: string): number {
    return this.findLineContaining(lines, `${methodName}(`);
  }

  findInterfaceLine(lines: string[], interfaceName: string): number {
    return this.findLineContaining(lines, `interface ${interfaceName}`);
  }

  findConstructorLine(lines: string[], className: string): number {
    // Look for constructor within a class
    let inClass = false;
    let classFound = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Check if we're entering the target class
      if (line.includes(`class ${className}`)) {
        inClass = true;
        classFound = true;
        continue;
      }
      
      // If we found the class and we're inside it, look for constructor
      if (inClass && classFound) {
        if (line.includes('constructor(')) {
          return i + 1;
        }
        
        // If we hit another class declaration, we've left our target class
        if (line.includes('class ') && !line.includes(`class ${className}`)) {
          break;
        }
      }
    }
    
    return 1; // Default to line 1 if not found
  }

  findPatternLine(lines: string[], pattern: string): number {
    const searchTerm = pattern.length > 15 ? pattern.substring(0, 15) : pattern;
    return this.findLineContaining(lines, searchTerm);
  }

  private findLineContaining(lines: string[], searchTerm: string): number {
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].includes(searchTerm)) {
        return i + 1;
      }
    }
    return 1;
  }
}
