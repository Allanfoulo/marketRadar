# Market Radar MVP: First Source Connector (Reddit JSON)

For the MVP, we will begin with **Reddit JSON endpoints**. Reddit is highly structured, easy to pull without headless browsers, and contains dense discussions of pain points. 

## Approach
* **Endpoint**: `https://www.reddit.com/r/{subreddit}/search.json?q={keyword}&restrict_sr=1&sort=new` or global search `https://www.reddit.com/search.json?q={keyword}&sort=new`
* **Trigger**: A Node.js cron job (or Convex scheduled function) running every 15-30 minutes for each active Watchlist keyword.

## Pipeline Steps
1. **Fetch**: Query the Reddit JSON API for the requested keywords.
2. **Normalize**: Map Reddit's fields (`title`, `selftext`, `url`, `author`, `created_utc`) to the Market Radar `posts` schema.
3. **Deduplicate**: Check Convex if `sourceUrl` already exists. If yes, skip. If no, insert into `posts`.
4. **Trigger Agent**: Once a new post is inserted, send its ID to the `insight_queue` for the Insight Agent to process.

## Next Target: HelloPeter (South African Focus)
Following Reddit, the next connector will be a **Firecrawl** integration targeting HelloPeter or specific public complaint boards for South African businesses.
