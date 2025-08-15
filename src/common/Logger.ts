/**
 * Logger service following Single Responsibility Principle
 * Handles all console output in a consistent, configurable way
 */

export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3
}

export interface ILogger {
  error(message: string, ...args: unknown[]): void;
  warn(message: string, ...args: unknown[]): void;
  info(message: string, ...args: unknown[]): void;
  debug(message: string, ...args: unknown[]): void;
  log(level: LogLevel, message: string, ...args: unknown[]): void;
}

/**
 * Console logger implementation
 * Single Responsibility: Manages console output with level filtering
 */
export class ConsoleLogger implements ILogger {
  private readonly logLevel: LogLevel;
  private readonly silent: boolean;

  constructor(logLevel: LogLevel = LogLevel.INFO, silent: boolean = false) {
    this.logLevel = logLevel;
    this.silent = silent;
  }

  error(message: string, ...args: unknown[]): void {
    this.log(LogLevel.ERROR, message, ...args);
  }

  warn(message: string, ...args: unknown[]): void {
    this.log(LogLevel.WARN, message, ...args);
  }

  info(message: string, ...args: unknown[]): void {
    this.log(LogLevel.INFO, message, ...args);
  }

  debug(message: string, ...args: unknown[]): void {
    this.log(LogLevel.DEBUG, message, ...args);
  }

  log(level: LogLevel, message: string, ...args: unknown[]): void {
    if (this.silent || level > this.logLevel) {
      return;
    }

    const prefix = this.getLogPrefix(level);
    // eslint-disable-next-line no-console
    console.log(prefix + message, ...args);
  }

  private getLogPrefix(level: LogLevel): string {
    switch (level) {
      case LogLevel.ERROR: return "❌ ";
      case LogLevel.WARN: return "⚠️  ";
      case LogLevel.INFO: return "";
      case LogLevel.DEBUG: return "🔍 ";
      default: return "";
    }
  }
}

/**
 * Silent logger for testing or hook mode
 * Single Responsibility: Provides no-op logging when output should be suppressed
 */
export class SilentLogger implements ILogger {
  error(): void { /* no-op */ }
  warn(): void { /* no-op */ }
  info(): void { /* no-op */ }
  debug(): void { /* no-op */ }
  log(): void { /* no-op */ }
}

/**
 * Logger factory following Factory Pattern
 * Single Responsibility: Creates appropriate logger instances
 */
export class LoggerFactory {
  static createLogger(silent: boolean = false, logLevel: LogLevel = LogLevel.INFO): ILogger {
    return silent ? new SilentLogger() : new ConsoleLogger(logLevel, silent);
  }
}
