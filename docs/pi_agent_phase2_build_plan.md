# PI Agent Build Plan: Phase 2 - Synthesis & Insights

**Date:** 2026-04-20
**Goal:** Add AI-powered clustering and insight generation to marketRader

**Prerequisite:** RSS feed is working (posts display in UI)

---

## 1. Objective

Build the first AI synthesis pipeline:
1. Take fetched posts
2. Cluster them by keyword/theme using LLM
3. Generate an "Insight" card showing the cluster
4. Display in UI

**This proves:** Level 3 synthesis works — not just data collection, but AI-powered insight generation.

---

## 2. What Gets Built

| Component | Description |
|-----------|-------------|
| **Clustering Agent** | LLM call to group posts by theme |
| **Insight Entity** | Domain entity for insights |
| **Insight Generation Use Case** | Orchestrates clustering → insight creation |
| **Insights Page** | UI to display generated insights |
| **Cluster Display** | Show grouped posts with theme labels |

---

## 3. Agent Team Structure

Create these sub-agents:

### 3.1 Architect Agent
**Instructions:**
```
You are the Architect. Your job is to:
1. Read the existing codebase (src/domain/entities, src/application, src/presentation)
2. Decide where the clustering logic should live
3. Define the Insight entity structure
4. Define how insights connect to posts
5. Output a brief structure plan before building
```

### 3.2 Backend Developer Agent
**Instructions:**
```
You are the Backend Developer. Your job is to:
1. Create an Insight entity in src/domain/entities/Insight.ts
   - Fields: id, title, summary, theme, postCount, severity, createdAt
2. Create a clustering service in src/application/services/
   - Takes posts array
   - Calls LLM to group by keyword/theme
   - Returns clusters with theme labels
3. Create an insight generation use case in src/application/use-cases/
   - Orchestrates: fetch posts → cluster → create insight
4. Export for frontend consumption
```

### 3.3 Frontend Developer Agent
**Instructions:**
```
You are the Frontend Developer. Your job is to:
1. Create an InsightsPage in src/presentation/pages/InsightsPage.tsx
2. Add a route in App.tsx for /insights
3. Fetch insights from backend
4. Display as cards showing:
   - Theme/title
   - Summary of what was found
   - Post count in cluster
   - Severity level
5. Add a "Generate Insights" button to trigger clustering
```

### 3.4 Reviewer Agent
**Instructions:**
```
You are the Reviewer. Your job is to:
1. Review all new files
2. Run TypeScript check (tsc or npm run build)
3. Check for any lint errors
4. Verify code follows existing patterns
```

### 3.5 Integrator Agent
**Instructions:**
```
You are the Integrator. Your job is to:
1. Connect the InsightsPage to the insight generation use case
2. Ensure the clustering LLM call works
3. Verify the full flow: posts → cluster → insight → UI
```

### 3.6 Tester Agent
**Instructions:**
```
You are the Tester. Your job is to:
1. Run the dev server
2. Navigate to /insights
3. Click "Generate Insights"
4. Verify insight cards appear
5. Check for errors in console
```

---

## 4. File Locations

```
src/
├── domain/
│   └── entities/
│       ├── Post.ts         # EXISTS
│       └── Insight.ts      # NEW
├── application/
│   ├── services/
│   │   └── ClusteringService.ts    # NEW
│   └── use-cases/
│       └── GenerateInsights.ts     # NEW
├── presentation/
│   └── pages/
│       └── InsightsPage.tsx        # NEW
```

---

## 5. LLM Clustering Prompt (For Backend Developer)

The clustering service should use a prompt like:

```
You are a market intelligence analyst. Given the following posts, group them into themes/clusters.

For each cluster, provide:
1. A theme name (2-4 words)
2. A one-sentence summary of what the posts are about
3. Severity: low/medium/high (based on complaint intensity)

Posts:
{posts_array}

Respond in JSON format:
[
  {
    "theme": "...",
    "summary": "...",
    "severity": "high|medium|low",
    "postIds": [...]
  }
]
```

---

## 6. Integration with Existing RSS

The insight generation should use posts from the existing RSS fetcher:
- Import posts from the existing post storage
- Cluster them
- Generate insights

---

## 7. Verification Criteria

| Check | How |
|-------|-----|
| Insight page loads | Navigate to /insights, see page |
| Generate button works | Click button, see loading state |
| Insights appear | At least one insight card shows with theme + summary |
| No errors | Browser console clean |
| TypeScript passes | npm run build succeeds |

---

## 8. Running PI Agent

Copy-paste this to PI Agent:

```
I want you to build Phase 2: Synthesis & Insights for marketRader.

The goal is to add AI-powered clustering that groups posts into themes and generates insight cards.

Prerequisite: RSS feed is already working (posts display in UI).

Here's the team structure:

1. ARCHITECT - Reads codebase, decides structure
2. BACKEND - Creates Insight entity, ClusteringService, GenerateInsights use case
3. FRONTEND - Creates InsightsPage with cards + "Generate" button
4. REVIEWER - Checks for errors
5. INTEGRATOR - Connects FE to BE
6. TESTER - Verifies in browser

What to build:
- Insight entity (id, title, summary, theme, postCount, severity, createdAt)
- Clustering service that calls LLM to group posts by keyword/theme
- Use case that: fetch posts → cluster → create insight
- InsightsPage UI with insight cards

File locations:
- src/domain/entities/Insight.ts
- src/application/services/ClusteringService.ts
- src/application/use-cases/GenerateInsights.ts
- src/presentation/pages/InsightsPage.tsx

The clustering prompt should group posts by theme and return JSON with theme, summary, severity, and postIds.

Verify by:
1. Running npm run dev
2. Going to /insights
3. Clicking "Generate Insights"
4. Seeing insight cards appear
```

---

## 9. Next Phase (Phase 3)

Once this works, Phase 3 will be:
- Add sentiment filtering
- Add volume/frequency filtering
- Add recency filtering
- Generate "Opportunities" from insights (solutions to problems)