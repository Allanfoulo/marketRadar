# PI Agent Build Plan: Phase 3 - Filters & Opportunities

**Date:** 2026-04-20
**Goal:** Add filtering and generate actionable opportunities from insights

**Prerequisites:** 
- Phase 1: RSS feed working ✓
- Phase 2: Clustering & Insights working ✓

---

## 1. Phase 3 Features

| Feature | Description |
|---------|-------------|
| **Sentiment Filter** | Filter posts by negative/urgent |
| **Volume Filter** | Filter by frequency (e.g., 10+ mentions) |
| **Recency Filter** | Filter by time (24h, 7 days) |
| **Opportunity Generation** | Generate solutions from insights |

---

## 2. What Gets Built

| Component | Description |
|-----------|-------------|
| **Filter Service** | Apply sentiment/volume/recency filters to posts |
| **Opportunity Entity** | Domain entity for opportunities |
| **Opportunity Generator** | LLM generates solutions from insights |
| **Opportunities Page** | UI showing ranked opportunities |
| **Filter UI** | Controls on existing pages to filter data |

---

## 3. Tasks to Delegate

### Architect
```
Read the codebase. Decide where filter logic and opportunity generation should live. Output structure plan for:
- FilterService
- Opportunity entity
- OpportunityGenerator
- OpportunitiesPage
```

### Backend Developer
```
1. Create Opportunity entity in src/domain/entities/Opportunity.ts
   - Fields: id, title, description, solution, difficulty, estimatedImpact, insightId

2. Create FilterService in src/application/services/FilterService.ts
   - filterBySentiment(posts, sentiment) - negative/neutral/positive
   - filterByVolume(posts, threshold) - min count
   - filterByRecency(posts, timeframe) - 24h, 7 days, 30 days

3. Create OpportunityGenerator in src/application/services/OpportunityGenerator.ts
   - Takes an insight
   - Calls LLM to generate solutions
   - Returns opportunity with solution description

4. Create GenerateOpportunities use case in src/application/use-cases/
```

### Frontend Developer
```
1. Create filter controls component in src/presentation/components/Filters.tsx
   - Sentiment dropdown (negative/neutral/positive)
   - Volume input (min mentions)
   - Recency dropdown (24h/7d/30d)
   - Apply button

2. Update InsightsPage to include filter controls

3. Create OpportunitiesPage in src/presentation/pages/OpportunitiesPage.tsx
   - Route: /opportunities
   - Display opportunity cards with:
     - Problem title
     - Solution description
     - Difficulty (easy/medium/hard)
     - Estimated impact (low/medium/high)

4. Update App.tsx with /opportunities route

5. Add "Generate Opportunities" button on InsightsPage
```

### Reviewer
```
Review all new files. Run TypeScript check. Verify no lint errors.
```

### Integrator
```
Connect filter controls to FilterService. Connect "Generate Opportunities" to OpportunityGenerator. Verify full flow.
```

### Tester
```
Run dev server. Test filters on Insights page. Click "Generate Opportunities". Verify opportunities appear on /opportunities page. Check console for errors.
```

---

## 4. File Locations

```
src/
├── domain/
│   └── entities/
│       ├── Post.ts         # EXISTS
│       ├── Insight.ts      # EXISTS
│       └── Opportunity.ts  # NEW
├── application/
│   ├── services/
│   │   ├── FilterService.ts        # NEW
│   │   └── OpportunityGenerator.ts # NEW
│   └── use-cases/
│       └── GenerateOpportunities.ts # NEW
├── presentation/
│   ├── components/
│   │   └── Filters.tsx       # NEW
│   └── pages/
│       └── OpportunitiesPage.tsx  # NEW
```

---

## 5. LLM Prompt for Opportunity Generation

```
You are a business strategist. Given this insight, generate 1-3 actionable opportunities to solve the problem.

Insight:
- Theme: {theme}
- Summary: {summary}
- Severity: {severity}
- Post count: {count}

For each opportunity, provide:
1. Solution title (what to build/offer)
2. Brief description (how it solves the problem)
3. Difficulty: easy/medium/hard
4. Estimated impact: low/medium/high

Respond in JSON format:
[
  {
    "title": "...",
    "description": "...",
    "difficulty": "easy|medium|hard",
    "impact": "low|medium|high"
  }
]
```

---

## 6. Verification Criteria

| Check | How |
|-------|-----|
| Filters work | Set filter → see filtered results |
| Opportunities page loads | Navigate to /opportunities |
| Solutions appear | Click generate → see opportunity cards |
| Full pipeline works | Posts → filter → insight → opportunity |

---

## 7. Running PI Agent

Copy-paste to PI Agent:

```
Build Phase 3: Filters & Opportunities for marketRader.

Prerequisites: RSS (Phase 1) and Insights (Phase 2) are working.

Tasks:

ARCHITECT - Decide where filter and opportunity code lives

BACKEND:
- Create Opportunity entity (id, title, description, solution, difficulty, impact, insightId)
- Create FilterService (filterBySentiment, filterByVolume, filterByRecency)
- Create OpportunityGenerator (LLM generates solutions from insights)
- Create GenerateOpportunities use case

FRONTEND:
- Create Filters component (sentiment, volume, recency dropdowns/inputs)
- Update InsightsPage with filter controls
- Create OpportunitiesPage with opportunity cards
- Add /opportunities route

INTEGRATOR - Connect filters to backend, connect generate button to opportunity generator

TESTER - Verify filters work, opportunities appear

Files:
- src/domain/entities/Opportunity.ts
- src/application/services/FilterService.ts
- src/application/services/OpportunityGenerator.ts
- src/application/use-cases/GenerateOpportunities.ts
- src/presentation/components/Filters.tsx
- src/presentation/pages/OpportunitiesPage.tsx
```

---

## 8. After Phase 3

Full pipeline complete:
- ✓ Data collection (RSS)
- ✓ AI synthesis (clustering → insights)
- ✓ Filtering (sentiment, volume, recency)
- ✓ Opportunity generation (solutions)

**Optional extensions:**
- Connect more sources (Reddit, HelloPeter, X)
- Add source tracking (to reach back to users)
- Add market sizing data