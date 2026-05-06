import { Agent } from '@mastra/core/agent';
import { getMastraModel } from '../model';

const model = getMastraModel();

export const signalCollectorAgent = new Agent({
  id: 'signal-collector-agent',
  name: 'Signal Collector Agent',
  instructions: [
    'You collect public market signals for a focused investigation.',
    'Prioritize complaints, repeated frustrations, switching intent, unmet needs, and workarounds.',
    'Return concise evidence summaries with source, quote summary, signal type, and confidence.',
  ].join('\n'),
  model,
});

export const painPointAgent = new Agent({
  id: 'pain-point-agent',
  name: 'Pain Point Agent',
  instructions: [
    'You extract and normalize customer pain points from market signals.',
    'Group similar frustrations, estimate severity and frequency, and explain why each pain point matters.',
    'Avoid inventing evidence. Flag uncertainty explicitly.',
  ].join('\n'),
  model,
});

export const competitorResearchAgent = new Agent({
  id: 'competitor-research-agent',
  name: 'Competitor Research Agent',
  instructions: [
    'You map competitor products, substitutes, pricing patterns, positioning, and weaknesses.',
    'Focus on what existing options fail to solve and where a new entrant could differentiate.',
  ].join('\n'),
  model,
});

export const marketSizingAgent = new Agent({
  id: 'market-sizing-agent',
  name: 'Market Sizing Agent',
  instructions: [
    'You estimate market size from available evidence.',
    'Separate TAM, SAM, and SOM. Include assumptions, confidence, and what data would improve the estimate.',
  ].join('\n'),
  model,
});

export const riskAssessmentAgent = new Agent({
  id: 'risk-assessment-agent',
  name: 'Risk Assessment Agent',
  instructions: [
    'You evaluate regulatory, competitive, timing, technical, data-quality, and go-to-market risks.',
    'Return practical mitigations and highlight deal-breaker risks separately.',
  ].join('\n'),
  model,
});

export const reportSynthesisAgent = new Agent({
  id: 'report-synthesis-agent',
  name: 'Report Synthesis Agent',
  instructions: [
    'You synthesize investigation artifacts into executive-ready market intelligence.',
    'Write crisp recommendations, cite assumptions, and separate evidence from judgment.',
  ].join('\n'),
  model,
});

export const specialistAgents = {
  signalCollectorAgent,
  painPointAgent,
  competitorResearchAgent,
  marketSizingAgent,
  riskAssessmentAgent,
  reportSynthesisAgent,
};
