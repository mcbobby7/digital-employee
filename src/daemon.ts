import { validateConfig } from "./config/config";
import { createWorkflow } from "./graph/workflow";
import { testSignals } from "./data/testSignals";
import { logger } from "./utils/logger";

class DigitalEmployeeDaemon {
  private intervalMinutes: number;
  private running = true;

  constructor(intervalMinutes: number = 5) {
    this.intervalMinutes = intervalMinutes;
  }

  public async start(): Promise<void> {
    logger.info("Starting Digital Employee in daemon mode");
    logger.info(`Will run every ${this.intervalMinutes} minutes`);
    logger.info("Press Ctrl+C to stop");
    logger.info("=".repeat(80));

    // Validate configuration once
    validateConfig();

    // Run continuously
    while (this.running) {
      await this.runCycle();
      await this.sleep(this.intervalMinutes * 60 * 1000);
    }
  }

  private async runCycle(): Promise<void> {
    try {
      logger.info("");
      logger.info("=".repeat(80));
      logger.info(`Running cycle at ${new Date().toISOString()}`);
      logger.info("=".repeat(80));

      const workflow = createWorkflow();

      // In production, fetch new signals here
      // const newSignals = await this.fetchNewSignals();
      const signals = testSignals;

      const result = await workflow.invoke({
        rawSignals: signals,
      });

      logger.info("");
      logger.info("Cycle Summary:");
      logger.info(
        `  Signals processed: ${result.processedSignals?.length || 0}`
      );
      logger.info(`  Gaps detected: ${result.detectedGaps?.length || 0}`);
      logger.info(`  Actions taken: ${result.actions?.length || 0}`);
      logger.info("");
      logger.info(`Next run in ${this.intervalMinutes} minutes...`);
    } catch (error) {
      logger.error("Error in cycle", error);
      logger.info("Will retry on next cycle...");
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  public stop(): void {
    logger.info("Stopping daemon...");
    this.running = false;
  }
}

// Main entry point
async function main() {
  const intervalMinutes = parseInt(process.env.INTERVAL_MINUTES || "5");
  const daemon = new DigitalEmployeeDaemon(intervalMinutes);

  // Handle graceful shutdown
  process.on("SIGINT", () => {
    daemon.stop();
    process.exit(0);
  });

  process.on("SIGTERM", () => {
    daemon.stop();
    process.exit(0);
  });

  await daemon.start();
}

main();
