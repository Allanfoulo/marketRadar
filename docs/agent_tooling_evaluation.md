# Agent Tooling Evaluation: Building marketRader

**Date:** 2026-04-20
**Purpose:** Evaluate whether to use Cursor's PI Agent (agentic coding) or build with existing Mastra runtime

---

## 1. What marketRader Does

### Core Problem It Solves
A market intelligence platform that:
1. Collects posts/complaints from sources (Reddit, HelloPeter, X/Twitter)
2. Filters by sentiment, volume, recency, source platform, keyword cluster
3. Clusters complaints into themes (e.g., "multiple banks complaining about same thing" → banking sector problem)
4. Categorizes by industry/market
5. Sizes the opportunity (is the market big enough to attack?)
6. Generates solutions (simple or drastic ways to solve the problem)
7. Tracks source platforms to reach back and inform complainers about solutions

### User's Mental Model

| Concept | Definition |
|---------|------------|
| **Insight** | Something noticed by observing frequency/patterns (e.g., "15 posts about card fees") |
| **Opportunity** | Ways to solve the identified problem (simple or drastic solutions) |

### Key KPIs for Filtering
- **Sentiment** — Only negative/urgent complaints
- **Volume/Frequency** — Cluster size (100+ complaints = serious issue)
- **Recency** — Last 24h or 7 days
- **Source Platform** — Reddit, HelloPeter, X (to go back to users with solutions)
- **Keyword Cluster** — Group into themes → identify market size

### Level of Synthesis Needed
**Level 3** — Multi-step reasoning:
- Cluster posts by keyword/theme
- Classify by industry/market
- Size the opportunity (volume + revenue potential)
- Generate actionable solutions

---

## 2. The Architecture Overwhelm Problem

### What Was Built (Current State)
- Full Mastra AI agent runtime with multi-agent orchestration
- Market Intelligence supervisor + 6 specialist agents
- Contract Review harness (separate)
- Phase state machine with pause/resume/cancel
- Clean Architecture (domain/application/presentation)
- Convex backend (in-progress migration)
- UI: Dashboard, Watchlists, Insights, Opportunities, /agents page

### User's Concerns
1. **Never tested anything** — No working end-to-end run yet
2. **No data connections** — Not connected to Reddit, X, HelloPeter, RSS feeds
3. **Too many moving parts** — Can't debug when something breaks
4. **Fear of "sledge hammer to crack a walnut"** — Architecture feels like overkill for the actual need

### What Actually Works
- The AI execution engine (Mastra)
- Multi-step chain with observability
- Phase orchestration

### What's Missing
- Data ingestion layer (nothing connected → no fuel in the engine)
- One working pipeline proof

---

## 3. Proposed Simplified Approach

### Philosophy
Build minimum to get one working pipeline → build on top.

### Phase 1: Get data flowing
- One RSS feed connector (simplest start)
- Simple filter by volume
- Show raw posts in UI

### Phase 2: Get one synthesis working
- Cluster posts by keyword (simple LLM call)
- One "Insight" card from cluster
- See chain output in UI

### Phase 3: Full pipeline
- Add more sources
- Add all filters
- Full multi-step chain

---

## 4. Multi-Agent Building Approach

### User's Goal
Prove that **a team of AI agents can build a working product**, not just one agent doing everything.

### Proposed Team Structure (for development)

| Role | Responsibility |
|------|--------------|
| **Architect** | Analyzes requirements → passes to parallel work |
| **Frontend Developer** | Builds UI components (React) |
| **Backend Developer** | Builds API/integration, data connectors |
| **Reviewer** | Reviews each piece |
| **Tester** | Verifies features work |
| **Human** | Approval checkpoints |

### Workflow
1. Architect creates spec → passes to FE + BE (parallel)
2. FE and BE work in parallel
3. Each gets reviewed
4. Human approves
5. Integration phase (FE + BE connect)
6. Testing

### Tooling Under Evaluation

| Option | Description |
|--------|-------------|
| **Cursor PI Agent** | Use Cursor IDE's built-in agentic coding capabilities |
| **Mastra** | Use the existing Mastra runtime in the project (already installed) |
| **Current (OpenCode)** | What's currently being used (user feels it's not good enough) |

---

## 5. Key Questions for Evaluation

### Q1: Should we use Cursor's PI Agent for building?
- **Pro:** Dedicated agentic coding tool, designed for multi-file editing, good at context
- **Con:** Would need to learn a new tool if not already using Cursor

### Q2: Should we build our own agent team using Mastra?
- **Pro:** Already in the project, can customize for domain, proves the runtime works
- **Con:** Reinventing what Cursor does out of the box

### Q3: What's the first "proof run" deliverable?
- **Option A:** Just data ingestion (connect to one source, show posts in UI)
- **Option B:** One full pipeline (collect → filter → insight)

---

## 6. Summary for Evaluation Agent

Use this document to evaluate tooling options:

1. **Current state:** marketRader has Mastra but no data connections
2. **Goal:** Build working product using multi-agent teams
3. **Tooling options:** Cursor PI Agent, Mastra, or continue with current
4. **Proposed workflow:** Architect → FE/BE parallel → Review → Human approve → Integration → Test

Read the conversation above and provide recommendation:
- Which tooling is best for this use case?
- What's the simplest first deliverable to prove it works?
- How should the multi-agent team communicate?

---

## 7. Architecture Context (from code)

```
marketRader/
├── src/
│   ├── domain/           # Entities, value objects
│   ├── application/     # Use cases, ports, adapters
│   │   ├── harness/    # Harness definitions
│   │   └── adapters/   # Mastra, in-memory repos
│   ├── presentation/   # React pages, components
│   ├── mastra/         # Agent definitions
│   └── convex/         # Backend (in migration)
├── package.json        # Vite + React + Mastra
└── docs/              # Design docs
```

**Tech stack:**
- Frontend: Vite + React + React Router
- AI Runtime: Mastra
- Backend: Convex (in progress migration from Next.js)
- Styling: Tailwind CSS