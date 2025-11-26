import { StateGraph } from "@langchain/langgraph";
import { GraphState } from "../types";
import { SignalProcessor } from "../services/signalProcessor";
import { MemoryManager } from "../services/memoryManager";
import { PatternDetector } from "../services/patternDetector";
import { LLMAnalyzer } from "../services/llmAnalyzer";
import { ActionDecider } from "../services/actionDecider";
import { ActionExecutor } from "../services/actionExecutor";
import { logger } from "../utils/logger";

export class WorkflowManager {
  private signalProcessor: SignalProcessor;
  private memoryManager: MemoryManager;
  private patternDetector: PatternDetector;
  private llmAnalyzer: LLMAnalyzer;
  private actionDecider: ActionDecider;
  private actionExecutor: ActionExecutor;

  constructor() {
    // Initialize all services
    this.signalProcessor = new SignalProcessor();
    this.memoryManager = new MemoryManager();
    this.patternDetector = new PatternDetector();
    this.llmAnalyzer = new LLMAnalyzer();
    this.actionDecider = new ActionDecider();
    this.actionExecutor = new ActionExecutor();
  }

  // Node functions
  private async processSignalsNode(
    state: GraphState
  ): Promise<Partial<GraphState>> {
    logger.info("NODE 1: Processing signals...");
    const processedSignals = await this.signalProcessor.processSignals(
      state.rawSignals
    );
    return { processedSignals };
  }

  private async updateMemoryNode(
    state: GraphState
  ): Promise<Partial<GraphState>> {
    logger.info("NODE 2: Updating memory...");
    const memory = this.memoryManager.updateMemory(state.processedSignals);
    return { memory };
  }

  private async detectPatternsNode(
    state: GraphState
  ): Promise<Partial<GraphState>> {
    logger.info("NODE 3: Detecting patterns...");
    const detectedGaps = this.patternDetector.detectGaps(state.memory);
    return { detectedGaps };
  }

  private async analyzeLLMNode(
    state: GraphState
  ): Promise<Partial<GraphState>> {
    logger.info("NODE 4: Analyzing with LLM...");
    const analyzedGaps = await this.llmAnalyzer.analyzeGaps(
      state.detectedGaps,
      state.memory
    );
    return { analyzedGaps };
  }

  private async decideActionsNode(
    state: GraphState
  ): Promise<Partial<GraphState>> {
    logger.info("NODE 5: Deciding actions...");
    const actions = this.actionDecider.decideActions(state.analyzedGaps);
    return { actions };
  }

  private async executeActionsNode(
    state: GraphState
  ): Promise<Partial<GraphState>> {
    logger.info("NODE 6: Executing actions...");
    const executionResults = await this.actionExecutor.executeActions(
      state.actions
    );
    return { executionResults };
  }

  // Build and return the compiled workflow
  public createWorkflow() {
    const workflow = new StateGraph<GraphState>({
      channels: {
        rawSignals: {
          value: (prev: any, next: any) => next ?? prev ?? [],
        },
        processedSignals: {
          value: (prev: any, next: any) => next ?? prev ?? [],
        },
        memory: {
          value: (prev: any, next: any) =>
            next ??
            prev ?? {
              commitments: new Map(),
              questions: new Map(),
              events: new Map(),
              lastUpdated: new Date(),
            },
        },
        detectedGaps: {
          value: (prev: any, next: any) => next ?? prev ?? [],
        },
        analyzedGaps: {
          value: (prev: any, next: any) => next ?? prev ?? [],
        },
        actions: {
          value: (prev: any, next: any) => next ?? prev ?? [],
        },
        executionResults: {
          value: (prev: any, next: any) => next ?? prev ?? [],
        },
      },
    });

    // Add nodes with bound methods
    workflow.addNode("process", this.processSignalsNode.bind(this));
    workflow.addNode("updateMemory", this.updateMemoryNode.bind(this));
    workflow.addNode("detectPatterns", this.detectPatternsNode.bind(this));
    workflow.addNode("analyzeLLM", this.analyzeLLMNode.bind(this));
    workflow.addNode("decide", this.decideActionsNode.bind(this));
    workflow.addNode("execute", this.executeActionsNode.bind(this));

    // Add edges
    workflow.addEdge("__start__", "process");
    workflow.addEdge("process", "updateMemory");
    workflow.addEdge("updateMemory", "detectPatterns");
    workflow.addEdge("detectPatterns", "analyzeLLM");
    workflow.addEdge("analyzeLLM", "decide");
    workflow.addEdge("decide", "execute");
    workflow.addEdge("execute", "__end__");

    return workflow.compile();
  }
}

// Export factory function
export function createWorkflow() {
  const manager = new WorkflowManager();
  return manager.createWorkflow();
}
