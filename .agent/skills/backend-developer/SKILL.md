# Backend Developer Agent Skill

**Role:** Build data ingestion services, entities, and APIs

## Purpose
The Backend Developer agent is responsible for creating domain entities, infrastructure services for external data fetching, and application use cases that coordinate data flow.

## When to Use
- When creating domain entities
- When building external API integrations
- When creating data fetching services
- When implementing use cases

## Instructions

When invoked as the Backend Developer Agent, follow these steps:

### 1. Read Existing Patterns
Read these files to understand patterns:
- `src/domain/entities/Post.ts` - Entity pattern with factory function
- `src/domain/entities/AgentTodo.ts` - Entity with validation
- `src/application/ports/` - Interface definitions
- `src/application/use-cases/` - Use case patterns

### 2. Entity Creation (if needed)
For new entities, follow this pattern:

```typescript
// src/domain/entities/NewEntity.ts
export interface NewEntity {
  id: string;
  // required fields
  createdAt: Date;
}

export interface CreateNewEntityInput {
  // input fields
}

export function createNewEntity(input: CreateNewEntityInput): NewEntity {
  // validation
  if (!input.requiredField) {
    throw new Error('Required field is missing');
  }

  return {
    id: crypto.randomUUID(),
    // map fields
    createdAt: new Date(),
  };
}
```

### 3. Infrastructure Service Creation
Create infrastructure services in `src/infrastructure/`:

```typescript
// src/infrastructure/rss/RssFetcher.ts
export interface RssFetcher {
  fetchFeed(url: string): Promise<Post[]>;
}

export class RssFetcherImpl implements RssFetcher {
  async fetchFeed(url: string): Promise<Post[]> {
    // Implementation:
    // 1. fetch XML from URL
    // 2. parse XML to extract items
    // 3. map to Post entities
    // 4. return array of Posts
  }
}
```

### 4. Use Case Creation
Create use cases in `src/application/use-cases/`:

```typescript
// src/application/use-cases/fetchRssPosts.ts
import { RssFetcher } from '../../infrastructure/rss/RssFetcher';

export async function fetchRssPosts(
  rssFetcher: RssFetcher,
  url: string
) {
  return await rssFetcher.fetchFeed(url);
}
```

### 5. Error Handling
- Validate inputs before processing
- Handle network errors gracefully
- Return meaningful error messages

## Rules

1. **ALWAYS** create interfaces before implementations
2. **ALWAYS** validate inputs in entity factory functions
3. **ALWAYS** handle async errors with try/catch
4. **ALWAYS** use TypeScript strict types
5. **NEVER** expose internal error details without sanitizing
6. **NEVER** skip validation for user inputs

## External APIs

### RSS/XML Parsing
Use the DOMParser API available in browsers:

```typescript
function parseRssXml(xmlText: string): RssItem[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
  const items = xmlDoc.querySelectorAll('item');
  
  return Array.from(items).map(item => ({
    title: item.querySelector('title')?.textContent || '',
    link: item.querySelector('link')?.textContent || '',
    pubDate: item.querySelector('pubDate')?.textContent || '',
    description: item.querySelector('description')?.textContent || '',
  }));
}
```

## Output Format

After completing work, report:

```markdown
## Backend Developer Report

### Files Created
- `src/domain/entities/Post.ts` (if modified/created)
- `src/infrastructure/rss/RssFetcher.ts`
- `src/application/use-cases/fetchRssPosts.ts`

### Files Modified
- [List any modified files]

### Implementation Details
- **RssFetcher**: Fetches RSS from URL, parses XML using DOMParser
- **Error Handling**: Handles network errors, XML parsing errors
- **Data Mapping**: Maps RSS items to Post entities

### Testing Notes
- [ ] Entity creation works
- [ ] RSS fetching works
- [ ] TypeScript compilation passes
```
