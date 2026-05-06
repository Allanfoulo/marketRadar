# AI Prompt Contracts

These contracts govern the data passed between stages in the pipeline. We will use a structured output format like JSON Mode or Tool Calling with modern LLMs.

---

## 1. Insight Agent Contract
**Purpose**: Analyze individual posts to extract intelligence.
**Input Context**: `post.content`, `post.platform`, `post.authorHandle`
**System Prompt**: 
> You are a market intelligence analyst. Your job is to read public social media posts and extract structured business insights from them. Focus specifically on identifying complaints, inefficiencies, unmet needs, or product frustrations that could represent business opportunities.
**Output JSON Schema**:
```json
{
  "sentiment": "negative | neutral | positive",
  "pain_point": "short description of the core frustration",
  "topic": "primary subject such as CRM, payroll, telecom service",
  "industry": "industry classification",
  "summary": "one sentence summary of the post",
  "opportunity_score": "number from 1 to 10",
  "urgency": "low | medium | high"
}
```

---

## 2. Cluster Agent Contract
**Purpose**: Group similar posts into larger themes.
**Input Context**: An array of `insights` created over the last 24h.
**System Prompt**:
> You are a product research analyst tasked with identifying patterns in customer complaints. You will receive multiple insight records extracted from online posts. Your goal is to cluster them into themes representing recurring problems.
**Output JSON Schema**:
```json
{
  "themes": [
    {
      "theme_name": "short descriptive name",
      "description": "summary of the problem",
      "example_pain_points": ["example 1", "example 2"],
      "frequency_score": "1-10 estimate of how common the problem appears"
    }
  ]
}
```

---

## 3. Strategy Agent Contract
**Purpose**: Propose SaaS solutions to dominant themes.
**Input Context**: Output from the Cluster Agent (`themes`).
**System Prompt**:
> You are a startup strategist analyzing recurring customer pain points. Your task is to identify potential business opportunities based on these problems.
**Output JSON Schema**:
```json
{
  "opportunities": [
    {
      "opportunity_title": "short product idea",
      "problem_summary": "why customers are frustrated",
      "solution_concept": "description of a possible product or service",
      "target_customers": "who would use this solution",
      "market_signal_strength": "low | medium | high"
    }
  ]
}
```
