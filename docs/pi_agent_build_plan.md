# PI Agent Build Plan: marketRader Data Ingestion

**Date:** 2026-04-20
**Goal:** Build the first working pipeline (RSS feed → posts in UI)

---

## 1. Objective

Build a working data ingestion pipeline that:
1. Connects to an RSS feed
2. Fetches posts
3. Displays posts in the UI

**This proves:** The multi-agent team can build working software.

---

## 2. First Deliverable

**Option A: RSS Data Connector**

### What gets built:

| Component | Description |
|-----------|-------------|
| **RSS Fetcher** | Service to fetch from RSS feeds |
| **Post Entity** | Domain entity for posts |
| **Post Storage** | In-memory storage |
| **Feed Page** | UI to display posts |

### Sample RSS feeds to use:
- `https://feeds.arstechnica.com/arstechnica/technology-lab`
- `https://www.reddit.com/r/southafrica/.rss` (if available)
- `https://hnrss.org/newest`

---

## 3. Agent Team Structure

Create these sub-agents (use PI Agent's /subagent command):

### 3.1 Architect Agent
**Role:** Analyze requirements and decide structure

**Skills needed:**
- Understand the existing codebase structure
- Decide where to add new files
- Define the API contract between components

**Instructions:**
```
You are the Architect. Your job is to:
1. Read the existing codebase (src/domain, src/application, src/presentation)
2. Decide where the RSS fetcher should live (new file location)
3. Define the Post entity structure
4. Define how the UI will receive posts
5. Output a brief structure plan before building
```

### 3.2 Frontend Developer Agent
**Role:** Build UI components

**Skills needed:**
- React components
- Tailwind CSS (already in use)
- React Router hooks

**Instructions:**
```
You are the Frontend Developer. Your job is to:
1. Create a FeedPage component in src/presentation/pages/
2. Add a route in App.tsx for /feed or similar
3. Fetch posts from the backend when page loads
4. Display posts in a nice list/card format
5. Use existing styling from src/index.css
```

### 3.3 Backend Developer Agent
**Role:** Build data ingestion and API

**Skills needed:**
- TypeScript services
- Fetch API (for RSS)
- XML parsing (for RSS)

**Instructions:**
```
You are the Backend Developer. Your job is to:
1. Create a Post entity in src/domain/entities/ (if not exists)
2. Create an RSS fetcher service in src/infrastructure/ (new folder)
   - Fetch from a sample RSS URL
   - Parse XML to Post objects
3. Create a simple API endpoint or function to get posts
4. Export the posts so frontend can consume them
```

### 3.4 Tester Agent
**Role:** Verify features work

**Skills needed:**
- Testing fundamentals
- Browser console checking

**Instructions:**
```
You are the Tester. Your job is to:
1. Run the dev server (npm run dev)
2. Navigate to the new feed page
3. Verify posts appear in the UI
4. Check browser console for errors
5. Report what works and what doesn't
```

### 3.5 Reviewer Agent
**Role:** Review code quality

**Skills needed:**
- TypeScript best practices
- Code review fundamentals

**Instructions:**
```
You are the Reviewer. Your job is to:
1. Review all new files created
2. Check for TypeScript errors (run tsc)
3. Check for lint errors
4. Verify code follows existing patterns
5. Flag any issues for the builder to fix
```

### 3.6 Integrator Agent
**Role:** Connect FE + BE and verify end-to-end

**Skills needed:**
- Understanding of full stack
- Debugging skills

**Instructions:**
```
You are the Integrator. Your job is to:
1. Ensure frontend can fetch from backend
2. Verify the full data flow works
3. Test the complete pipeline
4. Report any integration issues
```

---

## 4. Workflow

### Step 1: Architect creates plan
- Read existing code
- Decide file locations
- Output structure plan

### Step 2: Parallel work
- Backend Developer builds RSS fetcher + Post entity
- Frontend Developer builds FeedPage UI

### Step 3: Review
- Reviewer checks both implementations

### Step 4: Human approval
- You approve the changes

### Step 5: Integration
- Integrator connects FE to BE

### Step 6: Testing
- Tester verifies in browser

---

## 5. File Locations (Recommended)

```
src/
├── domain/
│   └── entities/
│       └── Post.ts          # NEW - Post entity
├── infrastructure/
│   └── rss/
│       └── RssFetcher.ts   # NEW - RSS service
├── application/
│   └── use-cases/
│       └── FetchPosts.ts  # NEW - Use case
├── presentation/
│   └── pages/
│       └── FeedPage.tsx   # NEW - Feed UI
```

---

## 6. Verification

To prove it works:

| Check | How |
|-------|-----|
| Posts appear | Navigate to /feed page, see list of posts |
| No errors | Browser console shows no errors |
| TypeScript | `npm run build` passes |
| Data shows | At least one post displays with title + date |

---

## 7. Running PI Agent

Copy-paste this to PI Agent:

```
I want you to build a working RSS data pipeline for marketRader. 

The goal is to prove a multi-agent team can build working software.

Here's the team structure I need you to create:

1. ARCHITECT - Reads existing code, decides structure
2. FRONTEND - Creates FeedPage component in src/presentation/pages/
3. BACKEND - Creates RSS fetcher in src/infrastructure/, Post entity in src/domain/
4. REVIEWER - Reviews code for errors
5. INTEGRATOR - Connects FE + BE
6. TESTER - Verifies in browser

First deliverable: Connect to an RSS feed (use https://feeds.arstechnica.com/arstechnica/technology-lab), fetch posts, display in UI.

Start with the Architect to read the codebase and decide structure, then proceed.

Files to modify:
- src/domain/entities/Post.ts
- src/infrastructure/rss/RssFetcher.ts  
- src/presentation/pages/FeedPage.tsx
- src/App.tsx (add route)

Verify by running npm run dev and checking posts appear on /feed page.
```