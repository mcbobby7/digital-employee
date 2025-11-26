import { Config } from "../types";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

export class ConfigManager {
  private static instance: ConfigManager;
  private _config: Config;

  private constructor() {
    this._config = this.loadConfig();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private loadConfig(): Config {
    return {
      anthropic: {
        apiKey: process.env.ANTHROPIC_API_KEY || "",
        model: "claude-sonnet-4-20250514",
      },
      slack: {
        botToken: process.env.SLACK_BOT_TOKEN || "",
        signingSecret: process.env.SLACK_SIGNING_SECRET || "",
      },
      linear: {
        apiKey: process.env.LINEAR_API_KEY || "",
        teamId: process.env.LINEAR_TEAM_ID || "",
      },
      detection: {
        commitmentOverdueThresholdHours: 2, // Alert after 2 hours overdue
        questionUnansweredThresholdHours: 48, // Alert after 48 hours unanswered
        confidenceThreshold: 0.7, // Only act on 70%+ confidence
      },
      logging: {
        level: (process.env.LOG_LEVEL as any) || "info",
      },
    };
  }

  public getConfig(): Config {
    return this._config;
  }

  public validate(): void {
    if (!this._config.anthropic.apiKey) {
      throw new Error("ANTHROPIC_API_KEY is required");
    }

    console.log("Configuration validated");
  }
}

export const config = ConfigManager.getInstance().getConfig();

export function validateConfig(): void {
  ConfigManager.getInstance().validate();
}
