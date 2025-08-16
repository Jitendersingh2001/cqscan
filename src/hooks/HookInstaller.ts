import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import { ILogger } from "../common/Logger";
import { Injectable } from "../common/DIContainer";
import { PlatformUtils } from "../common/PlatformUtils";

export interface IHookInstaller {
  installHooks(): Promise<void>;
  uninstallHooks(): Promise<void>;
  isHookInstalled(hookName: string): boolean;
}

export class GitHookInstaller extends Injectable implements IHookInstaller {
  private readonly gitHooksPath: string;
  private readonly packagePath: string;

  constructor(projectRoot: string = process.cwd(), logger?: ILogger) {
    super(logger);
    this.gitHooksPath = path.join(projectRoot, ".git", "hooks");
    this.packagePath = "npx cqscan";
  }

  async installHooks(): Promise<void> {
    if (!fs.existsSync(this.gitHooksPath)) {
      throw new Error("Not a git repository or .git/hooks directory not found");
    }

    await this.installPreCommitHook();
    await this.installGitWrapper();

    this.logger.info("✅ CQScan Git hooks installed successfully");
    this.logger.info("🔍 CQScan will now run automatically when you:");
    this.logger.info("   • Add files with 'git add' (global alias approach)");
    this.logger.info("   • Commit files (via pre-commit hook)");
  }

  private async installPreCommitHook(): Promise<void> {
    const hookPath = path.join(this.gitHooksPath, "pre-commit");
    const hookContent = PlatformUtils.createPreCommitHook();
    await this.writeHookFile(hookPath, hookContent);
  }

  async installGitWrapper(): Promise<void> {
    try {
      // Try to install in system-wide location first (/usr/local/bin)
      // Use cross-platform paths and commands
      const platformPaths = PlatformUtils.getPlatformPaths();
      const realGitPath = PlatformUtils.findGitExecutable();
      
      const wrapperScript = PlatformUtils.createGitWrapperScript(realGitPath);
      const wrapperFileName = PlatformUtils.isWindows() ? "git-cqscan-wrapper.bat" : "git-cqscan-wrapper";
      
      const systemBinPath = path.join(platformPaths.systemBin, wrapperFileName);
      const userBinPath = path.join(platformPaths.userBin, wrapperFileName);
      
      let wrapperPath = "";
      let needsPathSetup = false;

      // Try system-wide installation first
      try {
        if (!fs.existsSync(platformPaths.systemBin)) {
          fs.mkdirSync(platformPaths.systemBin, { recursive: true });
        }
        fs.writeFileSync(systemBinPath, wrapperScript);
        if (!PlatformUtils.isWindows()) {
          fs.chmodSync(systemBinPath, 0o755);
        }
        wrapperPath = systemBinPath;
        this.logger.info(`✅ Git wrapper installed system-wide at ${systemBinPath}`);
      } catch {
        // Fall back to user-local installation
        const userBinDir = path.dirname(userBinPath);
        if (!fs.existsSync(userBinDir)) {
          fs.mkdirSync(userBinDir, { recursive: true });
        }
        fs.writeFileSync(userBinPath, wrapperScript);
        if (!PlatformUtils.isWindows()) {
          fs.chmodSync(userBinPath, 0o755);
        }
        wrapperPath = userBinPath;
        needsPathSetup = true;
        this.logger.info(`✅ Git wrapper installed at ${userBinPath}`);
      }

      // Create global git alias that uses the wrapper
      try {
        execSync(`git config --global alias.add "!${wrapperPath}"`, { stdio: "ignore" });
        this.logger.info("✅ Global git alias configured to use CQScan wrapper");
        this.logger.info("🔍 'git add' will now automatically trigger CQScan in all terminals!");
        
        if (needsPathSetup) {
          this.logger.info(`💡 Alternative: Add ${platformPaths.userBin} to your PATH for even better integration`);
        }
      } catch (error) {
        this.logger.warn(`Could not set global git alias: ${error}`);
        if (needsPathSetup) {
          this.logger.info(`🔧 Please add ${platformPaths.userBin} to your PATH and restart terminals`);
        }
      }
      
    } catch (error) {
      this.logger.warn(`Could not install git wrapper: ${error}`);
    }
  }

  async installGlobalAddAlias(): Promise<void> {
    try {
      execSync(`git config --global alias.add '!f() { echo "🔍 Running CQScan on added files..."; command git add "$@" && npx cqscan scan --staged --hook-mode; }; f'`, {
        stdio: "ignore"
      });
      this.logger.info("✅ Global 'git add' alias installed");
      this.logger.warn("Use 'cqscan uninstall-alias' to remove this behavior");
    } catch (error) {
      this.logger.error("Failed to install global alias:", error);
      throw error;
    }
  }

  async uninstallGlobalAddAlias(): Promise<void> {
    try {
      execSync("git config --global --unset alias.add", { stdio: "ignore" });
      this.logger.info("✅ Global 'git add' alias removed");
    } catch {
      this.logger.warn("No global git add alias found");
    }
  }

  private async writeHookFile(hookPath: string, content: string): Promise<void> {
    if (fs.existsSync(hookPath)) {
      const backupPath = `${hookPath}.cqscan-backup`;
      if (!fs.existsSync(backupPath)) {
        fs.copyFileSync(hookPath, backupPath);
        this.logger.info(`📁 Backed up existing hook to ${path.basename(backupPath)}`);
      }
    }
    fs.writeFileSync(hookPath, content, { mode: 0o755 });
  }

  async uninstallHooks(): Promise<void> {
    const hooks = ["pre-commit"];
    
    for (const hookName of hooks) {
      const hookPath = path.join(this.gitHooksPath, hookName);
      const backupPath = `${hookPath}.cqscan-backup`;
      
      if (fs.existsSync(hookPath)) {
        const content = fs.readFileSync(hookPath, "utf8");
        if (content.includes("CQScan")) {
          fs.unlinkSync(hookPath);
          if (fs.existsSync(backupPath)) {
            fs.renameSync(backupPath, hookPath);
            this.logger.info(`🔄 Restored ${hookName} hook from backup`);
          }
        }
      }
    }

    // Remove git wrapper scripts from both locations
    const platformPaths = PlatformUtils.getPlatformPaths();
    const wrapperFileName = PlatformUtils.isWindows() ? "git-cqscan-wrapper.bat" : "git-cqscan-wrapper";
    const systemBinPath = path.join(platformPaths.systemBin, wrapperFileName);
    const userBinPath = path.join(platformPaths.userBin, wrapperFileName);
    
    // Remove from system location
    if (fs.existsSync(systemBinPath)) {
      try {
        fs.unlinkSync(systemBinPath);
        this.logger.info(`✅ Removed system-wide git wrapper from ${platformPaths.systemBin}`);
      } catch (error) {
        this.logger.warn(`Could not remove system wrapper: ${error}`);
      }
    }
    
    // Remove from user location
    if (fs.existsSync(userBinPath)) {
      fs.unlinkSync(userBinPath);
      this.logger.info(`✅ Removed user git wrapper from ${platformPaths.userBin}`);
    }
    
    // Remove global git alias
    try {
      execSync("git config --global --unset alias.add", { stdio: "ignore" });
      this.logger.info("✅ Removed global git alias");
    } catch {
      // Ignore if alias doesn't exist
    }

    this.logger.info("✅ CQScan Git hooks uninstalled successfully");
  }

  isHookInstalled(hookName: string): boolean {
    const hookPath = path.join(this.gitHooksPath, hookName);
    if (!fs.existsSync(hookPath)) return false;
    const content = fs.readFileSync(hookPath, "utf8");
    return content.includes("CQScan");
  }
}
