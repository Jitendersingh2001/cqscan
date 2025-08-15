import { RuleResult } from "../engines/RuleOrchestrator";
import { ILogger } from "../common/Logger";
import { Injectable } from "../common/DIContainer";
import { FormatterFactoryProvider } from "../factories/FormatterFactory";

export interface ReportOptions {
  silent?: boolean;
}

/**
 * Reporter following Strategy pattern for different output formats
 * Single Responsibility: Each formatter handles one output format
 * Open/Closed: New formats can be added without modifying existing code
 */
export interface IReportFormatter {
  format(results: RuleResult[], options?: ReportOptions): string;
}

export class ConsoleFormatter implements IReportFormatter {
  format(results: RuleResult[], options: ReportOptions = {}): string {
    if (options.silent && results.length === 0) {
      return "";
    }

    if (results.length === 0) {
      return "✅ No issues found!";
    }

    const output: string[] = [];
    
    // Group by file
    const byFile = this.groupByFile(results);
    
    // Summary header
    const errorCount = results.filter(r => r.severity === "error").length;
    const warningCount = results.filter(r => r.severity === "warning").length;
    const infoCount = results.filter(r => r.severity === "info").length;
    
    if (!options.silent) {
      output.push(`\n🔍 CQScan Results:`);
      output.push(`   ${errorCount} errors, ${warningCount} warnings, ${infoCount} info\n`);
    }

    // File results
    for (const [file, fileResults] of Object.entries(byFile)) {
      output.push(`📁 ${file}`);
      
      for (const result of fileResults) {
        const icon = this.getSeverityIcon(result.severity);
        const line = result.column ? `${result.line}:${result.column}` : `${result.line}`;
        output.push(`   ${icon} ${line} ${result.message} (${result.engine}:${result.rule})`);
      }
      output.push("");
    }

    return output.join("\n");
  }

  private groupByFile(results: RuleResult[]): Record<string, RuleResult[]> {
    return results.reduce((acc, result) => {
      if (!acc[result.file]) {
        acc[result.file] = [];
      }
      acc[result.file].push(result);
      return acc;
    }, {} as Record<string, RuleResult[]>);
  }

  private getSeverityIcon(severity: string): string {
    switch (severity) {
      case "error": return "❌";
      case "warning": return "⚠️ ";
      case "info": return "ℹ️ ";
      default: return "•";
    }
  }
}

export class JSONFormatter implements IReportFormatter {
  format(results: RuleResult[]): string {
    const summary = {
      totalIssues: results.length,
      errors: results.filter(r => r.severity === "error").length,
      warnings: results.filter(r => r.severity === "warning").length,
      info: results.filter(r => r.severity === "info").length,
      timestamp: new Date().toISOString(),
      results
    };

    return JSON.stringify(summary, null, 2);
  }
}

export class XMLFormatter implements IReportFormatter {
  format(results: RuleResult[]): string {
    const summary = {
      totalIssues: results.length,
      errors: results.filter(r => r.severity === "error").length,
      warnings: results.filter(r => r.severity === "warning").length,
      info: results.filter(r => r.severity === "info").length
    };

    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
    xml += '<cqscan>\n';
    xml += `  <summary total="${summary.totalIssues}" errors="${summary.errors}" warnings="${summary.warnings}" info="${summary.info}" timestamp="${new Date().toISOString()}" />\n`;
    xml += '  <results>\n';

    for (const result of results) {
      xml += `    <issue file="${this.escapeXml(result.file)}" line="${result.line}"`;
      if (result.column) xml += ` column="${result.column}"`;
      xml += ` severity="${result.severity}" rule="${this.escapeXml(result.rule)}" engine="${this.escapeXml(result.engine)}"`;
      xml += ` message="${this.escapeXml(result.message)}" />\n`;
    }

    xml += '  </results>\n';
    xml += '</cqscan>\n';

    return xml;
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }
}

/**
 * Main reporter class using Strategy pattern
 * Single Responsibility: Coordinates report formatting and output
 */
export class EnhancedReporter extends Injectable {
  private formatters = new Map<string, IReportFormatter>();

  constructor(logger?: ILogger, formatters?: Map<string, IReportFormatter>) {
    super(logger);
    
    // Use provided formatters or create defaults
    if (formatters) {
      this.formatters = formatters;
    } else {
      this.initializeDefaultFormatters();
    }
  }

  private initializeDefaultFormatters(): void {
    const factory = FormatterFactoryProvider.create();
    this.formatters = factory.createAllFormatters();
  }

  generateReport(results: RuleResult[], format: string = "console", options: ReportOptions = {}): string {
    const formatter = this.formatters.get(format);
    if (!formatter) {
      throw new Error(`Unknown format: ${format}`);
    }

    return formatter.format(results, options);
  }

  outputReport(results: RuleResult[], format: string = "console", options: ReportOptions = {}): void {
    const report = this.generateReport(results, format, options);
    
    if (format === "console") {
      this.logger.info(report);
    } else {
      // For non-console formats, you might want to write to file
      this.logger.info(report);
    }
  }

  addFormatter(name: string, formatter: IReportFormatter): void {
    this.formatters.set(name, formatter);
  }
}
