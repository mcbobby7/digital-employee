import { Signal } from "../types";

/**
 * Comprehensive test signals demonstrating various organizational patterns
 * Includes both custom scenarios and Mundane Co. pre-employment study examples
 */
export class TestSignalsProvider {
  public static getTestSignals(): Signal[] {
    // Use relative timestamps for realistic testing
    const now = new Date();
    const daysAgo = (days: number) =>
      new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
    const hoursAgo = (hours: number) =>
      new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();

    return [
      // Signal 1: Sarah makes a commitment 7 days ago
      {
        id: "signal-001",
        source: "email",
        type: "sent",
        content:
          "Hi John, I'll send you the Q4 report by Friday EOD. It will include all the metrics we discussed.",
        actors: ["sarah@company.com", "john@company.com"],
        timestamp: daysAgo(7),
      },

      // Signal 2: John asks a question 5 days ago (never answered)
      {
        id: "signal-002",
        source: "slack",
        type: "message",
        content:
          "Hey team, what's our API rate limit for the new endpoint? Client is asking and needs to know ASAP.",
        actors: ["john@company.com"],
        timestamp: daysAgo(5),
      },

      // Signal 3: Mike commits to update documentation 4 days ago
      {
        id: "signal-003",
        source: "slack",
        type: "message",
        content:
          "I'll update the API documentation by end of day tomorrow. Will include all the new endpoints.",
        actors: ["mike@company.com"],
        timestamp: daysAgo(4),
      },

      // Signal 4: Unanswered question about deployment 3 days ago
      {
        id: "signal-004",
        source: "slack",
        type: "message",
        content:
          "Quick question: does anyone know if we shipped the feature to production yet? Customer is asking.",
        actors: ["developer@company.com"],
        timestamp: daysAgo(3),
      },

      // Signal 5: Alice commits to fix bug by yesterday
      {
        id: "signal-005",
        source: "linear",
        type: "comment",
        content:
          "I'll have this bug fixed and deployed by EOD Wednesday. It's a priority.",
        actors: ["alice@company.com"],
        timestamp: daysAgo(2),
      },

      // Signal 6: Someone asks about Sarah's report (still missing)
      {
        id: "signal-006",
        source: "slack",
        type: "message",
        content:
          "Has anyone seen the Q4 report from Sarah? We need it for the planning meeting tomorrow.",
        actors: ["ceo@company.com"],
        timestamp: hoursAgo(36),
      },

      // Signal 7: Bob commits to code review 30 hours ago
      {
        id: "signal-007",
        source: "slack",
        type: "message",
        content: "I'll review the PR today before lunch, no later than 1pm.",
        actors: ["bob@company.com"],
        timestamp: hoursAgo(30),
      },

      // Signal 8: Technical question unanswered for 60 hours
      {
        id: "signal-008",
        source: "slack",
        type: "message",
        content:
          "How do we handle authentication refresh tokens in the mobile app? Need this to unblock the release.",
        actors: ["mobile-dev@company.com"],
        timestamp: hoursAgo(60),
      },

      // Signal 9: Meeting scheduled (no commitment, just context)
      {
        id: "signal-009",
        source: "calendar",
        type: "meeting",
        content:
          "Q4 Planning Meeting - Discuss report findings and next quarter strategy",
        actors: ["sarah@company.com", "john@company.com", "ceo@company.com"],
        timestamp: hoursAgo(24),
      },

      // Signal 10: Lisa commits to client call follow-up
      {
        id: "signal-010",
        source: "email",
        type: "sent",
        content:
          "I'll send the client the updated proposal by end of week. Will include pricing and timeline.",
        actors: ["lisa@company.com", "client@external.com"],
        timestamp: daysAgo(8),
      },

      // Signal 11: Urgent question about production issue
      {
        id: "signal-011",
        source: "slack",
        type: "message",
        content:
          "URGENT: Is anyone looking at the 500 errors in production? Dashboard shows spike in the last hour.",
        actors: ["ops@company.com"],
        timestamp: hoursAgo(72),
      },

      // Signal 12: Tom commits to database migration
      {
        id: "signal-012",
        source: "slack",
        type: "message",
        content:
          "I'll run the database migration tonight after 11pm. Should take about 2 hours.",
        actors: ["tom@company.com"],
        timestamp: daysAgo(6),
      },

      // Potential issue: missing follow-up after important client meeting
      {
        id: "mundane-001",
        source: "calendar",
        type: "event_completed",
        content: "QBR with BigClient",
        actors: ["sarah@bigclient.com", "jamie@mundane.ai", "alex@mundane.ai"],
        timestamp: "2025-01-17T15:00:00Z", // Friday 3pm
        metadata: { duration: 60 },
      },
      {
        id: "mundane-002",
        source: "email",
        type: "outbound",
        content:
          "Thanks for the great meeting! I'll send over the pricing proposal by EOD Monday.",
        actors: ["jamie@mundane.ai", "sarah@bigclient.com"],
        timestamp: "2025-01-17T16:30:00Z",
      },
      {
        id: "mundane-003",
        source: "crm",
        type: "deal_updated",
        content: "BigClient: Stage changed Negotiation → Contract Sent",
        actors: ["jamie@mundane.ai"],
        timestamp: "2025-01-10T11:00:00Z",
        metadata: { dealSize: 280000 },
      },

      // Potential issue: hiring - offer letter not sent
      {
        id: "mundane-004",
        source: "slack",
        type: "message",
        content:
          "hey @jamie did you ever send that offer letter to the senior eng candidate?",
        actors: ["recruiter@mundane.ai", "jamie@mundane.ai"],
        timestamp: "2025-01-14T16:00:00Z", // Yesterday
        metadata: { channel: "#recruiting" },
      },
      {
        id: "mundane-005",
        source: "slack",
        type: "message",
        content: "bumping on this ^",
        actors: ["recruiter@mundane.ai"],
        timestamp: "2025-01-15T10:00:00Z", // Today, morning
        metadata: { channel: "#recruiting" },
      },

      // Noise (should be filtered out)
      {
        id: "mundane-006",
        source: "slack",
        type: "message",
        content: "anyone want coffee?",
        actors: ["random@mundane.ai"],
        timestamp: "2025-01-15T13:50:00Z",
        metadata: { channel: "#random" },
      },
      {
        id: "mundane-007",
        source: "email",
        type: "inbound",
        content: "Your Figma subscription renews in 7 days.",
        actors: ["billing@figma.com"],
        timestamp: "2025-01-15T08:00:00Z",
      },

      // Potential issue: internal commitment not fulfilled
      {
        id: "mundane-008",
        source: "slack",
        type: "message",
        content: "I'll have the competitive analysis done by EOD Tuesday",
        actors: ["alex@mundane.ai"],
        timestamp: "2025-01-13T09:00:00Z", // Monday
        metadata: { channel: "#sales" },
      },
      {
        id: "mundane-009",
        source: "document",
        type: "last_edited",
        content: "Competitive Analysis Q1",
        actors: ["alex@mundane.ai"],
        timestamp: "2025-01-13T14:00:00Z", // Monday afternoon, not touched since
        metadata: { docType: "google_doc" },
      },

      // Ambiguous: could matter, might not (production issue)
      {
        id: "mundane-010",
        source: "linear",
        type: "issue_created",
        content: "Production error rate spike - investigate",
        actors: ["monitoring@mundane.ai"],
        timestamp: "2025-01-15T02:00:00Z",
        metadata: { priority: "high", status: "backlog" },
      },
      {
        id: "mundane-011",
        source: "slack",
        type: "message",
        content: "saw the alert, looking into it",
        actors: ["eng@mundane.ai"],
        timestamp: "2025-01-15T02:15:00Z",
        metadata: { channel: "#engineering" },
      },

      // CEO context: board meeting with data discrepancy
      {
        id: "mundane-012",
        source: "calendar",
        type: "event_scheduled",
        content: "Board Meeting",
        actors: ["alex@mundane.ai", "board@investor.com"],
        timestamp: "2025-01-20T10:00:00Z", // Monday next week
        metadata: { duration: 120 },
      },
      {
        id: "mundane-013",
        source: "document",
        type: "comment",
        content: "@alex these Q4 numbers don't match finance's version",
        actors: ["cfo@mundane.ai", "alex@mundane.ai"],
        timestamp: "2025-01-14T17:00:00Z",
        metadata: { docName: "Board Deck Draft" },
      },
    ];
  }
}

// Export the test signals directly for convenience
export const testSignals = TestSignalsProvider.getTestSignals();
