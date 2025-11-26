import Anthropic from "@anthropic-ai/sdk";
import { Signal, ProcessedSignal } from "../types";
import { config } from "../config/config";
import { logger } from "../utils/logger";
import { DateHelpers } from "../utils/dateHelpers";

export class SignalProcessor {
  private anthropic: Anthropic;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: config.anthropic.apiKey,
    });
  }

  public async processSignal(signal: Signal): Promise<ProcessedSignal> {
    logger.debug("Processing signal", signal.id);

    try {
      const prompt = this.buildAnalysisPrompt(signal);

      const message = await this.anthropic.messages.create({
        model: config.anthropic.model,
        max_tokens: 1000,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

      const responseText =
        message.content[0].type === "text" ? message.content[0].text : "";

      // Parse JSON response
      const analysis = this.parseAnalysis(responseText);

      // Build processed signal
      const processed: ProcessedSignal = {
        ...signal,
        hasCommitment: analysis.hasCommitment,
        hasQuestion: analysis.hasQuestion,
        hasDeadline: analysis.hasDeadline,
        topic: analysis.topic || "unknown",
      };

      if (analysis.hasCommitment && analysis.commitment) {
        // Parse fuzzy date from natural language
        const whenDate = DateHelpers.parseFuzzyDate(
          analysis.commitment.when,
          new Date(signal.timestamp)
        );

        if (!whenDate || isNaN(whenDate.getTime())) {
          logger.warn(
            `Failed to parse date from: "${analysis.commitment.when}" for signal ${signal.id}`
          );
          // Skip this commitment if we can't parse the date
          processed.hasCommitment = false;
        } else {
          processed.commitment = {
            who: analysis.commitment.who || signal.actors[0] || "unknown",
            what: analysis.commitment.what,
            when: whenDate.toISOString(),
          };
        }
      }

      if (analysis.hasQuestion && analysis.question) {
        processed.question = {
          asker: signal.actors[0] || "unknown",
          question: analysis.question.question,
        };
      }

      if (analysis.hasDeadline && analysis.deadline) {
        processed.deadline = {
          date: analysis.deadline.date,
          description: analysis.deadline.description,
        };
      }

      logger.info(`Processed signal ${signal.id}: ${processed.topic}`);
      return processed;
    } catch (error) {
      logger.error("Error processing signal", error);

      // Return minimal processed signal on error
      return {
        ...signal,
        hasCommitment: false,
        hasQuestion: false,
        hasDeadline: false,
        topic: "unknown",
      };
    }
  }

  public async processSignals(signals: Signal[]): Promise<ProcessedSignal[]> {
    const results: ProcessedSignal[] = [];

    for (const signal of signals) {
      const processed = await this.processSignal(signal);
      results.push(processed);
    }

    return results;
  }

  private buildAnalysisPrompt(signal: Signal): string {
    return `Analyze this ${
      signal.source
    } message and extract structured information.

MESSAGE CONTENT:
"${signal.content}"

ACTORS: ${signal.actors.join(", ")}
TIMESTAMP: ${signal.timestamp}

Extract the following information:

1. COMMITMENT: Is someone making a commitment/promise to do something?
   - Look for: "I'll...", "I will...", "I'm going to...", "I'll send...", "I'll have it by..."
   
2. QUESTION: Is someone asking a question that needs an answer?
   - Look for: "?", "Can you...", "Do you know...", "What is...", "How do I..."
   
3. DEADLINE: Is a deadline or due date mentioned?
   - Look for: "by Friday", "due tomorrow", "deadline is...", "EOD", "end of week"
   
4. TOPIC: What is the main subject/project/task being discussed?

IMPORTANT - Date Formatting Rules:
- For commitment "when" field: Return natural language like "Friday EOD", "tomorrow", "end of day", "by 1pm"
- Do NOT attempt to create ISO date strings
- Do NOT attempt to calculate specific dates
- Just extract the deadline phrase AS-IS from the message
- If no deadline mentioned, use "unspecified"

Return ONLY valid JSON in this exact format (no other text):
{
  "hasCommitment": boolean,
  "commitment": {
    "who": "person making commitment",
    "what": "description of what they'll do",
    "when": "deadline phrase as it appears in message (e.g. 'Friday EOD', 'tomorrow', 'end of week')"
  } OR null,
  "hasQuestion": boolean,
  "question": {
    "asker": "person asking",
    "question": "the question text"
  } OR null,
  "hasDeadline": boolean,
  "deadline": {
    "date": "deadline phrase from message",
    "description": "what's due"
  } OR null,
  "topic": "main subject (1-3 words)"
}`;
  }

  private parseAnalysis(text: string): any {
    try {
      // Remove markdown code blocks if present
      const cleaned = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();

      return JSON.parse(cleaned);
    } catch (error) {
      logger.warn("Failed to parse LLM response as JSON", text);
      return {
        hasCommitment: false,
        hasQuestion: false,
        hasDeadline: false,
        topic: "unknown",
      };
    }
  }
}
