# Clean Architecture + Vite Migration + Agent Harness Integration

**Date:** 2026-04-05
**Status:** Approved for Implementation

## Overview

Migrate marketRader from Next.js 16 to Vite + React while restructuring the codebase according to Clean Architecture principles and integrating the Agent Harness system for autonomous market intelligence investigations. The Convex backend remains unchanged for existing functionality; new harness capabilities extend it.

**Core Principle:** Dependencies always point inward. Domain entities know nothing about React, Vite, Convex, or LLM providers.

---

## Architecture Layers

```
┌─────────────────────────────────────────────────────────┐
│  Layer 4: Frameworks & Drivers                          │
│  Vite, React, React Router, Tailwind, SSE Client         │
├─────────────────────────────────────────────────────────┤
│  Layer 3: Interface Adapters                            │
│  Controllers, Presenters, Repository Implementations     │
│  Convex Repositories, SSE Event Handlers                 │
├─────────────────────────────────────────────────────────┤
│  Layer 2: Use Cases (Application Business Rules)        │
│  Market Intelligence, Harness Engine, Planning,          │
│  Workspace, Delegation, Contract Review                  │
├─────────────────────────────────────────────────────────┤
│  Layer 1: Entities (Enterprise Business Rules)          │
│  Watchlist, Insight, Post, Opportunity, Theme, Report,   │
│  AgentSession, HarnessRun, WorkspaceFile, AgentTodo,     │
│  Contract, HarnessPhase                                  │
└─────────────────────────────────────────────────────────┘
```

---

## Layer 1: Domain (Entities)

Pure TypeScript. No framework imports. Contains enterprise business rules.

### Core Entities

| Entity | Purpose | Key Rules |
|--------|---------|-----------|
| `Watchlist` | Monitored keyword sets with source routing | Requires ≥1 keyword, ≥1 source |
| `Insight` | AI-analyzed post with sentiment and score | Must have valid sentiment, associated post |
| `Post` | Social media content with platform metadata | Non-empty content, valid platform |
| `Opportunity` | Business opportunity from theme analysis | Score 0-10, valid signal strength |
| `Theme` | Aggregated topic with trend direction | Valid trend enum, mention count ≥0 |
| `User` | Tenant with role and access controls | Valid role enum, unique tenant ID |
| `AgentSession` | Deep mode investigation context | One active session per thread, owns workspace |
| `HarnessRun` | Harness execution state machine | One active run per thread, sequential phases only |
| `HarnessPhase` | Single phase definition and result | Valid phase type, sequential execution |
| `WorkspaceFile` | Virtual filesystem artifact | Unique (sessionId, path), max 1MB text |
| `AgentTodo` | Per-session planning item | Position-ordered, valid status enum |
| `Contract` | Contract document for review | Valid file type (DOCX/PDF), associated session |
| `Report` | Generated analysis report | Associated with session, valid period |

### Value Objects

| Value Object | Purpose | Validation |
|--------------|---------|------------|
| `Sentiment` | NEGATIVE, NEUTRAL, POSITIVE | Enum validation |
| `OpportunityScore` | Signal strength score | Number 0-10 |
| `Platform` | REDDIT, HELLOPETER, X_PLATFORM | Enum validation |
| `PhaseType` | programmatic, llm_single, llm_agent, llm_batch_agents, llm_human_input | Enum validation |
| `HarnessStatus` | pending, running, paused, completed, failed | Enum validation |
| `TodoStatus` | pending, in_progress, completed | Enum validation |
| `AgentStatus` | working, waiting_for_user, complete, error | Enum validation |
| `FileSource` | agent, sandbox, upload | Enum validation |
| `RiskLevel` | GREEN, YELLOW, RED | Enum validation |

### Domain Exceptions

| Exception | When Thrown |
|-----------|-------------|
| `InvalidOpportunityScoreError` | Score outside 0-10 range |
| `InvalidPhaseTransitionError` | Attempting to skip or reorder phases |
| `DuplicateHarnessRunError` | Starting harness when one is already active |
| `WorkspaceFileNotFoundError` | Reading non-existent workspace file |
| `InvalidPathTraversalError` | Path contains `..` or starts with `/` |
| `MaxDeepRoundsExceededError` | Agent loop exceeds MAX_DEEP_ROUNDS |
| `PhaseTimeoutError` | Phase execution exceeds configured timeout |

---

## Layer 2: Application (Use Cases)

Orchestrate entities through repository interfaces. Framework independent.

### Use Case Groups

#### Market Intelligence (existing functionality)

| Use Case | Purpose |
|----------|---------|
| `FetchWatchlists` | Get all watchlists for tenant |
| `CreateWatchlist` | Create new watchlist with keywords/sources |
| `UpdateWatchlist` | Modify existing watchlist |
| `DeleteWatchlist` | Remove watchlist |
| `FetchInsights` | Get intelligence feed |
| `FilterInsights` | Filter by sentiment/industry/score |
| `FetchInsightDetail` | Get single insight with full context |
| `FetchOpportunities` | Get discovered opportunities |
| `RankOpportunities` | Sort by score, signal strength, recency |
| `FetchPosts` | Get posts for watchlist |
| `FetchMetrics` | Get dashboard metrics (7d trends) |
| `FetchTrendData` | Get sentiment timeline data |

#### Harness Engine

| Use Case | Purpose |
|----------|---------|
| `StartDeepMode` | Activate deep mode investigation for opportunity/insight |
| `ExecuteHarnessPhase` | Drive single phase execution |
| `AdvanceHarnessPhase` | Validate and move to next phase |
| `PauseForHumanInput` | Mid-harness user clarification |
| `ResumeHarness` | Continue after user input |
| `CancelHarnessRun` | Stop harness execution, persist partial results |
| `TriggerHarness` | Gatekeeper validation + harness start |
| `GenerateHarnessSummary` | Post-harness conversational summary |
| `RegisterHarnessType` | Add new harness workflow to registry |

#### Planning System

| Use Case | Purpose |
|----------|---------|
| `WriteTodos` | Replace full todo list (full-replacement pattern) |
| `ReadTodos` | Get current todo list for session |
| `UpdateTodoStatus` | Mark todo as in_progress/completed |

#### Workspace

| Use Case | Purpose |
|----------|---------|
| `WriteWorkspaceFile` | Create/overwrite workspace file |
| `ReadWorkspaceFile` | Read workspace file content |
| `EditWorkspaceFile` | Exact string replacement edit |
| `ListWorkspaceFiles` | List all files in workspace |
| `UploadFile` | Upload document (DOCX/PDF) to workspace |

#### Delegation

| Use Case | Purpose |
|----------|---------|
| `DelegateTask` | Spawn sub-agent with isolated context |
| `AskUserClarification` | Pause execution, ask user question |

#### Contract Review (First Domain Harness)

| Use Case | Purpose | Phase |
|----------|---------|-------|
| `ClassifyContract` | Classify contract type, parties, dates, law | Phase 2 |
| `GatherReviewContext` | Collect user context about their position | Phase 3 |
| `LoadPlaybookContext` | RAG search for relevant playbook materials | Phase 4 |
| `ExtractClauses` | Extract all distinct clauses from contract | Phase 5 |
| `AnalyzeClauseRisk` | Batch parallel risk analysis per clause | Phase 6 |
| `GenerateRedlines` | Generate redline markup for YELLOW/RED clauses | Phase 7 |
| `GenerateExecutiveSummary` | Produce summary + DOCX report | Phase 8 |

### Use Case Rules

- Each use case is a class with `execute(inputDTO): outputDTO`
- Depends on repository interfaces (ports), never implementations
- No HTTP, no Convex, no React, no LLM imports
- Input/Output via DTOs only
- Testable with in-memory repository implementations

---

## Layer 3: Interface Adapters

### Ports (Interfaces) in `application/ports/`

#### Repository Interfaces

| Interface | Methods |
|-----------|---------|
| `IWatchlistRepository` | findAll, findById, create, update, delete |
| `IInsightRepository` | findAll, findById, filterBy, findByPost |
| `IPostRepository` | findAll, findById, findByWatchlist, findByPlatform |
| `IOpportunityRepository` | findAll, findById, findByTheme, rankByScore |
| `IThemeRepository` | findAll, findById, findByTrend |
| `IUserRepository` | findByTenant, create, update |
| `IAgentSessionRepository` | findById, create, update, findActiveByThread |
| `IHarnessRunRepository` | findById, create, update, findActiveByThread, savePhaseResult |
| `IWorkspaceFileRepository` | findBySession, findByPath, create, update, delete |
| `IAgentTodoRepository` | findBySession, writeAll, readAll, updateStatus |
| `IContractRepository` | findById, create, update, findBySession |
| `IReportRepository` | findById, create, findBySession |

#### Service Interfaces

| Interface | Methods |
|-----------|---------|
| `ILLMService` | complete(prompt, options), completeStructured(prompt, schema) |
| `ISSEService` | emit(event, data), stream(threadId) |
| `IFileStorageService` | upload(file, path), download(path), delete(path) |
| `ITextExtractionService` | extractDOCX(file), extractPDF(file) |
| `IDocxGenerationService` | generateReport(data) |
| `ISandboxService` | execute(code, timeout) |

### Implementations in `infrastructure/`

| Implementation | Port | Technology |
|----------------|------|------------|
| `ConvexWatchlistRepository` | IWatchlistRepository | Convex queries/mutations |
| `ConvexInsightRepository` | IInsightRepository | Convex queries/mutations |
| `ConvexPostRepository` | IPostRepository | Convex queries/mutations |
| `ConvexOpportunityRepository` | IOpportunityRepository | Convex queries/mutations |
| `ConvexAgentSessionRepository` | IAgentSessionRepository | Convex queries/mutations |
| `ConvexHarnessRunRepository` | IHarnessRunRepository | Convex queries/mutations |
| `ConvexWorkspaceFileRepository` | IWorkspaceFileRepository | Convex + Supabase Storage |
| `ConvexAgentTodoRepository` | IAgentTodoRepository | Convex queries/mutations |
| `OpenRouterLLMService` | ILLMService | OpenRouter API (Llama 3) |
| `SSEEventService` | ISSEService | Server-Sent Events |
| `SupabaseFileStorageService` | IFileStorageService | Supabase Storage |
| `PythonDocxExtractionService` | ITextExtractionService | python-docx |
| `PyPDF2ExtractionService` | ITextExtractionService | PyPDF2 |
| `PythonDocxGenerationService` | IDocxGenerationService | python-docx |
| `InMemoryWatchlistRepository` | IWatchlistRepository | Map (for testing) |
| `InMemoryHarnessRunRepository` | IHarnessRunRepository | Map (for testing) |

---

## Layer 4: Frameworks & Drivers

### Vite + React + React Router + Tailwind CSS

- React components are thin presentation layers
- Custom hooks call use cases, not repositories directly
- Pages compose components, contain no business logic
- React Router handles client-side navigation
- Tailwind CSS v4 for styling
- SSE client for real-time harness events

### Presentation Structure

```
presentation/
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx              # Navigation with harness sections
│   │   └── AppLayout.tsx            # Layout wrapper with panels
│   ├── dashboard/
│   │   ├── MetricCard.tsx           # Reusable metric display
│   │   ├── TrendChart.tsx           # Sentiment timeline (placeholder → Recharts)
│   │   └── OpportunityList.tsx      # Top signals list
│   ├── watchlists/
│   │   ├── WatchlistTable.tsx       # Watchlist data table
│   │   └── WatchlistForm.tsx        # Create/edit watchlist
│   ├── insights/
│   │   └── InsightCard.tsx          # Insight feed card
│   ├── agents/
│   │   ├── DeepModeToggle.tsx       # Per-message deep mode activation
│   │   ├── PlanPanel.tsx            # Todo list with lock indicator
│   │   ├── WorkspacePanel.tsx       # File browser
│   │   ├── PhaseProgress.tsx        # Harness phase progress tracker
│   │   ├── AgentStatusIndicator.tsx # Working/waiting/complete/error
│   │   ├── SubAgentIndicator.tsx    # Active sub-agents display
│   │   ├── FileUploadButton.tsx     # Document upload
│   │   └── FileViewer.tsx           # Text viewer / binary download
│   ├── contracts/
│   │   ├── ContractUploader.tsx     # DOCX/PDF upload
│   │   ├── RiskBadge.tsx            # GREEN/YELLOW/RED indicator
│   │   ├── RedlineDisplay.tsx       # Redline markup viewer
│   │   └── ReportDownload.tsx       # DOCX report download
│   └── shared/
│       ├── StatusBadge.tsx          # Reusable status indicator
│       ├── ScoreIndicator.tsx       # Score visualization
│       └── LoadingSpinner.tsx       # Loading state
│
├── pages/
│   ├── DashboardPage.tsx            # Dashboard view
│   ├── WatchlistsPage.tsx           # Watchlist manager
│   ├── InsightsPage.tsx             # Intelligence feed
│   ├── OpportunitiesPage.tsx        # Opportunity discovery
│   ├── AgentsPage.tsx               # Agent workspace + harness list
│   ├── AgentSessionPage.tsx         # Active investigation session
│   ├── ContractsPage.tsx            # Contract review workspace
│   ├── ContractReviewPage.tsx       # Active contract review harness
│   └── SettingsPage.tsx             # Settings
│
├── hooks/
│   ├── useWatchlists.ts             # Watchlist CRUD
│   ├── useInsights.ts               # Insight operations
│   ├── useOpportunities.ts          # Opportunity operations
│   ├── useDashboard.ts              # Dashboard metrics
│   ├── useDeepMode.ts               # Deep mode state management
│   ├── useHarness.ts                # Harness execution control
│   ├── useWorkspace.ts              # Workspace file operations
│   ├── useAgentTodos.ts             # Planning system
│   ├── useSSE.ts                    # SSE event subscription
│   └── useContractReview.ts         # Contract review workflow
│
├── providers/
│   └── AppProvider.tsx              # DI container + Convex setup
│
└── routes/
    └── AppRoutes.tsx                # React Router configuration
```

---

## Directory Structure

```
marketRader/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── Watchlist.ts
│   │   │   ├── Insight.ts
│   │   │   ├── Post.ts
│   │   │   ├── Opportunity.ts
│   │   │   ├── Theme.ts
│   │   │   ├── User.ts
│   │   │   ├── AgentSession.ts
│   │   │   ├── HarnessRun.ts
│   │   │   ├── HarnessPhase.ts
│   │   │   ├── WorkspaceFile.ts
│   │   │   ├── AgentTodo.ts
│   │   │   ├── Contract.ts
│   │   │   └── Report.ts
│   │   ├── value-objects/
│   │   │   ├── Sentiment.ts
│   │   │   ├── OpportunityScore.ts
│   │   │   ├── Platform.ts
│   │   │   ├── PhaseType.ts
│   │   │   ├── HarnessStatus.ts
│   │   │   ├── TodoStatus.ts
│   │   │   ├── AgentStatus.ts
│   │   │   ├── FileSource.ts
│   │   │   └── RiskLevel.ts
│   │   └── exceptions/
│   │       └── DomainErrors.ts
│   │
│   ├── application/
│   │   ├── market-intelligence/
│   │   │   ├── FetchWatchlists.ts
│   │   │   ├── CreateWatchlist.ts
│   │   │   ├── UpdateWatchlist.ts
│   │   │   ├── DeleteWatchlist.ts
│   │   │   ├── FetchInsights.ts
│   │   │   ├── FilterInsights.ts
│   │   │   ├── FetchInsightDetail.ts
│   │   │   ├── FetchOpportunities.ts
│   │   │   ├── RankOpportunities.ts
│   │   │   ├── FetchPosts.ts
│   │   │   ├── FetchMetrics.ts
│   │   │   └── FetchTrendData.ts
│   │   ├── harness/
│   │   │   ├── StartDeepMode.ts
│   │   │   ├── ExecuteHarnessPhase.ts
│   │   │   ├── AdvanceHarnessPhase.ts
│   │   │   ├── PauseForHumanInput.ts
│   │   │   ├── ResumeHarness.ts
│   │   │   ├── CancelHarnessRun.ts
│   │   │   ├── TriggerHarness.ts
│   │   │   ├── GenerateHarnessSummary.ts
│   │   │   └── RegisterHarnessType.ts
│   │   ├── planning/
│   │   │   ├── WriteTodos.ts
│   │   │   ├── ReadTodos.ts
│   │   │   └── UpdateTodoStatus.ts
│   │   ├── workspace/
│   │   │   ├── WriteWorkspaceFile.ts
│   │   │   ├── ReadWorkspaceFile.ts
│   │   │   ├── EditWorkspaceFile.ts
│   │   │   ├── ListWorkspaceFiles.ts
│   │   │   └── UploadFile.ts
│   │   ├── delegation/
│   │   │   ├── DelegateTask.ts
│   │   │   └── AskUserClarification.ts
│   │   ├── contract-review/
│   │   │   ├── ClassifyContract.ts
│   │   │   ├── GatherReviewContext.ts
│   │   │   ├── LoadPlaybookContext.ts
│   │   │   ├── ExtractClauses.ts
│   │   │   ├── AnalyzeClauseRisk.ts
│   │   │   ├── GenerateRedlines.ts
│   │   │   └── GenerateExecutiveSummary.ts
│   │   ├── dtos/
│   │   │   ├── WatchlistDTOs.ts
│   │   │   ├── InsightDTOs.ts
│   │   │   ├── OpportunityDTOs.ts
│   │   │   ├── DashboardDTOs.ts
│   │   │   ├── HarnessDTOs.ts
│   │   │   ├── WorkspaceDTOs.ts
│   │   │   ├── PlanningDTOs.ts
│   │   │   └── ContractReviewDTOs.ts
│   │   └── ports/
│   │       ├── repositories/
│   │       │   ├── IWatchlistRepository.ts
│   │       │   ├── IInsightRepository.ts
│   │       │   ├── IPostRepository.ts
│   │       │   ├── IOpportunityRepository.ts
│   │       │   ├── IThemeRepository.ts
│   │       │   ├── IUserRepository.ts
│   │       │   ├── IAgentSessionRepository.ts
│   │       │   ├── IHarnessRunRepository.ts
│   │       │   ├── IWorkspaceFileRepository.ts
│   │       │   ├── IAgentTodoRepository.ts
│   │       │   ├── IContractRepository.ts
│   │       │   └── IReportRepository.ts
│   │       └── services/
│   │           ├── ILLMService.ts
│   │           ├── ISSEService.ts
│   │           ├── IFileStorageService.ts
│   │           ├── ITextExtractionService.ts
│   │           ├── IDocxGenerationService.ts
│   │           └── ISandboxService.ts
│   │
│   ├── infrastructure/
│   │   ├── repositories/
│   │   │   ├── ConvexWatchlistRepository.ts
│   │   │   ├── ConvexInsightRepository.ts
│   │   │   ├── ConvexPostRepository.ts
│   │   │   ├── ConvexOpportunityRepository.ts
│   │   │   ├── ConvexAgentSessionRepository.ts
│   │   │   ├── ConvexHarnessRunRepository.ts
│   │   │   ├── ConvexWorkspaceFileRepository.ts
│   │   │   ├── ConvexAgentTodoRepository.ts
│   │   │   └── InMemory*.ts              # Testing implementations
│   │   ├── services/
│   │   │   ├── OpenRouterLLMService.ts
│   │   │   ├── SSEEventService.ts
│   │   │   ├── SupabaseFileStorageService.ts
│   │   │   ├── PythonDocxExtractionService.ts
│   │   │   ├── PyPDF2ExtractionService.ts
│   │   │   ├── PythonDocxGenerationService.ts
│   │   │   └── ConvexClient.ts
│   │   ├── harnesses/
│   │   │   ├── HarnessRegistry.ts        # Dict-based registry
│   │   │   ├── OpportunityValidationHarness.ts
│   │   │   ├── CompetitiveAnalysisHarness.ts
│   │   │   ├── MarketResearchHarness.ts
│   │   │   └── ContractReviewHarness.ts
│   │   └── config/
│   │       └── di.ts                     # Dependency injection
│   │
│   ├── presentation/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   ├── dashboard/
│   │   │   ├── watchlists/
│   │   │   ├── insights/
│   │   │   ├── agents/
│   │   │   ├── contracts/
│   │   │   └── shared/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── providers/
│   │   └── routes/
│   │
│   ├── main.tsx
│   ├── App.tsx
│   └── index.css
│
├── convex/                    # Existing backend (extended)
│   ├── schema.ts              # Extended with harness tables
│   ├── reddit.ts
│   ├── ai.ts
│   ├── crons.ts
│   ├── harness.ts             # NEW: Harness engine functions
│   ├── workspace.ts           # NEW: Workspace operations
│   └── planning.ts            # NEW: Todo operations
│
├── tests/
│   ├── unit/                  # Entity + Use Case tests
│   ├── integration/           # Repository adapter tests
│   └── e2e/                   # Full flow tests
│
├── index.html
├── vite.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── package.json
└── .env.local
```

---

## Harness Registry

Simple dict-based registry for adding new harness workflows:

```typescript
interface HarnessDefinition {
  name: string;
  description: string;
  icon: string;
  prerequisites: HarnessPrerequisites;
  phases: PhaseDefinition[];
}

interface HarnessPrerequisites {
  requiresUpload: boolean;
  uploadDescription: string;
  harnessIntro: string;
}

interface PhaseDefinition {
  name: string;
  description: string;
  phaseType: PhaseType;
  systemPromptTemplate: string;
  tools: string[];
  outputSchema?: ZodSchema;
  validator?: (output: unknown) => boolean;
  workspaceInputs: string[];
  workspaceOutput: string;
  batchSize?: number;
  postExecute?: () => Promise<void>;
}
```

### Built-in Harnesses

| Harness | Icon | Prerequisites | Phases |
|---------|------|---------------|--------|
| Market Intelligence Investigation | 🔍 | Target + context inputs | 8 phases |
| Opportunity Validation | 📈 | Opportunity entity | 6 phases |
| Competitive Analysis | ⚔️ | Industry + target | 5 phases |
| Contract Review | 📄 | DOCX/PDF upload | 8 phases |

---

## Market Intelligence Harness

### Required Inputs for Deterministic Execution

| Input | Purpose | Validation |
|-------|---------|------------|
| **Target/Subject** | What to investigate (opportunity, insight, theme, or custom query) | Non-empty, resolvable entity |
| **Geographic Scope** | Market boundaries (e.g., "South Africa", "Cape Town only") | Valid region enum |
| **Industry/Vertical** | Domain focus (e.g., "FINTECH", "TELECOM", "RETAIL") | Valid industry enum |
| **Time Range** | Analysis window (7d, 30d, 90d, ALL) | Valid range enum |
| **Data Sources** | Where to search (REDDIT, HELLOPETER, X_PLATFORM) | ≥1 source required |
| **Analysis Depth** | Investigation intensity (quick, standard, deep) | Determines batch sizes and rounds |
| **Stakeholder Context** | User's position, goals, constraints | Free-text, required for Phase 1 |

### Phase Architecture

| Phase | Name | Type | Reads From | Writes To |
|-------|------|------|------------|-----------|
| 1 | Scope Clarification | `llm_human_input` | Target, scope params | `research-scope.md` |
| 2 | Signal Collection | `llm_batch_agents` (batch=5) | `research-scope.md` | `raw-data/` (per source) |
| 3 | Sentiment Analysis | `programmatic` | `raw-data/` | `sentiment-analysis.md` |
| 4 | Pain Point Extraction | `llm_single` | `raw-data/`, `sentiment-analysis.md` | `pain-points.md` |
| 5 | Competitor Landscape | `llm_agent` (max 10 rounds) | `pain-points.md` | `competitor-landscape.md` |
| 6 | Market Sizing | `llm_single` | `pain-points.md`, `competitor-landscape.md` | `market-size.md` |
| 7 | Risk Assessment | `llm_single` | All workspace artifacts | `risk-assessment.md` |
| 8 | Intelligence Report | `llm_single` + DOCX post-execute | All workspace artifacts | `intelligence-report.md` + DOCX |

### Phase Details

**Phase 1 — Scope Clarification** (`llm_human_input`): Generates informed questions based on the target: "What's your role in this space?", "Are you validating an existing idea or exploring?", "What's your budget range?", "Any known competitors you're aware of?" User response written to `research-scope.md`.

**Phase 2 — Signal Collection** (`llm_batch_agents`): Spawns isolated sub-agents per data source. Each agent searches its assigned platform for relevant signals, extracts posts/mentions, writes structured data to `raw-data/{source}.md`. Runs concurrently with configurable batch size based on analysis depth.

**Phase 3 — Sentiment Analysis** (`programmatic`): Processes raw data through sentiment classification rules. Calculates aggregate sentiment scores, trend direction, volatility metrics. Writes `sentiment-analysis.md` with charts data and statistical summary.

**Phase 4 — Pain Point Extraction** (`llm_single`): Analyzes raw data + sentiment to extract distinct pain points. Categorizes by severity, frequency, and recency. Validates output against schema (≥1 pain point, non-empty description, valid category). Writes `pain-points.md`.

**Phase 5 — Competitor Landscape** (`llm_agent`): Researches existing solutions addressing identified pain points. Maps competitor features, pricing, market position, weaknesses. Uses RAG tools if knowledge base has market data. Writes `competitor-landscape.md`.

**Phase 6 — Market Sizing** (`llm_single`): Estimates TAM/SAM/SOM based on signal volume, pain point frequency, and competitor data. Provides confidence intervals and assumptions. Writes `market-size.md`.

**Phase 7 — Risk Assessment** (`llm_single`): Evaluates market entry risks: regulatory, competitive, technical, timing. Provides risk matrix with mitigation strategies. Writes `risk-assessment.md`.

**Phase 8 — Intelligence Report** (`llm_single` + `post_execute`): Synthesizes all artifacts into executive summary with recommendation. DOCX post-execute generates professional report with sections: Executive Summary, Market Overview, Pain Points, Competitive Landscape, Market Sizing, Risk Matrix, Recommendations, Data Sources.

### Harness Definition

```typescript
const marketIntelligenceHarness: HarnessDefinition = {
  name: "Market Intelligence Investigation",
  icon: "🔍",
  prerequisites: {
    requiresUpload: false,
    harnessIntro: "I'll conduct a comprehensive investigation into this market opportunity. First, I need to understand your context and goals.",
  },
  phases: [/* 8 phases defined above */]
};
```

### Trigger Points in marketRader

| Trigger | Context | Auto-Populated Inputs |
|---------|---------|----------------------|
| "Investigate" button on Opportunity | opportunityId | Target, Industry (from theme), Time Range (7d default) |
| "Deep Dive" on Insight | insightId | Target, Industry, Data Source (from insight.platform) |
| "Research" on Theme | themeId | Target, Industry, Time Range |
| Custom investigation from `/agents` | Manual entry | All inputs collected via Phase 1 |

### New Use Cases for Market Intelligence Harness

| Use Case | Purpose |
|----------|---------|
| `CollectSignals` | Phase 2: Batch signal collection across platforms |
| `AnalyzeSentiment` | Phase 3: Programmatic sentiment classification |
| `ExtractPainPoints` | Phase 4: LLM-based pain point extraction |
| `ResearchCompetitors` | Phase 5: Agent-based competitor research |
| `EstimateMarketSize` | Phase 6: TAM/SAM/SOM calculation |
| `AssessMarketRisks` | Phase 7: Risk matrix generation |
| `GenerateIntelligenceReport` | Phase 8: Synthesis + DOCX generation |

---

## Dependency Flow

```
presentation/ → hooks → application/ use cases → application/ ports (interfaces)
     ↓                    ↓                            ↓
  Vite/React           DTOs                    infrastructure/ implementations
     ↓                    ↓                            ↓
  React Router       Presenters               Convex Repositories / LLM Services
     ↓                    ↓                            ↓
  Tailwind CSS      SSE Events               OpenRouter / Supabase / Sandbox
```

**Rule:** Inner layers define interfaces. Outer layers implement them. No inward dependencies.

---

## Routes

| Route | Component | Purpose |
|-------|-----------|---------|
| `/` | DashboardPage | Dashboard with metrics, trends, top signals |
| `/watchlists` | WatchlistsPage | Watchlist CRUD management |
| `/insights` | InsightsPage | Intelligence feed with filtering |
| `/opportunities` | OpportunitiesPage | Opportunity discovery and ranking |
| `/agents` | AgentsPage | Agent workspace, active harnesses, session list |
| `/agents/:sessionId` | AgentSessionPage | Active investigation with plan/workspace panels |
| `/contracts` | ContractsPage | Contract review workspace, upload area |
| `/contracts/:id` | ContractReviewPage | Active contract review harness with phase tracking |
| `/settings` | SettingsPage | Configuration, API keys, preferences |

---

## SSE Event Types

| Event | Source | Payload |
|-------|--------|---------|
| `todos_updated` | Planning | sessionId, todos[] |
| `workspace_updated` | Workspace | sessionId, file, action |
| `agent_status` | Harness | sessionId, status |
| `harness_phase_start` | Harness | sessionId, phaseIndex, phaseName |
| `harness_phase_complete` | Harness | sessionId, phaseIndex, result |
| `harness_phase_error` | Harness | sessionId, phaseIndex, error |
| `harness_complete` | Harness | sessionId, overallResult |
| `harness_batch_start` | Harness | sessionId, batchIndex, size |
| `harness_batch_complete` | Harness | sessionId, batchIndex, resultsCount |
| `harness_sub_agent_start` | Harness | sessionId, itemRef, description |
| `harness_sub_agent_complete` | Harness | sessionId, itemRef, result |
| `harness_human_input_required` | Harness | sessionId, question |

---

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_CONVEX_URL` | - | Convex deployment URL |
| `VITE_OPENROUTER_API_KEY` | - | OpenRouter API key for LLM |
| `VITE_SUPABASE_URL` | - | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | - | Supabase anon key |
| `MAX_DEEP_ROUNDS` | 50 | Max agent loop iterations in deep mode |
| `MAX_TOOL_ROUNDS` | 25 | Max tool rounds in standard mode |
| `MAX_SUB_AGENT_ROUNDS` | 15 | Max rounds for sub-agents |

---

## Migration Steps

1. **Install Vite dependencies** - Remove Next.js, add Vite + React Router + SSE client
2. **Create domain layer** - All entities, value objects, exceptions (pure TS)
3. **Create application layer** - All use cases, DTOs, repository/service interfaces
4. **Create infrastructure layer** - Convex repositories, LLM service, DI container, harness registry
5. **Create presentation layer** - All components, pages, hooks, routes
6. **Setup Vite config** - vite.config.ts, index.html, tsconfig.json updates
7. **Migrate existing components** - Port Sidebar, Dashboard, Watchlists, Insights
8. **Build harness UI** - Plan panel, workspace panel, phase progress, deep mode toggle
9. **Remove Next.js artifacts** - Delete src/app/, next.config.ts, .next/
10. **Update environment variables** - NEXT_PUBLIC_CONVEX_URL → VITE_CONVEX_URL
11. **Extend Convex schema** - Add harness tables (agent_todos, workspace_files, harness_runs)
12. **Verify and test** - All routes functional, harness workflows operational

---

## Key Decisions

### 1. Environment Variable Naming
`NEXT_PUBLIC_CONVEX_URL` → `VITE_CONVEX_URL` (Vite convention)

### 2. Font Strategy
Google Fonts import (Fira Code + Fira Sans) in index.css

### 3. Routing
React Router v7 replaces Next.js App Router

### 4. Convex Integration
AppProvider replaces ConvexClientProvider. No "use client" directive needed.

### 5. Tailwind CSS v4
Configuration unchanged. @tailwindcss/postcss works with Vite.

### 6. Path Aliases
`@/*` → `./src/*` preserved via vite.config.ts resolve.alias

### 7. Harness State Machine
Phases execute sequentially. No skipping, reordering, or bypassing. Validated by domain layer.

### 8. Workspace-Based Context
Phases pass file paths, not content. Token count stays ~5k regardless of data size.

### 9. SSE for Real-Time Updates
All harness events stream via SSE. UI subscribes to thread/session events.

### 10. In-Memory First
Repository implementations start as in-memory for testing. Convex implementations added when schema is ready.

---

## Testing Strategy

### Unit Tests (domain + application)
- Entity validation rules (OpportunityScore 0-10, valid enums)
- Use case execution with in-memory repositories
- Value object constraints
- Harness phase transition validation
- DTO serialization/deserialization

### Integration Tests (infrastructure)
- Convex repository implementations
- LLM service calls (mocked responses)
- DI container wiring
- Harness registry operations

### E2E Tests (presentation)
- Route navigation
- Component rendering
- Harness workflow execution
- SSE event handling
- File upload/download

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Convex query functions missing for harness tables | Use in-memory repositories initially, add Convex queries when schema extended |
| Tailwind v4 compatibility with Vite | Verify @tailwindcss/postcss works before full migration |
| Lost styling during migration | Port index.css first, verify before component migration |
| Broken routing | Test each route incrementally |
| LLM provider rate limits | Implement retry logic in ILLMService, configurable timeouts |
| SSE connection drops | Implement reconnection logic in useSSE hook |
| Harness state corruption | Validation gates between phases, workspace-based resumability |

---

## Post-MVP Features (Phase 2)

- Context auto-compaction/summarization for very long sessions
- Human-in-the-loop tool approval for sensitive operations
- Agent memory across sessions (persistent per-user instructions)
- Background/async agent runs (loop continues server-side)
- Stall detection and auto-replan
- Full SSE reconnection with automatic loop resumption
- Additional domain harnesses (NDA generator, vendor assessment, compliance check)
