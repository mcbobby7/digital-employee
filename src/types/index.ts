// ============================================================================
// SIGNAL TYPES
// ============================================================================

export interface Signal {
  id: string;
  source: "email" | "calendar" | "slack" | "document" | "crm" | "linear";
  type: string; // e.g., 'message', 'meeting', 'task_created'
  content: string; // The actual text/data
  actors: string[]; // People involved (emails)
  timestamp: string; // ISO 8601 format
  metadata?: Record<string, any>; // Additional context
}

export interface ProcessedSignal extends Signal {
  // Extracted information from LLM
  hasCommitment: boolean;
  commitment?: {
    who: string;
    what: string;
    when: string; // ISO 8601
  };
  hasQuestion: boolean;
  question?: {
    asker: string;
    question: string;
  };
  hasDeadline: boolean;
  deadline?: {
    date: string;
    description: string;
  };
  topic: string; // Main subject/project
  urgency?: "low" | "medium" | "high" | "critical";
}

// ============================================================================
// MEMORY TYPES
// ============================================================================

export interface Commitment {
  id: string;
  who: string; // Person who made commitment
  what: string; // What they committed to
  when: Date; // Deadline
  status: "pending" | "fulfilled" | "overdue";
  createdAt: Date;
  fulfilledAt?: Date;
  sourceSignalId: string;
  topic: string;
}

export interface Question {
  id: string;
  asker: string;
  question: string;
  askedAt: Date;
  answered: boolean;
  answeredAt?: Date;
  sourceSignalId: string;
  context: string; // Where was it asked (channel, etc.)
}

export interface Event {
  id: string;
  type: string; // 'meeting', 'deadline', etc.
  title: string;
  date: Date;
  participants: string[];
  requiresFollowup: boolean;
  followupCompleted: boolean;
  sourceSignalId: string;
}

export interface OrganizationalMemory {
  commitments: Map<string, Commitment>;
  questions: Map<string, Question>;
  events: Map<string, Event>;
  lastUpdated: Date;
}

// ============================================================================
// GAP DETECTION TYPES
// ============================================================================

export interface Gap {
  type:
    | "unfulfilled_commitment"
    | "unanswered_question"
    | "missing_followup"
    | "coordination_gap";
  severity: "low" | "medium" | "high" | "critical";
  detectedAt: Date;
  data: any; // Type-specific data
  sourceId: string; // ID of related entity
}

export interface AnalyzedGap extends Gap {
  isRealIssue: boolean;
  confidence: number; // 0-1
  reasoning: string;
  businessImpact: string;
  suggestedAction: {
    who: string;
    what: string;
    urgency: "low" | "medium" | "high" | "critical";
  };
}

// ============================================================================
// ACTION TYPES
// ============================================================================

export interface Action {
  type: "notify" | "create_task" | "log";
  platform?: "slack" | "linear";
  data: any;
}

export interface NotifyAction extends Action {
  type: "notify";
  platform: "slack";
  data: {
    channel?: string;
    recipient?: string;
    isDM: boolean;
    message: string;
    buttons?: Array<{
      label: string;
      action: string;
    }>;
  };
}

export interface CreateTaskAction extends Action {
  type: "create_task";
  platform: "linear";
  data: {
    title: string;
    description: string;
    assignee: string;
    priority: number;
    labels: string[];
  };
}

export interface LogAction extends Action {
  type: "log";
  data: {
    gap: AnalyzedGap;
    timestamp: Date;
  };
}

// ============================================================================
// LANGGRAPH STATE
// ============================================================================

export interface GraphState {
  rawSignals: Signal[];
  processedSignals: ProcessedSignal[];
  memory: OrganizationalMemory;
  detectedGaps: Gap[];
  analyzedGaps: AnalyzedGap[];
  actions: Action[];
  executionResults: Array<{
    action: Action;
    status: "success" | "failed";
    error?: string;
    result?: any;
  }>;
}

// ============================================================================
// CONFIGURATION
// ============================================================================

export interface Config {
  anthropic: {
    apiKey: string;
    model: string;
  };
  slack?: {
    botToken: string;
    signingSecret: string;
  };
  linear?: {
    apiKey: string;
    teamId: string;
  };
  detection: {
    commitmentOverdueThresholdHours: number;
    questionUnansweredThresholdHours: number;
    confidenceThreshold: number;
  };
  logging: {
    level: "debug" | "info" | "warn" | "error";
  };
}
