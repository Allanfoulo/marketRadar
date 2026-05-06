import { action, mutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

type RedditPost = {
  id: string;
  title: string;
  selftext: string;
  url: string;
  author: string;
  created_utc: number;
};

export const fetchRedditSearch = action({
  args: {},
  handler: async (ctx) => {
    // In MVP, we hardcode the target or query watchlists
    // For now we will fetch posts from r/southafrica with a complaint keyword
    const searchQuery = "complaint OR issue OR down OR terrible";
    const sub = "southafrica";
    
    // Use Reddit JSON API
    const response = await fetch(
      `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(
        searchQuery
      )}&restrict_sr=1&sort=new&limit=25`
    );
    
    if (!response.ok) {
      console.error("Reddit API failed:", response.statusText);
      return;
    }
    
    const json = await response.json();
    const children = json.data?.children || [];
    
    for (const child of children) {
      const post: RedditPost = child.data;
      
      // We perform an internal mutation to insert and dedup
      await ctx.runMutation(internal.reddit.insertPost, {
        platform: "reddit",
        sourceUrl: post.url,
        authorHandle: post.author,
        content: `Title: ${post.title}\n\n${post.selftext}`,
        createdAt: new Date(post.created_utc * 1000).toISOString(),
        rawMetadata: post,
      });
    }
  },
});

export const insertPost = mutation({
  args: {
    platform: v.string(),
    sourceUrl: v.string(),
    authorHandle: v.string(),
    content: v.string(),
    createdAt: v.string(),
    rawMetadata: v.any(),
  },
  handler: async (ctx, args) => {
    // Dedup check
    const existing = await ctx.db
      .query("posts")
      .filter((q) => q.eq(q.field("sourceUrl"), args.sourceUrl))
      .first();
    
    if (!existing) {
      // Find a default watchlist or leave it empty? We need a tenantId and watchlistId
      // For MVP, we insert with placeholder strings or query a default Watchlist.
      const defaultWatchlist = await ctx.db.query("watchlists").first();
      
      const postId = await ctx.db.insert("posts", {
        tenantId: "default",
        platform: args.platform,
        sourceUrl: args.sourceUrl,
        authorHandle: args.authorHandle,
        content: args.content,
        createdAt: args.createdAt,
        fetchedAt: Date.now(),
        // Just linking to an arbitrary watchlist or creating a generic link.
        watchlistId: defaultWatchlist?._id,
        rawMetadata: args.rawMetadata,
      });

      // trigger Insight Agent processing queue
      await ctx.scheduler.runAfter(0, internal.ai.analyzePost, {
        postId,
        content: args.content,
      });
    }
  },
});
