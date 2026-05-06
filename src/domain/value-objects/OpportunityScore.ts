export type OpportunityScore = number;

export const MIN_OPPORTUNITY_SCORE = 0;
export const MAX_OPPORTUNITY_SCORE = 10;

export function createOpportunityScore(value: number): OpportunityScore {
  if (value < MIN_OPPORTUNITY_SCORE || value > MAX_OPPORTUNITY_SCORE) {
    throw new Error(`Opportunity score must be between ${MIN_OPPORTUNITY_SCORE} and ${MAX_OPPORTUNITY_SCORE}`);
  }
  return value as OpportunityScore;
}

export function isValidOpportunityScore(value: number): value is OpportunityScore {
  return value >= MIN_OPPORTUNITY_SCORE && value <= MAX_OPPORTUNITY_SCORE;
}
