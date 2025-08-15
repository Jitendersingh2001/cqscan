import fs from "fs";
import path from "path";
import { ILogger } from "../common/Logger";
import { Injectable } from "../common/DIContainer";

/**
 * Rule-specific configuration options
 */
export interface ESLintOptions {
  extends?: string[];
  rules?: Record<string, string | [string, ...unknown[]]>;
  env?: Record<string, boolean>;
}

export interface SOLIDOptions {
  thresholds?: {
    methodCount?: number;
    methodLength?: number;
    concernCount?: number;
    interfaceMethodCount?: number;
  };
}

export interface SonarOptions {
  rules?: Record<string, string>;
  sonarProjectKey?: string;
  sonarUrl?: string;
}

/**
 * Configuration management following Single Responsibility Principle
 */
export interface CQScanConfig {
  rules: {
    eslint: {
      enabled: boolean;
      options?: ESLintOptions;
    };
    solid: {
      enabled: boolean;
      options?: SOLIDOptions;
    };
    sonar: {
      enabled: boolean;
      options?: SonarOptions;
    };
  };
  languages: string[];
  exclude?: string[];
  include?: string[];
  output?: {
    format: "console" | "json" | "xml";
    silent?: boolean;
  };
  hooks?: {
    preCommit?: boolean;
    postAdd?: boolean;
  };
}

export class ConfigManager extends Injectable {
  private static readonly DEFAULT_CONFIG: CQScanConfig = {
    rules: {
      eslint: { enabled: true },
      solid: { enabled: true },
      sonar: { enabled: false } // Disabled by default as it requires additional setup
    },
    languages: ["js", "ts", "jsx", "tsx"],
    output: {
      format: "console",
      silent: false
    },
    hooks: {
      preCommit: true,
      postAdd: true
    }
  };

  private static readonly CONFIG_FILENAMES = [
    ".cqscanrc.json",
    ".cqscan.json",
    "cqscan.config.json"
  ];

  constructor(logger?: ILogger) {
    super(logger);
  }

  // Instance method for dependency injection
  loadConfig(projectRoot: string = process.cwd()): CQScanConfig {
    return ConfigManager.loadConfig(projectRoot);
  }

  // Keep static method for backward compatibility
  static loadConfig(projectRoot: string = process.cwd()): CQScanConfig {
    // Try to find config file
    for (const filename of this.CONFIG_FILENAMES) {
      const configPath = path.join(projectRoot, filename);
      if (fs.existsSync(configPath)) {
        try {
          const userConfig = JSON.parse(fs.readFileSync(configPath, "utf8"));
          return this.mergeConfigs(this.DEFAULT_CONFIG, userConfig);
        } catch {
          // Note: We can't use logger here since this is a static method
          // and we're avoiding console.warn, so we just silently continue
          // In a production app, you might want to pass logger as parameter
        }
      }
    }

    // Check package.json for cqscan config
    const packageJsonPath = path.join(projectRoot, "package.json");
    if (fs.existsSync(packageJsonPath)) {
      try {
        const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
        if (packageJson.cqscan) {
          return this.mergeConfigs(this.DEFAULT_CONFIG, packageJson.cqscan);
        }
      } catch {
        // Ignore package.json parsing errors
      }
    }

    return this.DEFAULT_CONFIG;
  }

  createDefaultConfig(projectRoot: string = process.cwd()): void {
    const configPath = path.join(projectRoot, ".cqscanrc.json");
    
    if (fs.existsSync(configPath)) {
      this.logger.warn("Configuration file already exists");
      return;
    }

    fs.writeFileSync(configPath, JSON.stringify(ConfigManager.DEFAULT_CONFIG, null, 2));
    this.logger.info("✅ Created default configuration file: .cqscanrc.json");
  }

  static validateConfig(config: CQScanConfig): string[] {
    const errors: string[] = [];

    if (!config.rules) {
      errors.push("Missing 'rules' configuration");
    }

    if (!Array.isArray(config.languages)) {
      errors.push("'languages' must be an array");
    }

    if (config.exclude && !Array.isArray(config.exclude)) {
      errors.push("'exclude' must be an array");
    }

    if (config.include && !Array.isArray(config.include)) {
      errors.push("'include' must be an array");
    }

    return errors;
  }

  private static mergeConfigs(defaultConfig: CQScanConfig, userConfig: Partial<CQScanConfig>): CQScanConfig {
    return {
      ...defaultConfig,
      ...userConfig,
      rules: {
        ...defaultConfig.rules,
        ...userConfig.rules,
        eslint: {
          ...defaultConfig.rules.eslint,
          ...userConfig.rules?.eslint
        },
        solid: {
          ...defaultConfig.rules.solid,
          ...userConfig.rules?.solid
        },
        sonar: {
          ...defaultConfig.rules.sonar,
          ...userConfig.rules?.sonar
        }
      },
      output: {
        format: userConfig.output?.format || defaultConfig.output!.format,
        silent: userConfig.output?.silent ?? defaultConfig.output!.silent
      },
      hooks: {
        ...defaultConfig.hooks,
        ...userConfig.hooks
      }
    };
  }
}
