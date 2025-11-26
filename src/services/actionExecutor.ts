import { Action, NotifyAction, LogAction } from "../types";
import { logger } from "../utils/logger";
import * as fs from "fs/promises";
import * as path from "path";

export class ActionExecutor {
  private logFilePath: string;

  constructor() {
    this.logFilePath = path.join(process.cwd(), "gaps-log.jsonl");
  }

  public async executeActions(actions: Action[]): Promise<any[]> {
    const results = [];

    console.log(`[ACTION] Executing ${actions.length} total actions...`);

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];
      console.log(`[ACTION] [${i + 1}/${actions.length}] Type: ${action.type}`);

      try {
        let result;

        switch (action.type) {
          case "notify":
            result = await this.executeNotify(action as NotifyAction);
            break;
          case "log":
            result = await this.executeLog(action as LogAction);
            break;
          default:
            logger.warn(`Unknown action type: ${action.type}`);
            result = { status: "skipped" };
        }

        results.push({
          action,
          status: "success",
          result,
        });

        console.log(
          `[ACTION] [${i + 1}/${actions.length}] Completed successfully`
        );
      } catch (error) {
        logger.error(`Failed to execute action: ${action.type}`, error);
        results.push({
          action,
          status: "failed",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    console.log(`[ACTION] Executed ${results.length} actions total`);
    return results;
  }

  private async executeNotify(action: NotifyAction): Promise<any> {
    // For MVP: just log to console
    // In production: integrate with Slack API

    console.log("[ACTION] " + "=".repeat(80));
    console.log("[ACTION] NOTIFICATION");
    console.log("[ACTION] " + "=".repeat(80));

    if (action.data.isDM) {
      console.log(`[ACTION] TO: ${action.data.recipient} (Direct Message)`);
    } else {
      console.log(`[ACTION] TO: ${action.data.channel}`);
    }

    console.log("[ACTION]");
    console.log(`[ACTION] ${action.data.message}`);
    console.log("[ACTION] " + "=".repeat(80));

    return {
      platform: "console",
      sent: true,
      timestamp: new Date().toISOString(),
    };
  }

  private async executeLog(action: LogAction): Promise<any> {
    const logEntry = {
      timestamp: new Date().toISOString(),
      gap: action.data.gap,
    };

    // Append to JSONL file
    const line = JSON.stringify(logEntry) + "\n";
    await fs.appendFile(this.logFilePath, line, "utf-8");

    console.log(`[ACTION] Logged gap to ${this.logFilePath}`);
    console.log(`[ACTION]   Gap type: ${action.data.gap.type}`);
    console.log(`[ACTION]   Severity: ${action.data.gap.severity}`);
    console.log(
      `[ACTION]   Confidence: ${(action.data.gap.confidence * 100).toFixed(0)}%`
    );

    return {
      logged: true,
      path: this.logFilePath,
    };
  }
}
