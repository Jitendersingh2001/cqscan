/**
 * Cross-platform utility functions
 * Handles platform-specific differences for Windows, macOS, and Linux
 */

import os from "os";
import path from "path";
import { execSync } from "child_process";

export interface PlatformPaths {
  userHome: string;
  userBin: string;
  systemBin: string;
  scriptExtension: string;
  executable: string;
}

export class PlatformUtils {
  /**
   * Get platform-specific paths and settings
   */
  static getPlatformPaths(): PlatformPaths {
    const platform = os.platform();
    const userHome = os.homedir();

    switch (platform) {
      case "win32":
        return {
          userHome,
          userBin: path.join(userHome, "AppData", "Local", "Programs", "cqscan"),
          systemBin: "C:\\Program Files\\cqscan",
          scriptExtension: ".bat",
          executable: ".exe"
        };

      case "darwin": // macOS
        return {
          userHome,
          userBin: path.join(userHome, ".local", "bin"),
          systemBin: "/usr/local/bin",
          scriptExtension: ".sh",
          executable: ""
        };

      default: // Linux and others
        return {
          userHome,
          userBin: path.join(userHome, ".local", "bin"),
          systemBin: "/usr/local/bin", 
          scriptExtension: ".sh",
          executable: ""
        };
    }
  }

  /**
   * Find git executable across platforms
   */
  static findGitExecutable(): string {
    const platform = os.platform();
    
    try {
      if (platform === "win32") {
        // Try common Windows git locations
        const locations = [
          "git", // If in PATH
          "C:\\Program Files\\Git\\cmd\\git.exe",
          "C:\\Program Files (x86)\\Git\\cmd\\git.exe"
        ];
        
        for (const location of locations) {
          try {
            execSync(`"${location}" --version`, { stdio: "ignore" });
            return location;
          } catch {
            continue;
          }
        }
        return "git"; // Fallback
      } else {
        // Unix-like systems
        return execSync("which git", { encoding: "utf8" }).trim();
      }
    } catch {
      return "git"; // Fallback to PATH
    }
  }

  /**
   * Create cross-platform shell script content
   */
  static createGitWrapperScript(realGitPath: string): string {
    const platform = os.platform();

    if (platform === "win32") {
      // Windows batch file
      return `@echo off
REM CQScan git wrapper - intercepts 'git add' commands
SET REAL_GIT=${realGitPath}

IF "%1"=="add" (
    echo 🔍 Running CQScan on added files...
    "%REAL_GIT%" %*
    IF %ERRORLEVEL% EQU 0 (
        "%REAL_GIT%" rev-parse --git-dir >nul 2>&1
        IF %ERRORLEVEL% EQU 0 (
            npx cqscan scan --staged --hook-mode 2>nul || exit /b 0
        )
    )
) ELSE (
    "%REAL_GIT%" %*
)
`;
    } else {
      // Unix-like systems (macOS, Linux)
      return `#!/bin/bash
# CQScan git wrapper - intercepts 'git add' commands
REAL_GIT="${realGitPath}"

# Check if this is a git add command
if [[ "$1" == "add" ]]; then
    echo "🔍 Running CQScan on added files..."
    
    # Run the real git add first
    "$REAL_GIT" "$@"
    
    # If git add succeeded and we're in a git repo with CQScan, scan staged files
    if [[ $? -eq 0 ]] && "$REAL_GIT" rev-parse --git-dir &>/dev/null; then
        # Check if this repo has CQScan installed (has .cqscanrc.json or package.json with cqscan)
        if [[ -f ".cqscanrc.json" ]] || (command -v npx &>/dev/null && npx cqscan --version &>/dev/null 2>&1); then
            npx cqscan scan --staged --hook-mode 2>/dev/null || true
        fi
    fi
else
    # Pass through all other git commands to real git
    "$REAL_GIT" "$@"
fi
`;
    }
  }

  /**
   * Create cross-platform pre-commit hook content
   */
  static createPreCommitHook(): string {
    const platform = os.platform();

    if (platform === "win32") {
      return `@echo off
REM CQScan pre-commit hook
echo 🔍 Running CQScan on staged files...
npx cqscan scan --staged --hook-mode
exit /b %ERRORLEVEL%
`;
    } else {
      return `#!/bin/bash
# CQScan pre-commit hook
set -e
echo "🔍 Running CQScan on staged files..."
npx cqscan scan --staged --hook-mode
exit $?
`;
    }
  }

  /**
   * Get script filename with proper extension
   */
  static getScriptName(baseName: string): string {
    const paths = this.getPlatformPaths();
    return baseName + paths.scriptExtension;
  }

  /**
   * Check if current platform is Windows
   */
  static isWindows(): boolean {
    return os.platform() === "win32";
  }

  /**
   * Check if current platform is macOS
   */
  static isMacOS(): boolean {
    return os.platform() === "darwin";
  }

  /**
   * Check if current platform is Linux
   */
  static isLinux(): boolean {
    return os.platform() === "linux";
  }

  /**
   * Get appropriate PATH separator for current platform
   */
  static getPathSeparator(): string {
    return os.platform() === "win32" ? ";" : ":";
  }

  /**
   * Get environment variable for user home directory
   */
  static getHomeEnvVar(): string {
    return os.platform() === "win32" ? "USERPROFILE" : "HOME";
  }
}
