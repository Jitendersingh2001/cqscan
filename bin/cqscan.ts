#!/usr/bin/env node
import { runInit } from "../src/cli/init";
import { runScan } from "../src/cli/scan";
import { runUninstall } from "../src/cli/uninstall";
import { GitHookInstaller } from "../src/hooks/HookInstaller";
import { configureServices, ServiceLocator } from "../src/services/ServiceContainer";
import { LogLevel } from "../src/common/Logger";

const args = process.argv.slice(2);

function showHelp() {
  // Configure services just for help output if not already configured
  try {
    const logger = ServiceLocator.getLogger();
    logger.info(`
CQScan - Code Quality Scanner

Usage: cqscan <command> [options]

Commands:
  init                    Initialize CQScan in the current project
  scan [options]          Run code quality analysis
  install-hooks          Install Git hooks for commit-time scanning
  uninstall-hooks        Uninstall Git hooks
  setup-git              Set up git wrapper for automatic 'git add' scanning
  remove-git             Remove git wrapper setup
  install-alias          Install global 'git add' alias to run CQScan
  uninstall-alias        Remove global 'git add' alias
  uninstall              Complete uninstall

Scan Options:
  --staged               Scan only staged files
  --hook-mode            Run in hook mode (minimal output)
  --silent               No output except errors
  --format <format>      Output format: console, json, xml
  --files <files...>     Scan specific files

Examples:
  cqscan init                    # Initialize CQScan
  cqscan setup-git               # Make 'git add' run CQScan automatically
  cqscan scan                    # Scan modified files
  cqscan scan --staged           # Scan staged files
  git add file.js                # Add file and run CQScan (after setup-git)
  cqscan scan --format json      # Output as JSON
  cqscan scan file1.ts file2.js  # Scan specific files
`);
  } catch {
    // Fallback if services not configured
    configureServices(false, LogLevel.INFO);
    const logger = ServiceLocator.getLogger();
    logger.info("CQScan - Code Quality Scanner\nUse --help for usage information");
  }
}

(async () => {
  try {
    const command = args[0];
    
    // Configure services based on command needs
    const silent = args.includes("--silent") || args.includes("--hook-mode");
    const logLevel = args.includes("--debug") ? LogLevel.DEBUG : LogLevel.INFO;
    configureServices(silent, logLevel);

    switch (command) {
      case "init":
        await runInit();
        break;

      case "scan":
        const scanOptions = {
          staged: args.includes("--staged"),
          hookMode: args.includes("--hook-mode"),
          silent: args.includes("--silent"),
          format: args.includes("--format") ? args[args.indexOf("--format") + 1] : undefined,
          files: args.includes("--files") ? args.slice(args.indexOf("--files") + 1) : []
        };
        
        // If files are specified without --files flag, treat remaining args as files
        if (!args.includes("--files") && args.length > 1) {
          const remainingArgs = args.slice(1).filter(arg => !arg.startsWith("--"));
          if (remainingArgs.length > 0) {
            scanOptions.files = remainingArgs;
          }
        }
        
        await runScan(scanOptions);
        break;

      case "install-hooks":
        const logger = ServiceLocator.getLogger();
        const installer = new GitHookInstaller(process.cwd(), logger);
        await installer.installHooks();
        break;

      case "uninstall-hooks":
        const hookLogger = ServiceLocator.getLogger();
        const hookUninstaller = new GitHookInstaller(process.cwd(), hookLogger);
        await hookUninstaller.uninstallHooks();
        break;

      case "setup-git":
        const gitSetupLogger = ServiceLocator.getLogger();
        const gitSetup = new GitHookInstaller(process.cwd(), gitSetupLogger);
        await gitSetup.installGitWrapper();
        break;

      case "remove-git":
        const gitRemoveLogger = ServiceLocator.getLogger();
        const gitRemove = new GitHookInstaller(process.cwd(), gitRemoveLogger);
        await gitRemove.uninstallHooks(); // This removes the wrapper script and alias
        break;

      case "install-alias":
        const aliasLogger = ServiceLocator.getLogger();
        const aliasInstaller = new GitHookInstaller(process.cwd(), aliasLogger);
        await aliasInstaller.installGlobalAddAlias();
        break;

      case "uninstall-alias":
        const unaliasLogger = ServiceLocator.getLogger();
        const aliasUninstaller = new GitHookInstaller(process.cwd(), unaliasLogger);
        await aliasUninstaller.uninstallGlobalAddAlias();
        break;

      case "uninstall":
        await runUninstall();
        break;

      case "help":
      case "--help":
      case "-h":
        showHelp();
        break;

      default:
        // Configure services for error logging
        const silent = args.includes("--silent") || args.includes("--hook-mode");
        configureServices(silent, LogLevel.INFO);
        const errorLogger = ServiceLocator.getLogger();
        errorLogger.error(`Unknown command: ${command}\n`);
        showHelp();
        process.exit(1);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    // Configure services for error logging
    configureServices(false, LogLevel.INFO);
    const errorLogger = ServiceLocator.getLogger();
    errorLogger.error("Error:", errorMessage);
    process.exit(1);
  }
})();