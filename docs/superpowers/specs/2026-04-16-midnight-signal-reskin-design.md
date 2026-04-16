# Midnight Signal Full-App Reskin Design

## Overview

MarketRader will receive a cohesive premium visual reskin across all existing app pages: Dashboard, Watchlists, Insights Feed, Opportunities, and Settings. The work is limited to UI presentation and shared styling. Existing routes, static page data, domain files, Convex files, and product behavior will remain unchanged.

The selected direction is **Midnight Signal**: an executive analytics interface with dark layered surfaces, champagne accents, cool slate borders, and high-contrast information hierarchy.

## Goals

- Replace the current light admin look with a cohesive dark premium dashboard system.
- Make every existing page feel like part of the same product.
- Improve hierarchy, density, and perceived quality without adding new product features.
- Preserve the current Vite React architecture and route structure.
- Keep interactions subtle, responsive, and accessible.

## Non-Goals

- No new data fetching, Convex schema changes, or backend changes.
- No route changes or new app sections.
- No new animation library.
- No landing-page rebuild.
- No large component extraction unless a tiny local helper is clearly needed while editing a page.

## Visual System

The reskin will use a dark executive analytics palette:

- App background: obsidian near-black.
- Primary surface: dark navy/charcoal panels.
- Secondary surface: slightly raised dark panels.
- Primary accent: champagne gold for active navigation, primary buttons, and high-value signal moments.
- Text: warm off-white for main copy, muted blue-gray for secondary text.
- Borders: low-contrast slate lines.
- Semantic colors: green for healthy/positive, red for negative/critical, orange for elevated opportunity/risk, blue only when needed for neutral information.

The interface will use subtle depth through CSS: radial background highlights, low-opacity panel gradients, thin borders, hover lift, and focus rings. Decorative blobs, oversized gradients, and unrelated imagery are out of scope.

## Architecture

The current application structure remains:

- `src/index.css` will become the main design-token and shared utility layer.
- `src/presentation/components/layout/AppLayout.tsx` will define the premium app shell, including the topbar and page content chrome.
- `src/presentation/components/layout/Sidebar.tsx` will define the command-style navigation rail.
- Page files under `src/presentation/pages/` will receive markup and class updates for layout, hierarchy, responsiveness, and consistency.

The implementation will continue using React, React Router, Tailwind CSS v4, and Lucide React already present in the repo.

## Shared UI Treatment

Existing shared classes will be upgraded rather than replaced:

- `.card`: dark premium panel with slate border, subtle inner highlight, and stable radius.
- `.btn-primary`: champagne action button with dark text, hover lift, focus ring, and stable dimensions.
- `.btn-secondary`: dark outlined tool button with muted text and border hover.
- `.input-search`: dark search/input surface with visible focus state.
- `.tab`, `.tab-active`, `.tab-inactive`: compact segmented controls suitable for dark surfaces.
- `.badge` and `.badge-primary`: compact labels with dark-surface contrast.

Global scrollbar, body background, typography smoothing, and reduced-motion handling will also be updated.

## App Shell

The sidebar becomes a command rail:

- Darker fixed rail with a compact champagne logo mark.
- Active route uses champagne fill or strong accent state.
- Inactive routes use muted blue-gray with hover elevation.
- Collapsed mode remains supported.
- Bottom user and system blocks become compact dark panels.

The topbar becomes a glassy tool surface:

- Dark translucent panel with border and blur.
- Search input blends into the shell.
- Primary action uses champagne.
- Notification and menu controls receive dark hover/focus states.
- Layout remains sticky at the top.

The content area gets a subtle radial-highlight background and responsive padding.

## Page Designs

### Dashboard

Dashboard will become the strongest example of the new system:

- Page header gains a small eyebrow label, stronger title, muted description, operational status pill, and date selector.
- Metric cards use dark raised panels, champagne/semantic icon treatments, and clearer trend states.
- Sentiment Timeline card becomes a premium non-interactive chart preview with dark grid treatment instead of a dashed empty state.
- Top Signals uses elevated list rows, clearer scores, compact signal dots, and a champagne analysis action.

### Watchlists

Watchlists will be restyled as a premium operations table:

- Header and controls match the app shell.
- Search/filter controls use dark surfaces.
- Table header, rows, keyword chips, source labels, status badges, and action buttons all move to the Midnight Signal palette.
- Table remains horizontally usable on smaller screens through overflow handling.

### Insights Feed

Insights Feed will become a high-signal review queue:

- Tabs use dark segmented styling.
- Cards emphasize source, author/time, sentiment, opportunity score, pain point, summary, and industry with clearer contrast.
- Hover state should suggest reviewability without changing behavior.
- Source and sentiment labels remain compact and readable.

### Opportunities

Opportunities will become decision cards:

- Filter/search controls match shared styling.
- Rows use dark panels with stronger score and status hierarchy.
- Opportunity score and action button stand out in champagne/orange.
- Industry and signal counts remain visible but secondary.
- Layout remains responsive without introducing a new detail view.

### Settings

Settings will become grouped configuration panels:

- Inputs and selects move to dark surfaces.
- Data source toggles receive premium dark/champagne styling.
- Configuration groups use consistent panel headers and icon accents.
- Save action uses the primary champagne button.

## Interactions

Interactions stay subtle and predictable:

- Buttons and cards use short hover transitions, a small lift, and border glow.
- Links and action controls receive visible hover states.
- Inputs and controls receive visible focus rings.
- `prefers-reduced-motion` disables lift/transition-heavy effects.

No new functional interactions will be added.

## Responsive Behavior

The app should remain usable at common desktop and tablet widths:

- Content grids stack naturally on narrow screens.
- Tables use overflow when needed rather than squeezing text into unreadable columns.
- Topbar controls wrap or compress without text overflow.
- Sidebar collapsed behavior remains intact.

## Testing

Implementation verification will include:

- `npm run build`
- `npm run lint`, if the existing lint setup runs successfully
- Starting the Vite dev server and providing the local URL for review

Manual visual review should include the five pages, sidebar expanded/collapsed states, hover/focus states, and at least one narrow viewport check.

## Risks

- Some page markup currently uses many hard-coded hex classes. The implementation must replace enough of them to prevent mixed light/dark styling.
- Tables can become cramped on small screens. Horizontal overflow is acceptable for this pass.
- Git currently reports a safe-directory ownership warning in this workspace. Git operations should use a local safe-directory override rather than changing global user config unless the user explicitly approves that.
