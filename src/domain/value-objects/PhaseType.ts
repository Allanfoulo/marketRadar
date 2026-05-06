export type PhaseType = 'programmatic' | 'llm_single' | 'llm_agent' | 'llm_batch_agents' | 'llm_human_input';

export const PhaseTypeValues: PhaseType[] = ['programmatic', 'llm_single', 'llm_agent', 'llm_batch_agents', 'llm_human_input'];

export function isValidPhaseType(value: string): value is PhaseType {
  return PhaseTypeValues.includes(value as PhaseType);
}
