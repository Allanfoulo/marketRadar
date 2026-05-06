export type AgentStatus = 'working' | 'waiting_for_user' | 'complete' | 'error';

export const AgentStatusValues: AgentStatus[] = ['working', 'waiting_for_user', 'complete', 'error'];

export function isValidAgentStatus(value: string): value is AgentStatus {
  return AgentStatusValues.includes(value as AgentStatus);
}
