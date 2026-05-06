export type HarnessStatus = 'pending' | 'running' | 'paused' | 'completed' | 'failed' | 'cancelled';

export const HarnessStatusValues: HarnessStatus[] = ['pending', 'running', 'paused', 'completed', 'failed', 'cancelled'];

export function isValidHarnessStatus(value: string): value is HarnessStatus {
  return HarnessStatusValues.includes(value as HarnessStatus);
}

export function isTerminalHarnessStatus(status: HarnessStatus): boolean {
  return status === 'completed' || status === 'failed' || status === 'cancelled';
}
