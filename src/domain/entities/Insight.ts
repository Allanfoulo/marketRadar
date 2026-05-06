import { Sentiment } from '../value-objects/Sentiment';
import { OpportunityScore, isValidOpportunityScore } from '../value-objects/OpportunityScore';

export interface Insight {
  id: string;
  tenantId: string;
  postId: string;
  sentiment: Sentiment;
  painPoint: string;
  topic: string;
  opportunityScore: OpportunityScore;
  industry: string;
  urgency: 'LOW' | 'MEDIUM' | 'HIGH';
  summary: string;
  createdAt: Date;
}

export interface CreateInsightInput {
  postId: string;
  sentiment: Sentiment;
  painPoint: string;
  topic: string;
  opportunityScore: number;
  industry: string;
  urgency?: 'LOW' | 'MEDIUM' | 'HIGH';
  summary: string;
}

export function createInsight(input: CreateInsightInput, tenantId: string): Insight {
  if (!isValidOpportunityScore(input.opportunityScore)) {
    throw new Error(`Invalid opportunity score: ${input.opportunityScore}. Must be between 0 and 10.`);
  }

  return {
    id: crypto.randomUUID(),
    tenantId,
    postId: input.postId,
    sentiment: input.sentiment,
    painPoint: input.painPoint,
    topic: input.topic,
    opportunityScore: input.opportunityScore,
    industry: input.industry,
    urgency: input.urgency || 'MEDIUM',
    summary: input.summary,
    createdAt: new Date(),
  };
}
