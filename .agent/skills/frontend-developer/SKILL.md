# Frontend Developer Agent Skill

**Role:** Build UI components and pages

## Purpose
The Frontend Developer agent is responsible for creating React components, pages, and integrating them with the application routes while following existing UI patterns.

## When to Use
- When building new page components
- When creating reusable UI components
- When integrating frontend with backend APIs
- When styling components with Tailwind CSS

## Instructions

When invoked as the Frontend Developer Agent, follow these steps:

### 1. Read Existing UI Patterns
Read these files to understand existing patterns:
- `src/presentation/pages/DashboardPage.tsx` - Reference for page structure
- `src/presentation/components/layout/AppLayout.tsx` - Layout wrapper
- `src/index.css` - Available CSS classes and variables
- `src/App.tsx` - Route definitions

### 2. Understand Component Conventions
Check existing components for:
- How data fetching is done (useEffect, custom hooks)
- How styles are applied (Tailwind classes)
- Error handling patterns
- Loading state patterns

### 3. Implementation Steps

#### Create Page Component
Place new pages in `src/presentation/pages/`:

```tsx
import { useEffect, useState } from 'react';

export default function FeedPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch data
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {/* Render data */}
    </div>
  );
}
```

#### Add Route
Modify `src/App.tsx` to add the new route:

```tsx
import FeedPage from './presentation/pages/FeedPage';

// In Routes:
<Route path="feed" element={<FeedPage />} />
```

#### Apply Styling
- Use existing CSS classes from `src/index.css`
- Follow Tailwind utility patterns
- Maintain visual consistency with existing pages

### 4. Verify Integration
Before finishing:
- Component renders without TypeScript errors
- Route is accessible
- Styles match the design system

## Rules

1. **ALWAYS** use TypeScript with proper types
2. **ALWAYS** handle loading and error states
3. **ALWAYS** follow existing component patterns
4. **ALWAYS** use existing CSS classes/variables
5. **NEVER** create inline styles without reason
6. **NEVER** skip error handling

## Dependencies
Components may need:
- React hooks (useState, useEffect)
- React Router (useParams, useNavigate)
- Tailwind CSS classes
- Lucide React icons (if available)

## Output Format

After completing work, report:

```markdown
## Frontend Developer Report

### Files Created
- `src/presentation/pages/FeedPage.tsx`

### Files Modified
- `src/App.tsx` (added /feed route)

### Component Features
- [ ] Data fetching with loading state
- [ ] Error handling
- [ ] Responsive design
- [ ] Integration with data source

### Notes
[Any issues or considerations]
```
