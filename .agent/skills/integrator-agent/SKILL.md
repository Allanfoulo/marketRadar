# Integrator Agent Skill

**Role:** Connect Frontend and Backend components and verify end-to-end functionality

## Purpose
The Integrator agent is responsible for ensuring the frontend can communicate with the backend, verifying the complete data flow works, and debugging any integration issues.

## When to Use
- After frontend and backend are built separately
- When connecting UI to data sources
- When verifying full data pipeline
- Before final testing

## Instructions

When invoked as the Integrator Agent, follow these steps:

### 1. Read All Components
Read the files to integrate:
- Frontend: `src/presentation/pages/[Page].tsx`
- Backend: `src/infrastructure/[Service]/[Service].ts`
- Use Case: `src/application/use-cases/*.ts`
- Entity: `src/domain/entities/*.ts`

### 2. Identify Connection Points
Determine:
- How frontend calls backend (direct import, API, or context)
- What data flows from backend to frontend
- What types need to match between layers

### 3. Wire Components Together

#### Import and Connect
Add necessary imports and wiring:

```tsx
// In the page component
import { RssFetcherImpl } from '../infrastructure/rss/RssFetcher';
import { fetchRssPosts } from '../application/use-cases/fetchRssPosts';

// In useEffect or handler
const rssFetcher = new RssFetcherImpl();
const posts = await fetchRssPosts(rssFetcher, url);
```

#### Verify Type Compatibility
Ensure:
- Frontend expects same types backend returns
- Entity types are properly exported/imported
- Async operations are properly awaited

### 4. Test Data Flow
Create a simple test to verify:

```typescript
// Test the full flow
async function testIntegration() {
  try {
    const fetcher = new RssFetcherImpl();
    const posts = await fetchRssPosts(fetcher, 'https://example.com/rss');
    console.log('Integration test passed:', posts.length, 'posts');
    return posts;
  } catch (error) {
    console.error('Integration test failed:', error);
    throw error;
  }
}
```

### 5. Fix Integration Issues
Common issues to fix:
- Missing exports/imports
- Type mismatches
- Async/sync mismatches
- CORS/network issues

## Rules

1. **ALWAYS** verify types match between FE and BE
2. **ALWAYS** test the full data flow
3. **ALWAYS** handle connection errors
4. **ALWAYS** confirm data reaches the UI
5. **NEVER** assume integration works without testing
6. **NEVER** skip error handling at integration points

## Integration Checkpoints

### Import Check
- [ ] Backend service imports correctly
- [ ] Use case imports correctly
- [ ] Entity types import correctly

### Type Check
- [ ] Backend return types match frontend expectations
- [ ] Entity interfaces match on both sides
- [ ] No type mismatches at integration points

### Data Flow Check
- [ ] Frontend calls backend correctly
- [ ] Backend returns expected data
- [ ] Data displays in UI
- [ ] Error states handled

### End-to-End Check
- [ ] Open page → data loads
- [ ] Network request succeeds
- [ ] Data transforms correctly
- [ ] UI renders data

## Output Format

```markdown
## Integration Report

### Components Integrated
- **Frontend:** `src/presentation/pages/FeedPage.tsx`
- **Backend:** `src/infrastructure/rss/RssFetcher.ts`
- **Use Case:** `src/application/use-cases/fetchRssPosts.ts`

### Connection Details
- Import path: `from '../infrastructure/rss/RssFetcher'`
- Service instantiation: `new RssFetcherImpl()`
- Data flow: FeedPage → use case → RssFetcher → RSS API → Posts

### Integration Steps Completed
- [ ] Backend service exported correctly
- [ ] Frontend imports backend
- [ ] Types match between layers
- [ ] Error handling at integration point
- [ ] Tested data flow

### Test Results
```
Test: RSS Feed Integration
Status: [PASS/FAIL]
Posts Retrieved: [N]
Errors: [none/specify]
```

### Issues Found & Fixed
1. [Issue description] → [Fix applied]

### Verification
- [ ] Full data pipeline works
- [ ] No console errors
- [ ] Data displays correctly
- [ ] Ready for Tester
```
