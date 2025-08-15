import { GitHookInstaller } from "../hooks/HookInstaller";
import fs from "fs";
import path from "path";
import { configureServices, ServiceLocator } from "../services/ServiceContainer";
import { LogLevel } from "../common/Logger";

export async function runUninstall(): Promise<void> {
  // Configure logging for uninstallation
  configureServices(false, LogLevel.INFO);
  const logger = ServiceLocator.getLogger();
  
  logger.info("🧹 Uninstalling CQScan...");
  
  try {
    // Uninstall Git hooks
    const hookInstaller = new GitHookInstaller();
    await hookInstaller.uninstallHooks();

    // Optionally remove config file (ask user)
    const rcPath = path.resolve(process.cwd(), ".cqscanrc.json");
    if (fs.existsSync(rcPath)) {
      logger.info("📋 Configuration file .cqscanrc.json still exists");
      logger.info("   You can remove it manually if no longer needed");
    }

    logger.info("✅ CQScan uninstalled successfully!");
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`Failed to uninstall CQScan: ${errorMessage}`);
    process.exit(1);
  }
}
