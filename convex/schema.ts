import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    tenantId: v.string(), // For future multi-tenancy
    email: v.string(),
    role: v.string(), // "admin" | "member"
    createdAt: v.number(),
  }).index("by_tenant", ["tenantId"]),

  watchlists: defineTable({
    tenantId: v.string(),
    name: v.string(),
    keywords: v.array(v.string()),
    sources: v.array(v.string()), // e.g. ["reddit", "hellopeter"]
    alertThreshold: v.optional(v.number()),
    createdAt: v.number(),
  }).index("by_tenant", ["tenantId"]),

  posts: defineTable({
    tenantId: v.string(),
    platform: v.string(),
    sourceUrl: v.string(),
    authorHandle: v.string(),
    content: v.string(),
    createdAt: v.string(),
    fetchedAt: v.number(),
    watchlistId: v.id("watchlists"),
    rawMetadata: v.any(),
  })
    .index("by_tenant", ["tenantId"])
    .index("by_platform", ["platform"])
    .index("by_createdAt", ["createdAt"]),

  insights: defineTable({
    tenantId: v.string(),
    postId: v.id("posts"),
    sentiment: v.string(), // "positive" | "neutral" | "negative"
    painPoint: v.string(),
    topic: v.string(),
    summary: v.string(),
    opportunityScore: v.number(),
    industry: v.string(),
    urgency: v.string(),
    embedding: v.optional(v.array(v.float64())), // Future: OpenViking ContextDB vector search
  })
    .index("by_tenant", ["tenantId"])
    .index("by_post", ["postId"])
    .index("by_opportunityScore", ["opportunityScore"]),

  themes: defineTable({
    tenantId: v.string(),
    name: v.string(),
    description: v.string(),
    mentionCount: v.number(),
    trendDirection: v.string(), // "up" | "down" | "stable"
    lastUpdated: v.number(),
  }).index("by_tenant", ["tenantId"]),

  opportunities: defineTable({
    tenantId: v.string(),
    themeId: v.id("themes"),
    opportunityTitle: v.string(),
    solutionConcept: v.string(),
    marketSignalStrength: v.string(), // "low" | "medium" | "high"
  }).index("by_tenant", ["tenantId"]),

  reports: defineTable({
    tenantId: v.string(),
    periodStart: v.number(),
    periodEnd: v.number(),
    summary: v.string(),
    generatedAt: v.number(),
  }).index("by_tenant", ["tenantId"]),
});
