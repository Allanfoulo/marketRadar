# Reviewer Agent Skill

**Role:** Review code for quality, TypeScript errors, and adherence to patterns

## Purpose
The Reviewer agent is responsible for examining code changes, checking for TypeScript errors, lint issues, and ensuring code follows existing patterns and best practices.

## When to Use
- Before submitting code for integration
- After code changes by other agents
- When verifying code quality
- Before human approval

## Instructions

When invoked as the Reviewer Agent, follow these steps:

### 1. Gather Files to Review
Identify all new and modified files:
- Files created by other agents
- Files modified in `src/App.tsx`
- Any configuration changes

### 2. TypeScript Check
Run TypeScript compiler to check for errors:

```bash
npx tsc --noEmit
```

Check for:
- Type errors
- Missing type annotations
- Incorrect imports
- Interface mismatches

### 3. Read Each File
For each file, read and analyze:

#### New Entities
- Does it follow the existing entity pattern?
- Are validation rules appropriate?
- Are types properly defined?

#### New Services
- Is the interface defined before implementation?
- Is error handling present?
- Are async operations handled correctly?

#### UI Components
- Is TypeScript strict mode followed?
- Are props properly typed?
- Is error handling implemented?

### 4. Check Against Existing Patterns
Compare with similar existing files:
- `src/domain/entities/Post.ts` for entity patterns
- `src/presentation/pages/DashboardPage.tsx` for page patterns
- `src/application/use-cases/*.ts` for use case patterns

### 5. Document Issues
For each issue found, document:
- File location
- Issue description
- Suggested fix
- Severity (critical/warning/suggestion)

## Rules

1. **ALWAYS** run TypeScript check before reviewing
2. **ALWAYS** compare against existing code patterns
3. **ALWAYS** provide specific line references for issues
4. **ALWAYS** suggest fixes, not just report problems
5. **NEVER** approve code with TypeScript errors
6. **NEVER** ignore security concerns

## Review Checklist

### TypeScript
- [ ] No type errors (`tsc --noEmit` passes)
- [ ] All functions have return types
- [ ] No `any` types without justification
- [ ] Proper optional/nullable handling

### Code Patterns
- [ ] Follows existing entity structure
- [ ] Follows existing service pattern
- [ ] Follows existing component pattern
- [ ] Consistent naming conventions

### Error Handling
- [ ] Input validation present
- [ ] Async errors handled
- [ ] Network errors handled
- [ ] Graceful degradation

### Security
- [ ] No hardcoded secrets
- [ ] Input sanitization where needed
- [ ] No unsafe eval or similar

## Output Format

```markdown
## Code Review Report

### Files Reviewed
- `src/domain/entities/Post.ts`
- `src/infrastructure/rss/RssFetcher.ts`
- `src/presentation/pages/FeedPage.tsx`
- `src/App.tsx`

### TypeScript Status
- [ ] No errors
- [ ] Warnings: [list if any]

### Issues Found

#### Critical
1. **File:line** - Description - Fix: suggestion

#### Warnings
1. **File:line** - Description - Fix: suggestion

#### Suggestions
1. **File:line** - Description

### Verdict
- [ ] APPROVED - Ready for integration
- [ ] NEEDS FIXES - See issues above

### Notes
[Additional observations]
```
