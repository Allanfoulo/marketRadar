# PI Agent Build Plan: Phase 4 - Multi-Source Integration & Reach-Back

**Date:** 2026-04-20
**Goal:** Connect multiple data sources and track platforms for reach-back

**Prerequisites:** 
- Phase 1: RSS feed ✓
- Phase 2: Clustering & Insights ✓
- Phase 3: Filters & Opportunities ✓

---

## 1. What Was Missing (From Original Vision)

| Feature | Why It Matters |
|---------|---------------|
| **Multi-source** | Original spec: Reddit, HelloPeter, X |
| **Source tracking** | To reach back to users with solutions |
| **Platform metadata** | Know which platform to respond on |

---

## 2. Phase 4 Features

| Feature | Description |
|---------|-------------|
| **Reddit Connector** | Fetch posts from Reddit |
| **X/Twitter Connector** | Fetch posts from X |
| **HelloPeter Connector** | Fetch posts from HelloPeter |
| **Source Tracking** | Store platform source with each post |
| **Reach-Back UI** | Show which platform post came from |

---

## 3. Tasks to Delegate

### Architect
```
Read the codebase. Decide where new source connectors should live. Design a unified interface so all sources return the same Post format. Output structure for:
- RedditConnector
- XConnector  
- HelloPeterConnector
- Unified source interface
```

### Backend Developer
```
1. Create source connectors in src/infrastructure/sources/
   - RedditConnector.ts - Fetch from Reddit API
   - XConnector.ts - Fetch from X API
   - HelloPeterConnector.ts - Fetch from HelloPeter (web scrape or API)

2. Update Post entity to include:
   - sourcePlatform: 'reddit' | 'x' | 'hellopeter' | 'rss'
   - sourceUrl: string (link to original)
   - authorId: string (optional, for reach-back)

3. Create SourceService in src/application/services/SourceService.ts
   - listSources() - available sources
   - fetchFromSource(source) - unified fetch interface

4. Update existing fetch logic to support multiple sources
```

### Frontend Developer
```
1. Update the filter UI to include source filter
   - Checkboxes: Reddit, X, HelloPeter, RSS

2. Update post display to show source platform icon
   - Reddit icon, X icon, HelloPeter icon, RSS icon

3. On Insight/Opportunity cards, show breakdown by source

4. Add "Connect Source" UI for future source management
```

### Integrator
```
Ensure all connectors return posts in the same format. Verify posts from different sources display correctly.
```

### Tester
```
Test each source connector. Verify posts appear from Reddit, X, HelloPeter. Check filters work with new sources.
```

---

## 4. API Notes - REAL CONNECTIONS (No Mock Data)

| Source | API Endpoint | Auth Required | Implementation |
|--------|-------------|---------------|----------------|
| Reddit | `https://www.reddit.com/r/{subreddit}.json` | None (public) | Fetch top posts from subreddits |
| Reddit | `https://oauth.reddit.com/r/{subreddit}/search` | OAuth (optional for higher rate) | Search by keyword |
| X | `https://api.twitter.com/2/tweets/search/recent` | API Key + Bearer Token | Recent tweets search |
| HelloPeter | Web scraping required | None (public pages) | Scrape company reviews page |
| RSS | Already done | None | ✓ |

### Reddit API Implementation
```typescript
// No auth needed for basic subreddit fetching
const response = await fetch(`https://www.reddit.com/r/southafrica.json`);
const data = await response.json();
// Parse posts from data.data.children[].data
```

### X/Twitter API Implementation
```typescript
// Requires Bearer Token from developer.twitter.com
const response = await fetch('https://api.twitter.com/2/tweets/search/recent', {
  headers: {
    'Authorization': `Bearer ${TWITTER_BEARER_TOKEN}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    'query': 'search term lang:en',
    'max_results': 100
  })
});
```

### HelloPeter Implementation
```typescript
// Usecheerio or similar for web scraping
const response = await fetch('https://www.hellopeter.com/company/reviews');
const html = await response.text();
// Parse HTML to extract reviews
```

### Environment Variables Needed
Create `.env` file:
```
TWITTER_BEARER_TOKEN=your_bearer_token_here
REDDIT_CLIENT_ID=your_client_id (optional)
REDDIT_CLIENT_SECRET=your_client_secret (optional)
```

**Important:** Ensure each connector actually fetches and returns real data before considering the task complete.

---

## 5. File Locations

```
src/
├── domain/
│   └── entities/
│       └── Post.ts         # UPDATE - add sourcePlatform, sourceUrl
├── infrastructure/
│   └── sources/
│       ├── RedditConnector.ts   # NEW
│       ├── XConnector.ts        # NEW
│       └── HelloPeterConnector.ts # NEW
├── application/
│   └── services/
│       └── SourceService.ts     # NEW
├── presentation/
│   └── components/
│       └── Filters.tsx          # UPDATE - add source checkboxes
```

---

## 6. Verification Criteria - REAL DATA REQUIRED

| Check | How |
|-------|-----|
| **Reddit real data** | Fetch from Reddit API, verify actual posts appear with real titles/authors |
| **X real data** | Fetch from Twitter API, verify actual tweets appear |
| **HelloPeter real data** | Scrape HelloPeter, verify actual reviews appear |
| **Source displayed** | Each post shows platform icon with real source URL |
| Filter by source | Filter to only Reddit posts works |
| Unified format | All sources return same Post structure |

### Minimum Data Requirements
Before marking as complete, verify:
- [ ] At least 5 real posts from Reddit
- [ ] At least 5 real tweets from X
- [ ] At least 5 real reviews from HelloPeter
- [ ] All posts have: title, content, sourceUrl, sourcePlatform, createdAt

---

## 7. Running PI Agent

Copy-paste to PI Agent:

```
Build Phase 4: Multi-Source Integration & Reach-Back for marketRader.

PREREQUISITE: This must use REAL API endpoints - NO MOCK DATA.

Tasks:

ARCHITECT - Design unified source interface, decide connector locations

BACKEND:
- Update Post entity to include: sourcePlatform, sourceUrl, authorId
- Create RedditConnector - fetch REAL posts from https://www.reddit.com/r/{subreddit}.json
- Create XConnector - fetch REAL tweets from Twitter API (requires Bearer Token)
- Create HelloPeterConnector - scrape REAL reviews from HelloPeter website
- Create SourceService with unified interface
- Update existing fetch to support multiple sources

CRITICAL REQUIREMENTS:
1. Reddit: Use public endpoint, no auth needed for basic
2. X: Set up Twitter Developer account, get Bearer Token, use real API
3. HelloPeter: Scrape actual company reviews from hellopeter.com
4. ALL connectors must return REAL data, not mocks

Environment variables to set up:
- TWITTER_BEARER_TOKEN (get from developer.twitter.com)

FRONTEND:
- Add source filter checkboxes (Reddit, X, HelloPeter, RSS)
- Add platform icons to post display
- Show source breakdown on insight cards

INTEGRATOR - Ensure unified Post format across sources

TESTER - CRITICAL: Verify each source returns REAL data:
- Run the app
- Check Reddit posts are real (verify titles, authors from reddit.com)
- Check X tweets are real (verify from twitter.com)
- Check HelloPeter reviews are real (verify from hellopeter.com)
- At least 5 posts per source before marking complete

Files:
- src/domain/entities/Post.ts (update)
- src/infrastructure/sources/RedditConnector.ts
- src/infrastructure/sources/XConnector.ts
- src/infrastructure/sources/HelloPeterConnector.ts
- src/application/services/SourceService.ts
- src/presentation/components/Filters.tsx (update)
```

---

## 8. After Phase 4

Full v1 pipeline complete:
- ✓ Multi-source collection (Reddit, X, HelloPeter, RSS)
- ✓ Source tracking for reach-back
- ✓ AI synthesis (clustering → insights)
- ✓ Filtering (sentiment, volume, recency, source)
- ✓ Opportunity generation

**Future phases could include:**
- Market sizing data enrichment
- Automated reach-back to users
- Real-time alerts
- More sources (Instagram, Facebook, etc.)