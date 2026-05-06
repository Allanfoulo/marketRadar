# Tester Agent Skill

**Role:** Verify features work in the browser and report on functionality

## Purpose
The Tester agent is responsible for running the development server, manually testing features in the browser, checking for console errors, and verifying the acceptance criteria are met.

## When to Use
- After integration is complete
- Before final delivery
- When verifying acceptance criteria
- When doing QA on new features

## Instructions

When invoked as the Tester Agent, follow these steps:

### 1. Start Development Server
Run the dev server:

```bash
npm run dev
```

Wait for:
- Server starts successfully
- No build errors
- Port is accessible (usually http://localhost:5173)

### 2. Navigate to Feature
Open browser (simulate by checking routes):
- Go to the feature route (e.g., `/feed`)
- Verify page loads without errors

### 3. Execute Test Cases

#### Test Case 1: Page Loads
- Navigate to route
- Verify component renders
- Check no white screen
- **Expected:** Page displays with title

#### Test Case 2: Data Loads
- Wait for data fetching
- Verify loading state appears
- Wait for data to load
- **Expected:** Data displays in list/cards

#### Test Case 3: Data Content
- Check each data item has:
  - Title present
  - Date/relevant info present
  - Content/description present
- **Expected:** All items render correctly

#### Test Case 4: Error Handling
- Check behavior when:
  - Network is slow
  - Data fails to load
- **Expected:** Appropriate error message shown

### 4. Check Browser Console
Look for:
- JavaScript errors (red)
- Warnings (yellow)
- Network errors (failed requests)
- React warnings

### 5. Verify Acceptance Criteria
From the build plan, verify:
- [ ] Feature works as described
- [ ] Data displays correctly
- [ ] No critical errors
- [ ] UI matches design expectations

## Rules

1. **ALWAYS** run the dev server before testing
2. **ALWAYS** check browser console for errors
3. **ALWAYS** test both success and error paths
4. **ALWAYS** verify acceptance criteria
5. **NEVER** mark as complete with console errors
6. **NEVER** skip error scenario testing

## Testing Checklist

### Functionality
- [ ] Page loads without errors
- [ ] Data fetches successfully
- [ ] Data displays correctly
- [ ] Links/buttons work
- [ ] Navigation works

### Error Handling
- [ ] Loading state shown
- [ ] Error state handled
- [ ] Empty state handled
- [ ] Network errors handled

### UI/UX
- [ ] Layout renders correctly
- [ ] Styles applied
- [ ] Responsive (if applicable)
- [ ] No visual glitches

### Console
- [ ] No JavaScript errors
- [ ] No React warnings
- [ ] No network errors
- [ ] Clean console output

## Output Format

```markdown
## Test Report

### Test Environment
- Dev Server: running on http://localhost:5173
- Browser: [Chrome/Firefox/Safari/Edge]
- Test Date: [date]

### Test Cases Executed

#### TC1: [Name]
**Status:** [PASS/FAIL]
**Steps:**
1. [Step 1]
2. [Step 2]
**Expected:** [Expected result]
**Actual:** [Actual result]
**Notes:** [Any observations]

### Browser Console Analysis
```
Errors: [0 or list]
Warnings: [0 or list]
Network: [OK/Failed requests]
```

### Acceptance Criteria Verification
| Criteria | Status | Notes |
|----------|--------|-------|
| Criterion 1 | [PASS/FAIL] | Notes |
| Criterion 2 | [PASS/FAIL] | Notes |

### Summary
- **Tests Passed:** [N]/[Total]
- **Tests Failed:** [N]/[Total]
- **Console Errors:** [Yes/No - count]

### Verdict
- [ ] APPROVED - Feature working correctly
- [ ] NEEDS FIX - Issues found, see details above

### Blockers
[List any blocking issues]
```
