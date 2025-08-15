import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { CQScanConfig } from "../config/ConfigManager";

/**
 * Enhanced file scanner with filtering capabilities
 * Single Responsibility: File discovery and filtering
 */
export class EnhancedFileScanner {
  constructor(private config: CQScanConfig) {}

  /**
   * Get staged files from Git
   */
  getStagedFiles(): string[] {
    try {
      const output = execSync("git diff --cached --name-only --diff-filter=ACM", { 
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"] // Suppress stderr
      }).trim();
      
      if (!output) return [];
      
      const files = output.split("\n").filter(Boolean);
      return this.filterFiles(files);
    } catch {
      return [];
    }
  }

  /**
   * Get all modified files (staged + unstaged)
   */
  getModifiedFiles(): string[] {
    try {
      const staged = execSync("git diff --cached --name-only --diff-filter=ACM", { 
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"]
      }).trim();
      
      const unstaged = execSync("git diff --name-only --diff-filter=ACM", { 
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"]
      }).trim();
      
      const allFiles = new Set([
        ...(staged ? staged.split("\n") : []),
        ...(unstaged ? unstaged.split("\n") : [])
      ]);
      
      return this.filterFiles(Array.from(allFiles).filter(Boolean));
    } catch {
      return [];
    }
  }

  /**
   * Get all files in the project matching the configured languages
   */
  getAllFiles(directory: string = process.cwd()): string[] {
    const files: string[] = [];
    this.scanDirectory(directory, files);
    return this.filterFiles(files);
  }

  /**
   * Get specific files by paths
   */
  getSpecificFiles(filePaths: string[]): string[] {
    const existingFiles = filePaths.filter(file => {
      try {
        return fs.existsSync(file) && fs.statSync(file).isFile();
      } catch {
        return false;
      }
    });
    
    return this.filterFiles(existingFiles);
  }

  private scanDirectory(dir: string, files: string[]): void {
    try {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        
        if (entry.isDirectory()) {
          // Skip node_modules, .git, and other common directories
          if (this.shouldSkipDirectory(entry.name)) {
            continue;
          }
          this.scanDirectory(fullPath, files);
        } else if (entry.isFile()) {
          files.push(fullPath);
        }
      }
    } catch {
      // Ignore directories we can't read
    }
  }

  private shouldSkipDirectory(dirName: string): boolean {
    const skipDirs = [
      "node_modules",
      ".git",
      ".next",
      ".nuxt",
      "dist",
      "build",
      "coverage",
      ".nyc_output",
      ".vscode",
      ".idea"
    ];
    
    return skipDirs.includes(dirName) || dirName.startsWith(".");
  }

  private filterFiles(files: string[]): string[] {
    return files.filter(file => {
      // Check if file extension is supported
      if (!this.isSupportedFile(file)) {
        return false;
      }

      // Apply include/exclude patterns
      if (this.config.include && this.config.include.length > 0) {
        if (!this.matchesPatterns(file, this.config.include)) {
          return false;
        }
      }

      if (this.config.exclude && this.config.exclude.length > 0) {
        if (this.matchesPatterns(file, this.config.exclude)) {
          return false;
        }
      }

      return true;
    });
  }

  private isSupportedFile(filePath: string): boolean {
    const ext = path.extname(filePath).toLowerCase().substring(1); // Remove the dot
    return this.config.languages.includes(ext);
  }

  private matchesPatterns(filePath: string, patterns: string[]): boolean {
    return patterns.some(pattern => {
      // Simple glob pattern matching
      const regex = this.globToRegex(pattern);
      return regex.test(filePath);
    });
  }

  private globToRegex(glob: string): RegExp {
    // Convert glob pattern to regex
    const regexPattern = glob
      .replace(/\./g, "\\.")
      .replace(/\*/g, ".*")
      .replace(/\?/g, ".");
    
    return new RegExp(`^${regexPattern}$`);
  }
}
