export type PhaseStatus = 'pending' | 'running' | 'waiting_for_input' | 'completed' | 'failed' | 'skipped';

export const PhaseStatusValues: PhaseStatus[] = [
  'pending',
  'running',
  'waiting_for_input',
  'completed',
  'failed',
  'skipped',
];

export function isValidPhaseStatus(value: string): value is PhaseStatus {
  return PhaseStatusValues.includes(value as PhaseStatus);
}

export function isTerminalPhaseStatus(status: PhaseStatus): boolean {
  return status === 'completed' || status === 'failed' || status === 'skipped';
}
