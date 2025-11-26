import { config } from "../config/config";

type LogLevel = "debug" | "info" | "warn" | "error";

export class Logger {
  private static instance: Logger;
  private levels: Record<LogLevel, number> = {
    debug: 0,
    info: 1,
    warn: 2,
    error: 3,
  };

  private constructor() {}

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  private shouldLog(level: LogLevel): boolean {
    return this.levels[level] >= this.levels[config.logging.level];
  }

  public debug(message: string, ...args: any[]): void {
    if (this.shouldLog("debug")) {
      console.log(`[DEBUG] ${message}`, ...args);
    }
  }

  public info(message: string, ...args: any[]): void {
    if (this.shouldLog("info")) {
      console.log(`[INFO] ${message}`, ...args);
    }
  }

  public warn(message: string, ...args: any[]): void {
    if (this.shouldLog("warn")) {
      console.warn(`[WARN] ${message}`, ...args);
    }
  }

  public error(message: string, error?: any): void {
    if (this.shouldLog("error")) {
      console.error(`[ERROR] ${message}`, error);
    }
  }
}

export const logger = Logger.getInstance();
