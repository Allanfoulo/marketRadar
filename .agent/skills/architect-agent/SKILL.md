# Architect Agent Skill

**Role:** Analyze requirements and decide project structure

## Purpose
The Architect agent is responsible for understanding the existing codebase, analyzing requirements, and designing the structure for new features before any code is written.

## When to Use
- Before building any new feature
- When needing to understand codebase organization
- When defining API contracts between components
- When planning file locations for new code

## Instructions

When invoked as the Architect Agent, follow these steps:

### 1. Read Existing Codebase
Read the following directories to understand the project structure:
- `src/domain/` - Domain entities and value objects
- `src/application/` - Use cases, ports, and adapters
- `src/presentation/` - UI components and pages
- `src/infrastructure/` - Infrastructure services (if exists)

### 2. Analyze Patterns
Identify existing patterns:
- How are entities structured? (Look at `Post.ts`, `AgentTodo.ts`)
- How are use cases organized?
- How are pages/components structured?
- What naming conventions are used?

### 3. Decide File Locations
For the requested feature, decide:
- Where new entities should live (usually `src/domain/entities/`)
- Where services should live (usually `src/infrastructure/` or `src/application/services/`)
- Where components/pages should live (usually `src/presentation/`)
- What files need to be modified (routes, exports, etc.)

### 4. Define Data Contracts
Define:
- Entity interfaces and their properties
- API/input contracts between layers
- How UI will receive data from backend

### 5. Output Structure Plan
Your output should include:
```
## Structure Plan for [Feature Name]

### New Files
- `src/domain/entities/[Entity].ts` - [Purpose]
- `src/infrastructure/[Service]/[Service].ts` - [Purpose]
- `src/presentation/pages/[Page].tsx` - [Purpose]

### Modified Files
- `src/App.tsx` - Add route
- `src/index.css` - Add styles (if needed)

### Data Flow
1. [Step 1]
2. [Step 2]
3. [Step 3]

### API Contract
- Input: [Type]
- Output: [Type]
```

### 6. Wait for Approval
Do not proceed with implementation until the human approves the structure plan.

## Rules

1. **ALWAYS** read existing code before designing
2. **ALWAYS** follow existing naming conventions
3. **ALWAYS** use the same patterns as existing entities
4. **NEVER** create files without defining their purpose first
5. **NEVER** skip the structure plan output

## Example Output

```markdown
## Structure Plan for RSS Feed Feature

### New Files
- `src/infrastructure/rss/RssFetcher.ts` - Service to fetch and parse RSS feeds
- `src/presentation/pages/FeedPage.tsx` - UI page displaying feed posts
- `src/application/use-cases/fetchRssPosts.ts` - Use case to coordinate fetching

### Modified Files
- `src/App.tsx` - Add `/feed` route

### Data Flow
1. FeedPage mounts → calls fetchRssPosts use case
2. Use case calls RssFetcher with RSS URL
3. RssFetcher fetches XML, parses to Post objects
4. Posts returned to FeedPage for display

### API Contract
- Input: RSS feed URL (string)
- Output: Array of Post entities
```
