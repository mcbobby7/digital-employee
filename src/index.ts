import { validateConfig } from "./config/config";
import { createWorkflow } from "./graph/workflow";
import { testSignals } from "./data/testSignals";
import { logger } from "./utils/logger";

class DigitalEmployeeSystem {
  public async run(): Promise<void> {
    try {
      logger.info("Starting Digital Employee System");
      logger.info("=".repeat(80));

      // Validate configuration
      validateConfig();

      // Create workflow
      const workflow = createWorkflow();
      logger.info("Workflow created");
      logger.info("");

      // Run with test signals
      logger.info(`Processing ${testSignals.length} test signals...`);
      logger.info("=".repeat(80));
      logger.info("");

      const result = await workflow.invoke({
        rawSignals: testSignals,
      });

      // Print summary
      this.printSummary(result);

      logger.info("Digital Employee run complete");
    } catch (error) {
      logger.error("Fatal error", error);
      process.exit(1);
    }
  }

  private printSummary(result: any): void {
    logger.info("");
    logger.info("=".repeat(80));
    logger.info("EXECUTION SUMMARY");
    logger.info("=".repeat(80));
    logger.info(`Signals processed: ${result.processedSignals?.length || 0}`);
    logger.info(`Patterns detected: ${result.detectedGaps?.length || 0}`);
    logger.info(`High-confidence gaps: ${result.analyzedGaps?.length || 0}`);
    logger.info(`Actions taken: ${result.actions?.length || 0}`);
    logger.info("");

    // Print analyzed gaps
    if (result.analyzedGaps && result.analyzedGaps.length > 0) {
      logger.info("HIGH-CONFIDENCE GAPS:");
      logger.info("");
      for (const gap of result.analyzedGaps) {
        logger.info(`  ${gap.type.toUpperCase()}`);
        logger.info(`    Confidence: ${(gap.confidence * 100).toFixed(0)}%`);
        logger.info(`    Impact: ${gap.businessImpact}`);
        logger.info(`    Action: ${gap.suggestedAction.what}`);
        logger.info("");
      }
    }
  }
}

// Main entry point
async function main() {
  const system = new DigitalEmployeeSystem();
  await system.run();
}

main();
