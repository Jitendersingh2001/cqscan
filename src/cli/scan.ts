/**
 * Scan command implementation using Dependency Injection
 * Single Responsibility: Handles scanning workflow
 * Dependency Inversion: Uses service container for dependencies
 */

import { ConfigManager } from "../config/ConfigManager";
import { configureServices, ServiceLocator } from "../services/ServiceContainer";
import { LogLevel } from "../common/Logger";

export interface ScanOptions {
  staged?: boolean;
  hookMode?: boolean;
  silent?: boolean;
  format?: string;
  files?: string[];
}

export async function runScan(options: ScanOptions = {}): Promise<void> {
  try {
    // Configure services with appropriate logging level
    const logLevel = options.silent ? LogLevel.ERROR : 
                    options.hookMode ? LogLevel.WARN : LogLevel.INFO;
    configureServices(options.silent || false, logLevel);

    // Get services from container
    const logger = ServiceLocator.getLogger();
    const scanner = ServiceLocator.getFileScanner();
    const orchestrator = ServiceLocator.getRuleOrchestrator();
    const reporter = ServiceLocator.getReporter();
    
    // Load and validate configuration
    const config = ConfigManager.loadConfig();
    const configErrors = ConfigManager.validateConfig(config);
    if (configErrors.length > 0) {
      logger.error("Configuration errors:");
      configErrors.forEach(error => logger.error(`   • ${error}`));
      process.exit(1);
    }

    // Determine files to scan
    let filesToScan: string[] = [];

    if (options.files && options.files.length > 0) {
      // Scan specific files
      filesToScan = scanner.getSpecificFiles(options.files);
      logger.debug(`Scanning specified files: ${filesToScan.join(", ")}`);
    } else if (options.staged) {
      // Scan staged files
      filesToScan = scanner.getStagedFiles();
      if (filesToScan.length === 0) {
        logger.info("No staged files to scan");
        return;
      }
    } else {
      // Scan modified files
      filesToScan = scanner.getModifiedFiles();
      if (filesToScan.length === 0) {
        logger.info("No files to scan");
        return;
      }
    }

    // Execute rules on files
    const results = await orchestrator.executeAll(filesToScan, config);

    // Generate and output report
    const reportOptions = {
      silent: options.silent || options.hookMode || false
    };
    
    reporter.outputReport(results, options.format || "console", reportOptions);

    // Exit with appropriate code
    const hasErrors = results.some((r: { severity: string }) => r.severity === "error");
    if (hasErrors && !options.hookMode) {
      process.exit(1);
    }

  } catch (error) {
    const logger = ServiceLocator.getLogger();
    logger.error(`Scan failed: ${error}`);
    process.exit(1);
  }
}
