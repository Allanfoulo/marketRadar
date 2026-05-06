import { OpportunityScore, isValidOpportunityScore } from '../value-objects/OpportunityScore';

export interface Opportunity {
  id: string;
  tenantId: string;
  themeId?: string;
  opportunityTitle: string;
  solutionConcept: string;
  marketSignalStrength: OpportunityScore;
  status: 'NEW' | 'INVESTIGATING' | 'VALIDATED' | 'REJECTED';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateOpportunityInput {
  opportunityTitle: string;
  solutionConcept: string;
  marketSignalStrength: number;
  themeId?: string;
}

export function createOpportunity(input: CreateOpportunityInput, tenantId: string): Opportunity {
  if (!isValidOpportunityScore(input.marketSignalStrength)) {
    throw new Error(`Invalid market signal strength: ${input.marketSignalStrength}. Must be between 0 and 10.`);
  }
  if (!input.opportunityTitle || input.opportunityTitle.trim() === '') {
    throw new Error('Opportunity title is required');
  }

  const now = new Date();
  return {
    id: crypto.randomUUID(),
    tenantId,
    themeId: input.themeId,
    opportunityTitle: input.opportunityTitle.trim(),
    solutionConcept: input.solutionConcept,
    marketSignalStrength: input.marketSignalStrength,
    status: 'NEW',
    createdAt: now,
    updatedAt: now,
  };
}
