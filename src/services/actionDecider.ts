import { AnalyzedGap, Action, NotifyAction, LogAction } from "../types";
import { logger } from "../utils/logger";

export class ActionDecider {
  public decideActions(gaps: AnalyzedGap[]): Action[] {
    const actions: Action[] = [];

    for (const gap of gaps) {
      const gapActions = this.decideForGap(gap);
      actions.push(...gapActions);
    }

    logger.info(`Decided on ${actions.length} actions for ${gaps.length} gaps`);
    return actions;
  }

  private decideForGap(gap: AnalyzedGap): Action[] {
    const actions: Action[] = [];
    const urgency = gap.suggestedAction.urgency;

    // Always log for analytics
    actions.push(this.createLogAction(gap));

    // Decide notification strategy based on urgency
    if (urgency === "critical" || urgency === "high") {
      actions.push(this.createNotifyAction(gap, true));
    } else if (urgency === "medium") {
      actions.push(this.createNotifyAction(gap, false));
    }
    // Low urgency: just log, no notification

    return actions;
  }

  private createNotifyAction(
    gap: AnalyzedGap,
    isDirect: boolean
  ): NotifyAction {
    const message = this.formatMessage(gap);

    return {
      type: "notify",
      platform: "slack",
      data: {
        isDM: isDirect,
        recipient: isDirect ? gap.suggestedAction.who : undefined,
        channel: isDirect ? undefined : "#work-gaps-review",
        message,
        buttons: [
          { label: "Helpful", action: "helpful" },
          { label: "False Positive", action: "false_positive" },
        ],
      },
    };
  }

  private createLogAction(gap: AnalyzedGap): LogAction {
    return {
      type: "log",
      data: {
        gap,
        timestamp: new Date(),
      },
    };
  }

  private formatMessage(gap: AnalyzedGap): string {
    let message = `**Gap Detected**\n\n`;
    message += `**Type:** ${gap.type}\n`;
    message += `**Confidence:** ${(gap.confidence * 100).toFixed(0)}%\n`;
    message += `**Severity:** ${gap.severity}\n\n`;

    if (gap.type === "unfulfilled_commitment") {
      message += `**Who:** ${gap.data.who}\n`;
      message += `**What:** ${gap.data.what}\n`;
      message += `**Hours Overdue:** ${gap.data.hoursPast}\n\n`;
    } else if (gap.type === "unanswered_question") {
      message += `**Asker:** ${gap.data.asker}\n`;
      message += `**Question:** ${gap.data.question}\n`;
      message += `**Hours Since:** ${gap.data.hoursSince}\n\n`;
    }

    message += `**Impact:** ${gap.businessImpact}\n\n`;
    message += `**Suggested Action:** ${gap.suggestedAction.what}\n`;

    return message;
  }
}
