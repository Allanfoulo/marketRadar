import { action, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

export const analyzePost = action({
  args: {
    postId: v.id("posts"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    if (!OPENROUTER_API_KEY) {
      console.warn("Missing OPENROUTER_API_KEY, skipping AI analysis.");
      return;
    }

    const systemPrompt = `You are a market intelligence analyst. Your job is to read public social media posts and extract structured business insights from them. Focus specifically on identifying complaints, inefficiencies, unmet needs, or product frustrations that could represent business opportunities.
    
    Respond STRICTLY with JSON in the following schema:
    {
      "sentiment": "negative" | "neutral" | "positive",
      "pain_point": "short description of the core frustration",
      "topic": "primary subject such as CRM, payroll, telecom service",
      "industry": "industry classification",
      "summary": "one sentence summary of the post",
      "opportunity_score": number from 1 to 10,
      "urgency": "low" | "medium" | "high"
    }`;

    try {
      const response = await fetch(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "meta-llama/llama-3-8b-instruct:free", // Example free model on OpenRouter, can be changed
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: args.content },
            ],
          }),
        }
      );

      const data = await response.json();
      const contentStr = data.choices[0]?.message?.content;
      
      if (!contentStr) return;
      
      const insight = JSON.parse(contentStr);

      await ctx.runMutation(internal.ai.saveInsight, {
        postId: args.postId,
        sentiment: insight.sentiment,
        painPoint: insight.pain_point,
        topic: insight.topic,
        summary: insight.summary,
        opportunityScore: insight.opportunity_score,
        industry: insight.industry,
        urgency: insight.urgency,
      });
    } catch (e) {
      console.error("AI Analysis failed:", e);
    }
  },
});

export const saveInsight = internalMutation({
  args: {
    postId: v.id("posts"),
    sentiment: v.string(),
    painPoint: v.string(),
    topic: v.string(),
    summary: v.string(),
    opportunityScore: v.number(),
    industry: v.string(),
    urgency: v.string(),
  },
  handler: async (ctx, args) => {
    // We assume default tenant inside background worker for MVP
    await ctx.db.insert("insights", {
      tenantId: "default",
      postId: args.postId,
      sentiment: args.sentiment,
      painPoint: args.painPoint,
      topic: args.topic,
      summary: args.summary,
      opportunityScore: args.opportunityScore,
      industry: args.industry,
      urgency: args.urgency,
    });
  },
});
