# RSS Pipeline Multi-Agent Team Skill

**Role:** Orchestrate a team of specialized agents to build the RSS data ingestion pipeline

## Purpose
This skill coordinates 6 specialized agents working in sequence to build a complete RSS data pipeline: fetching from an RSS feed, parsing posts, and displaying them in the UI.

## The Agent Team

1. **Architect** - Analyzes codebase, designs structure
2. **Backend Developer** - Builds RSS fetcher and Post entity
3. **Frontend Developer** - Builds FeedPage UI component
4. **Reviewer** - Reviews all code for errors and patterns
5. **Integrator** - Connects FE to BE, verifies data flow
6. **Tester** - Verifies in browser, tests acceptance criteria

## Workflow Sequence

```
Step 1: ARCHITECT "reads existing code, outputs structure plan"
    ↓ [Human approves plan]
Step 2: Parallel execution
    ├── BACKEND "creates RSS fetcher + Post entity"
    └── FRONTEND "creates FeedPage component"
    ↓
Step 3: REVIEWER "reviews both implementations"
    ↓
Step 4: [Human reviews & approves]
    ↓
Step 5: INTEGRATOR "connects FE to BE"
    ↓
Step 6: TESTER "verifies in browser"
    ↓
DONE: Feature complete
```

## Detailed Instructions

### Phase 1: Architecture
**Invoke:** Architect Agent

**Input:**
```
Read the codebase and design the structure for an RSS feed feature that:
- Fetches from https://feeds.arstechnica.com/arstechnica/technology-lab
- Displays posts on a new FeedPage
- Uses the existing Post entity (if suitable) or creates a new one
```

**Expected Output:**
- Structure plan with file locations
- Data flow diagram
- API contracts defined
- List of files to create/modify

**Action:** Wait for human approval before proceeding.

---

### Phase 2: Parallel Development

#### 2a: Backend Development
**Invoke:** Backend Developer Agent

**Input:**
```
Create the RSS fetcher service in src/infrastructure/rss/RssFetcher.ts that:
- Uses fetch API to get RSS XML
- Parses XML using DOMParser
- Maps items to Post entities
- Handles errors gracefully
```

#### 2b: Frontend Development
**Invoke:** Frontend Developer Agent

**Input:**
```
Create FeedPage component in src/presentation/pages/FeedPage.tsx that:
- Displays a list of posts
- Shows loading state
- Shows error state if fetch fails
- Uses Tailwind CSS for styling
- Matches existing page patterns

Also add the route to src/App.tsx
```

**Note:** These can run in parallel as they don't depend on each other yet.

---

### Phase 3: Code Review
**Invoke:** Reviewer Agent

**Input:**
```
Review all files created:
- src/infrastructure/rss/RssFetcher.ts
- src/application/use-cases/fetchRssPosts.ts (if exists)
- src/presentation/pages/FeedPage.tsx
- src/App.tsx

Check for:
- TypeScript errors (run tsc --noEmit)
- Pattern adherence
- Error handling
- Code quality issues
```

**Action:** If issues found, assign back to respective developers to fix.

---

### Phase 4: Integration
**Invoke:** Integrator Agent

**Input:**
```
Connect the FeedPage to the RSS fetcher:
- Import RssFetcherImpl in FeedPage
- Call fetchPosts use case (or service directly)
- Ensure data flows from backend to UI
- Handle loading and error states
- Verify full data pipeline works
```

---

### Phase 5: Testing
**Invoke:** Tester Agent

**Input:**
```
Test the complete RSS feed feature:
1. Run npm run dev
2. Navigate to /feed page
3. Verify posts load and display
4. Check browser console for errors
5. Verify acceptance criteria:
   - Posts appear on /feed page
   - At least one post displays with title + date
   - No console errors
   - TypeScript build passes
```

---

## File Locations Summary

### New Files to Create
```
src/
├── domain/
│   └── entities/
│       └── Post.ts              (may exist - extend if needed)
├── infrastructure/
│   └── rss/
│       └── RssFetcher.ts        # NEW - RSS service
├── application/
│   └── use-cases/
│       └── fetchRssPosts.ts     # NEW - Use case (optional)
└── presentation/
    └── pages/
        └── FeedPage.tsx         # NEW - Feed UI
```

### Modified Files
```
src/App.tsx                      # ADD route
```

## Acceptance Criteria

| Criteria | Verification |
|----------|-------------|
| RSS fetched | Posts load from Ars Technica feed |
| Posts display | Title, date, content visible on /feed |
| No errors | Browser console is clean |
| TypeScript passes | `npm run build` succeeds |
| Responsive | Works on different screen sizes |

## Command Reference for Agents

### Architect
```
I am the Architect. Read the existing codebase and create a structure plan for the RSS feed feature.
```

### Backend Developer
```
I am the Backend Developer. Create the RSS fetcher service and Post entity.
```

### Frontend Developer
```
I am the Frontend Developer. Create the FeedPage component.
```

### Reviewer
```
I am the Reviewer. Review all code changes for quality and errors.
```

### Integrator
```
I am the Integrator. Connect the frontend to the backend.
```

### Tester
```
I am the Tester. Verify the feature works in the browser.
```

## Success Criteria

The pipeline is complete when:
1. [x] Architect plan approved
2. [x] Backend files created and working
3. [x] Frontend files created and working
4. [x] Code review passed
5. [x] Integration complete
6. [x] Browser test passed
7. [x] Human sign-off

## Sample RSS Feed URLs for Testing

- Ars Technica: `https://feeds.arstechnica.com/arstechnica/technology-lab`
- Hacker News: `https://hnrss.org/newest`
