import fs from "fs";
import path from "path";
import { GitHookInstaller } from "../hooks/HookInstaller";
import { configureServices, ServiceLocator } from "../services/ServiceContainer";
import { LogLevel } from "../common/Logger";

export async function runInit(): Promise<void> {
  // Configure logging for initialization
  configureServices(false, LogLevel.INFO);
  const logger = ServiceLocator.getLogger();
  
  logger.info("🔧 Initializing CQScan...");
  
  try {
    // Create default configuration if it doesn't exist
    const rcPath = path.resolve(process.cwd(), ".cqscanrc.json");
    if (!fs.existsSync(rcPath)) {
      const configManager = ServiceLocator.getConfigManager();
      configManager.createDefaultConfig();
    } else {
      logger.info("📋 Configuration file already exists");
    }

    // Install Git hooks
    const hookInstaller = new GitHookInstaller();
    await hookInstaller.installHooks();

    logger.info("✅ CQScan initialization complete!");
    logger.info("\n📖 Next steps:");
    logger.info("   • Modify .cqscanrc.json to customize rules");
    logger.info("   • Run 'cqscan scan' to test manually");
    logger.info("   • Git hooks will now run automatically on git add/commit");
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`Failed to initialize CQScan: ${errorMessage}`);
    process.exit(1);
  }
}