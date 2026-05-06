# Dashboard Wireframe Structure

## Visual Concept
* **Theme**: Modern, clean analytical dashboard with dark/light mode. High-contrast cards for metrics, tailored color palette (e.g., slate grays with vibrant accents for positive/negative sentiment).
* **Framework**: Next.js App Router, TailwindCSS, Shadcn/UI (or custom Radix primitives). 

## Layout
**Sidebar Navigation (Left)**
* Logo: MarketRadar
* Links:
  * Overvew / Dashboard
  * Watchlists
  * Themes & Insights
  * Opportunities
  * Reports
  * Settings

**Top Header**
* Current active Watchlist selector (Dropdown)
* Global Date Range picker (e.g., Last 7 Days, Last 30 Days)
* User Profile / Avatar

## Page: Overview Dashboard
**Section 1: High-Level Metrics (Top Row Cards)**
* `Total Posts Collected` (with trend indicator e.g., ^ 12%)
* `Top Negative Keyword` 
* `High Severity Opportunities Found`

**Section 2: Trend & Themes Chart (Middle Row)**
* **Left Chart**: Sentimento Over Time (Line chart of neg/neu/pos mentions).
* **Right Panel**: Top Active Themes (List view of themes ranked by mention count).

**Section 3: Recent High-Signal Feed (Bottom Row)**
* A scrolling feed of the highest `opportunity_score` items discovered recently.
* Contains snippet of post, extracted pain point, and an action button to "View Detailed Context".

## Page: Watchlists
* Table list of all configured watchlists.
* "New Watchlist" modal: Input fields for Name, comma-separated keywords, toggle switches for data sources.

## Page: Opportunities
* Masonry grid of "Product Ideas".
* Each card shows: `Opportunity Title`, `Market Signal Strength` (badge: Red/Yellow/Green), and `Solution Concept`.
* Expanding the card shows the underlying clustered insights that formed it.
