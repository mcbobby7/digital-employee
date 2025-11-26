import Anthropic from "@anthropic-ai/sdk";
import { Gap, AnalyzedGap, OrganizationalMemory } from "../types";
import { config } from "../config/config";
import { logger } from "../utils/logger";

export class LLMAnalyzer {
  private anthropic: Anthropic;

  constructor() {
    this.anthropic = new Anthropic({
      apiKey: config.anthropic.apiKey,
    });
  }

  public async analyzeGaps(
    gaps: Gap[],
    memory: OrganizationalMemory
  ): Promise<AnalyzedGap[]> {
    if (gaps.length === 0) {
      return [];
    }

    logger.info(`Analyzing ${gaps.length} gaps with LLM`);

    try {
      const prompt = this.buildAnalysisPrompt(gaps, memory);

      const message = await this.anthropic.messages.create({
        model: config.anthropic.model,
        max_tokens: 3000,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      });

      const responseText =
        message.content[0].type === "text" ? message.content[0].text : "";

      const analysis = this.parseAnalysis(responseText);

      // Merge analysis with original gaps
      const analyzed = gaps.map((gap, idx) => {
        const llmResult = analysis[idx] || {
          isRealIssue: false,
          confidence: 0,
          reasoning: "No analysis available",
          businessImpact: "Unknown",
          suggestedAction: {
            who: "unknown",
            what: "Review manually",
            urgency: "low",
          },
        };

        return {
          ...gap,
          ...llmResult,
        } as AnalyzedGap;
      });

      // Filter by confidence threshold
      const highConfidence = analyzed.filter(
        (g) =>
          g.isRealIssue && g.confidence >= config.detection.confidenceThreshold
      );

      logger.info(
        `${highConfidence.length}/${gaps.length} gaps passed confidence threshold`
      );
      return highConfidence;
    } catch (error) {
      logger.error("Error analyzing gaps with LLM", error);
      return [];
    }
  }

  private buildAnalysisPrompt(
    gaps: Gap[],
    memory: OrganizationalMemory
  ): string {
    const memoryContext = this.summarizeMemory(memory);

    return `You are a digital employee monitoring organizational work patterns.

ORGANIZATIONAL CONTEXT:
${memoryContext}

DETECTED PATTERNS:
${JSON.stringify(gaps, null, 2)}

For EACH detected pattern, analyze:

1. IS THIS A FALSE POSITIVE?
   - Was the commitment likely cancelled or moved?
   - Was the question potentially answered elsewhere?
   - Is there missing context that explains this?

2. WHAT'S THE BUSINESS IMPACT?
   - Who is affected?
   - What might be blocked?
   - How urgent is this really?

3. WHAT ACTION IS NEEDED?
   - Who should handle it?
   - What specifically should they do?
   - How urgent is it?

Return ONLY a valid JSON array (no other text):
[
  {
    "gapId": 0,
    "isRealIssue": boolean,
    "confidence": 0.0-1.0,
    "reasoning": "brief explanation",
    "businessImpact": "description of impact",
    "suggestedAction": {
      "who": "email address",
      "what": "specific action",
      "urgency": "low|medium|high|critical"
    }
  }
]

Return one analysis object for each gap in the same order.`;
  }

  private summarizeMemory(memory: OrganizationalMemory): string {
    const summary = {
      totalCommitments: memory.commitments.size,
      pendingCommitments: Array.from(memory.commitments.values()).filter(
        (c) => c.status === "pending"
      ).length,
      totalQuestions: memory.questions.size,
      unansweredQuestions: Array.from(memory.questions.values()).filter(
        (q) => !q.answered
      ).length,
    };

    return JSON.stringify(summary, null, 2);
  }

  private parseAnalysis(text: string): any[] {
    try {
      const cleaned = text
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);
      return Array.isArray(parsed) ? parsed : [parsed];
    } catch (error) {
      logger.warn("Failed to parse LLM analysis", text);
      return [];
    }
  }
}
