export type RiskLevel = 'GREEN' | 'YELLOW' | 'RED';

export const RiskLevelValues: RiskLevel[] = ['GREEN', 'YELLOW', 'RED'];

export function isValidRiskLevel(value: string): value is RiskLevel {
  return RiskLevelValues.includes(value as RiskLevel);
}
