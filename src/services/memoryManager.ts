import {
  ProcessedSignal,
  OrganizationalMemory,
  Commitment,
  Question,
  Event,
} from "../types";
import { logger } from "../utils/logger";

export class MemoryManager {
  private memory: OrganizationalMemory;

  constructor() {
    this.memory = {
      commitments: new Map(),
      questions: new Map(),
      events: new Map(),
      lastUpdated: new Date(),
    };
  }

  public updateMemory(signals: ProcessedSignal[]): OrganizationalMemory {
    for (const signal of signals) {
      this.processSignal(signal);
    }

    this.memory.lastUpdated = new Date();
    logger.info(
      `Memory updated: ${this.memory.commitments.size} commitments, ${this.memory.questions.size} questions`
    );

    return this.memory;
  }

  private processSignal(signal: ProcessedSignal): void {
    // Store commitment
    if (signal.hasCommitment && signal.commitment) {
      this.storeCommitment(signal);
    }

    // Store question
    if (signal.hasQuestion && signal.question) {
      this.storeQuestion(signal);
    }

    // Check if this signal fulfills any existing commitments
    this.checkCommitmentFulfillment(signal);

    // Check if this signal answers any existing questions
    this.checkQuestionAnswered(signal);
  }

  private storeCommitment(signal: ProcessedSignal): void {
    if (!signal.commitment) return;

    const commitment: Commitment = {
      id: `${signal.id}-commitment`,
      who: signal.commitment.who,
      what: signal.commitment.what,
      when: new Date(signal.commitment.when),
      status: "pending",
      createdAt: new Date(signal.timestamp),
      sourceSignalId: signal.id,
      topic: signal.topic,
    };

    this.memory.commitments.set(commitment.id, commitment);
    logger.debug(
      `Stored commitment: ${commitment.who} will ${commitment.what}`
    );
  }

  private storeQuestion(signal: ProcessedSignal): void {
    if (!signal.question) return;

    const question: Question = {
      id: `${signal.id}-question`,
      asker: signal.question.asker,
      question: signal.question.question,
      askedAt: new Date(signal.timestamp),
      answered: false,
      sourceSignalId: signal.id,
      context: signal.source,
    };

    this.memory.questions.set(question.id, question);
    logger.debug(`Stored question from ${question.asker}`);
  }

  private checkCommitmentFulfillment(signal: ProcessedSignal): void {
    // Don't mark commitments as fulfilled just because we see another signal
    // Only mark as fulfilled if there's explicit evidence of completion
    // For now, we'll be conservative and NOT auto-fulfill commitments
    // This allows the gap detection to work properly
    return;
  }

  private checkQuestionAnswered(signal: ProcessedSignal): void {
    // Don't mark questions as answered just because we see keywords
    // Only mark as answered if there's explicit evidence of an answer
    // For now, we'll be conservative and NOT auto-answer questions
    // This allows the gap detection to work properly
    return;
  }

  private topicsMatch(topic1: string, topic2: string): boolean {
    const t1 = topic1.toLowerCase();
    const t2 = topic2.toLowerCase();
    return t1 === t2 || t1.includes(t2) || t2.includes(t1);
  }

  public getMemory(): OrganizationalMemory {
    return this.memory;
  }

  // For testing: clear memory
  public clearMemory(): void {
    this.memory = {
      commitments: new Map(),
      questions: new Map(),
      events: new Map(),
      lastUpdated: new Date(),
    };
  }
}
