# Digital Employee

## What It Does

- **Tracks commitments**: "I'll send you the report by Friday" → Watches to see if it happens
- **Catches unanswered questions**: Questions that sit in Slack for days get flagged
- **Detects overdue work**: When Friday comes and goes without that report
- **Smart analysis**: Uses Claude Sonnet 4 to understand context and filter false positives
- **Takes action**: Sends notifications (currently just logs, but Slack integration ready)

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Set up your API key

```bash
cp .env.example .env
```

Then edit `.env` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
```

### 3. Run it

```bash
npm run dev
```

That's it! It'll process the test signals and show you what it finds.

## How It Works

The system runs through 6 steps:

1. **Process** - Reads signals (emails, Slacks, etc.) and extracts commitments/questions using Claude
2. **Memory** - Stores commitments and questions in organizational memory
3. **Detect** - Finds patterns (overdue commitments, unanswered questions)
4. **Analyze** - Claude validates if these are real issues or false positives
5. **Decide** - Determines what actions to take based on urgency
6. **Execute** - Sends notifications and logs everything

Right now it uses test data, but it's designed to plug into real Slack, email, Linear, etc.

## Running Modes

**Single run** (good for testing, cron jobs):

```bash
npm run dev
```

**Daemon mode** (runs continuously every 5 minutes):

```bash
npm run daemon

# Or customize the interval
INTERVAL_MINUTES=10 npm run daemon
```

## Test Data

The system comes with 25 comprehensive test signals in `src/data/testSignals.ts`:

**Section 1: Custom Scenarios (12 signals)**

- Overdue commitments with dynamic timestamps
- Unanswered questions at various urgency levels
- Different communication channels (Slack, email, Linear, calendar)

**Section 2: Mundane Co. Examples (13 signals)**

Exact scenarios from the pre-employment study:

- **Missing follow-up** after BigClient QBR meeting
- **Hiring gap** - Offer letter not sent despite reminders
- **Unfulfilled commitment** - Competitive analysis promised by Tuesday
- **Board meeting prep** - Data discrepancy in board deck
- **Noise filtering** - Coffee chat and billing emails (correctly ignored)

All signals demonstrate the system's ability to detect patterns, filter noise, and identify real issues.

## Configuration

Edit `src/config/config.ts` to adjust detection thresholds:

```typescript
detection: {
  commitmentOverdueThresholdHours: 2,    // How long before flagging
  questionUnansweredThresholdHours: 48,  // When to flag unanswered questions
  confidenceThreshold: 0.7,              // Minimum confidence to act on
}
```

## What Gets Logged

The system logs everything with clear prefixes:

- `[INFO]` - General flow
- `[ACTION]` - Actions being taken
- `[ERROR]` - When things break
- `[WARN]` - Parsing issues or edge cases

All detected gaps also get saved to `gaps-log.jsonl` for analytics.

## Architecture Decisions

### How does it detect patterns?

The system uses a **two-stage approach**:

1. **Rule-based pattern matching** - Fast detection of obvious gaps (commitments past deadline, questions unanswered for X hours)
2. **LLM validation** - Claude evaluates if detected gaps are real issues or false positives, considering organizational context

This hybrid approach keeps false positives low while catching real issues.

### Why this architecture?

**LangGraph workflow**: Makes the 6-step process explicit and modular. Each node can be developed, tested, and improved independently. Want to add a new detection pattern? Just add a node.

**Two LLM calls**: First extracts structure from messy human communication. Second validates detected gaps with business context. Separating concerns improves accuracy.

**Batch processing**: Simple, testable, and perfect for MVP. Schedule with cron and it catches up on everything since last run. Real-time webhooks can come later when needed.

**Class-based TypeScript**: Every service is a class with clear responsibilities. Makes testing, mocking, and extending straightforward.

### What tradeoffs did we make?

**Latency vs Simplicity**: Chose batch processing over real-time webhooks. Means gaps detected with delay (minutes to hours) but code is simpler and more reliable. Can add webhooks later when needed.

**Memory vs Accuracy**: Store commitments and questions in-memory rather than trying to infer everything on-the-fly via DB. Uses more memory but dramatically improves accuracy.

**Cost vs Coverage**: Two LLM calls per detection cycle. Costs more but filters false positives effectively. Alternative would be more rules, less intelligence.

**Strictness vs Noise**: Disabled auto-fulfillment of commitments. Means more gaps detected but ensures nothing slips through. Better to over-alert than under-alert initially.

### How would we improve it?

**Short term**:

- Add webhook receivers for real-time Slack/Linear updates
- Implement feedback loop (mark gaps as helpful/false positive)
- Add persistence layer (PostgreSQL) for historical tracking
- Build simple web UI for gap review

**Long term**:

- Learn from feedback to improve detection patterns
- Multi-org support with isolated data
- Predictive alerting (warn before deadlines, not just after)
- Natural language queries ("Show me Sarah's overdue commitments")

## Tech Stack

- **TypeScript** - Full type safety
- **LangGraph** - Workflow orchestration
- **Claude Sonnet 4** - Natural language understanding
- **Node.js** - Runtime

## Development

```bash
# Run with hot reload
npm run dev

# Build for production
npm run build

# Run built version
npm start

# Run in daemon mode
npm run daemon
```
