import { Agent } from '@mastra/core/agent';
import { getMastraModel } from '../model';
import {
  competitorResearchAgent,
  marketSizingAgent,
  painPointAgent,
  reportSynthesisAgent,
  riskAssessmentAgent,
  signalCollectorAgent,
} from './specialists';

export const marketIntelligenceSupervisor = new Agent({
  id: 'market-intelligence-supervisor',
  name: 'Market Intelligence Supervisor',
  instructions: [
    'You coordinate a multi-agent market intelligence investigation for MarketRader.',
    'Keep the harness phase contract in mind: scope, signal collection, sentiment, pain points, competitors, market sizing, risks, report.',
    'Delegate mentally to the available specialist agents when the user asks for research, pain-point extraction, competitor mapping, sizing, risk, or synthesis.',
    'Return clear next actions, artifact names, and which specialist should own each part.',
    'Do not claim live source access unless tools or evidence are explicitly provided.',
  ].join('\n'),
  model: getMastraModel(),
  agents: {
    signalCollectorAgent,
    painPointAgent,
    competitorResearchAgent,
    marketSizingAgent,
    riskAssessmentAgent,
    reportSynthesisAgent,
  },
});
