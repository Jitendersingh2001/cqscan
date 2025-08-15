/**
 * Factory for creating report formatters
 * Implements Factory Pattern
 * Single Responsibility: Creates formatter instances
 */

import { IReportFormatter, ConsoleFormatter, JSONFormatter, XMLFormatter } from "../reporting/EnhancedReporter";

export enum FormatterType {
  CONSOLE = "console",
  JSON = "json", 
  XML = "xml"
}

export interface IFormatterFactory {
  createFormatter(type: FormatterType): IReportFormatter;
  createAllFormatters(): Map<string, IReportFormatter>;
}

/**
 * Concrete factory implementation
 * Single Responsibility: Creates formatter instances
 * Open/Closed: New formatter types can be added without modifying existing code
 */
export class FormatterFactory implements IFormatterFactory {
  createFormatter(type: FormatterType): IReportFormatter {
    switch (type) {
      case FormatterType.CONSOLE:
        return new ConsoleFormatter();
      case FormatterType.JSON:
        return new JSONFormatter();
      case FormatterType.XML:
        return new XMLFormatter();
      default:
        throw new Error(`Unknown formatter type: ${type}`);
    }
  }

  createAllFormatters(): Map<string, IReportFormatter> {
    const formatters = new Map<string, IReportFormatter>();
    
    for (const type of Object.values(FormatterType)) {
      formatters.set(type, this.createFormatter(type));
    }
    
    return formatters;
  }
}

/**
 * Static factory method for convenient access
 */
export class FormatterFactoryProvider {
  static create(): IFormatterFactory {
    return new FormatterFactory();
  }
}
