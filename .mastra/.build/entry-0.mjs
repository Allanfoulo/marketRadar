import { Mastra } from '@mastra/core/mastra';
import { chatRoute } from '@mastra/ai-sdk';
import { Agent } from '@mastra/core/agent';

"use strict";
function getMastraModel() {
  return process.env.MASTRA_MODEL ?? "openai/gpt-4o-mini";
}

"use strict";
const model = getMastraModel();
const signalCollectorAgent = new Agent({
  id: "signal-collector-agent",
  name: "Signal Collector Agent",
  instructions: [
    "You collect public market signals for a focused investigation.",
    "Prioritize complaints, repeated frustrations, switching intent, unmet needs, and workarounds.",
    "Return concise evidence summaries with source, quote summary, signal type, and confidence."
  ].join("\n"),
  model
});
const painPointAgent = new Agent({
  id: "pain-point-agent",
  name: "Pain Point Agent",
  instructions: [
    "You extract and normalize customer pain points from market signals.",
    "Group similar frustrations, estimate severity and frequency, and explain why each pain point matters.",
    "Avoid inventing evidence. Flag uncertainty explicitly."
  ].join("\n"),
  model
});
const competitorResearchAgent = new Agent({
  id: "competitor-research-agent",
  name: "Competitor Research Agent",
  instructions: [
    "You map competitor products, substitutes, pricing patterns, positioning, and weaknesses.",
    "Focus on what existing options fail to solve and where a new entrant could differentiate."
  ].join("\n"),
  model
});
const marketSizingAgent = new Agent({
  id: "market-sizing-agent",
  name: "Market Sizing Agent",
  instructions: [
    "You estimate market size from available evidence.",
    "Separate TAM, SAM, and SOM. Include assumptions, confidence, and what data would improve the estimate."
  ].join("\n"),
  model
});
const riskAssessmentAgent = new Agent({
  id: "risk-assessment-agent",
  name: "Risk Assessment Agent",
  instructions: [
    "You evaluate regulatory, competitive, timing, technical, data-quality, and go-to-market risks.",
    "Return practical mitigations and highlight deal-breaker risks separately."
  ].join("\n"),
  model
});
const reportSynthesisAgent = new Agent({
  id: "report-synthesis-agent",
  name: "Report Synthesis Agent",
  instructions: [
    "You synthesize investigation artifacts into executive-ready market intelligence.",
    "Write crisp recommendations, cite assumptions, and separate evidence from judgment."
  ].join("\n"),
  model
});
const specialistAgents = {
  signalCollectorAgent,
  painPointAgent,
  competitorResearchAgent,
  marketSizingAgent,
  riskAssessmentAgent,
  reportSynthesisAgent
};

"use strict";
const marketIntelligenceSupervisor = new Agent({
  id: "market-intelligence-supervisor",
  name: "Market Intelligence Supervisor",
  instructions: [
    "You coordinate a multi-agent market intelligence investigation for MarketRader.",
    "Keep the harness phase contract in mind: scope, signal collection, sentiment, pain points, competitors, market sizing, risks, report.",
    "Delegate mentally to the available specialist agents when the user asks for research, pain-point extraction, competitor mapping, sizing, risk, or synthesis.",
    "Return clear next actions, artifact names, and which specialist should own each part.",
    "Do not claim live source access unless tools or evidence are explicitly provided."
  ].join("\n"),
  model: getMastraModel(),
  agents: {
    signalCollectorAgent,
    painPointAgent,
    competitorResearchAgent,
    marketSizingAgent,
    riskAssessmentAgent,
    reportSynthesisAgent
  }
});

"use strict";
const mastra = new Mastra({
  agents: {
    marketIntelligenceSupervisor,
    ...specialistAgents
  },
  server: {
    port: 4111,
    host: "127.0.0.1",
    cors: {
      origin: "*",
      allowMethods: ["GET", "POST", "OPTIONS"],
      allowHeaders: ["Content-Type", "Authorization", "x-mastra-client-type"]
    },
    apiRoutes: [chatRoute({
      path: "/chat/:agentId",
      version: "v6"
    })]
  }
});

export { mastra };
