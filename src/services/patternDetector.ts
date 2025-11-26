import { OrganizationalMemory, Gap } from "../types";
import { config } from "../config/config";
import { logger } from "../utils/logger";
import { DateHelpers } from "../utils/dateHelpers";

export class PatternDetector {
  public detectGaps(memory: OrganizationalMemory): Gap[] {
    const gaps: Gap[] = [];
    const now = new Date();

    // Pattern 1: Unfulfilled Commitments
    gaps.push(...this.detectUnfulfilledCommitments(memory, now));

    // Pattern 2: Unanswered Questions
    gaps.push(...this.detectUnansweredQuestions(memory, now));

    // Pattern 3: Missing Follow-ups (future enhancement)
    // gaps.push(...this.detectMissingFollowups(memory, now));

    logger.info(`Detected ${gaps.length} potential gaps`);
    return gaps;
  }

  private detectUnfulfilledCommitments(
    memory: OrganizationalMemory,
    now: Date
  ): Gap[] {
    const gaps: Gap[] = [];

    for (const [id, commitment] of memory.commitments) {
      if (commitment.status !== "pending") continue;

      const isOverdue = commitment.when < now;
      if (!isOverdue) continue;

      const hoursPast = DateHelpers.hoursBetween(commitment.when, now);

      // Only flag if past threshold
      if (hoursPast < config.detection.commitmentOverdueThresholdHours)
        continue;

      const severity = this.calculateCommitmentSeverity(hoursPast);

      gaps.push({
        type: "unfulfilled_commitment",
        severity,
        detectedAt: now,
        data: {
          who: commitment.who,
          what: commitment.what,
          deadline: commitment.when.toISOString(),
          hoursPast: Math.round(hoursPast),
          topic: commitment.topic,
        },
        sourceId: id,
      });
    }

    return gaps;
  }

  private detectUnansweredQuestions(
    memory: OrganizationalMemory,
    now: Date
  ): Gap[] {
    const gaps: Gap[] = [];

    for (const [id, question] of memory.questions) {
      if (question.answered) continue;

      const hoursSince = DateHelpers.hoursBetween(question.askedAt, now);

      // Only flag if past threshold
      if (hoursSince < config.detection.questionUnansweredThresholdHours)
        continue;

      const severity = this.calculateQuestionSeverity(hoursSince);

      gaps.push({
        type: "unanswered_question",
        severity,
        detectedAt: now,
        data: {
          asker: question.asker,
          question: question.question,
          hoursSince: Math.round(hoursSince),
          context: question.context,
        },
        sourceId: id,
      });
    }

    return gaps;
  }

  private calculateCommitmentSeverity(hoursPast: number): Gap["severity"] {
    if (hoursPast > 120) return "critical"; // 5+ days
    if (hoursPast > 48) return "high"; // 2+ days
    if (hoursPast > 24) return "medium"; // 1+ day
    return "low";
  }

  private calculateQuestionSeverity(hoursSince: number): Gap["severity"] {
    if (hoursSince > 168) return "high"; // 7+ days
    if (hoursSince > 72) return "medium"; // 3+ days
    return "low";
  }
}
