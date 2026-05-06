import { PhaseType } from '../value-objects/PhaseType';
import { PhaseStatus } from '../value-objects/PhaseStatus';
import { InvalidPhaseTransitionError } from '../exceptions/DomainErrors';
import { PhaseDefinition } from './HarnessDefinition';

export interface HarnessPhase {
  id: string;
  index: number;
  name: string;
  phaseType: PhaseType;
  description: string;
  status: PhaseStatus;
  workspaceInputs: string[];
  workspaceOutput: string;
  timeoutSeconds?: number;
  startedAt?: Date;
  completedAt?: Date;
  result?: unknown;
  error?: string;
  humanInputPrompt?: string;
}

export function createHarnessPhase(definition: PhaseDefinition): HarnessPhase {
  return {
    id: crypto.randomUUID(),
    index: definition.index,
    name: definition.name,
    phaseType: definition.phaseType,
    description: definition.description,
    status: 'pending',
    workspaceInputs: [...definition.workspaceInputs],
    workspaceOutput: definition.workspaceOutput,
    timeoutSeconds: definition.timeoutSeconds,
  };
}

export function startHarnessPhase(phase: HarnessPhase): HarnessPhase {
  if (phase.status !== 'pending' && phase.status !== 'waiting_for_input') {
    throw new InvalidPhaseTransitionError(phase.status, 'running');
  }

  return {
    ...phase,
    status: 'running',
    startedAt: phase.startedAt ?? new Date(),
    humanInputPrompt: undefined,
    error: undefined,
  };
}

export function completeHarnessPhase(phase: HarnessPhase, result: unknown): HarnessPhase {
  if (phase.status !== 'running') {
    throw new InvalidPhaseTransitionError(phase.status, 'completed');
  }

  return {
    ...phase,
    status: 'completed',
    completedAt: new Date(),
    result,
    error: undefined,
    humanInputPrompt: undefined,
  };
}

export function failHarnessPhase(phase: HarnessPhase, error: string): HarnessPhase {
  if (phase.status !== 'running' && phase.status !== 'waiting_for_input') {
    throw new InvalidPhaseTransitionError(phase.status, 'failed');
  }

  return {
    ...phase,
    status: 'failed',
    completedAt: new Date(),
    error,
  };
}

export function waitForHumanInput(phase: HarnessPhase, prompt: string): HarnessPhase {
  if (phase.status !== 'running') {
    throw new InvalidPhaseTransitionError(phase.status, 'waiting_for_input');
  }

  return {
    ...phase,
    status: 'waiting_for_input',
    humanInputPrompt: prompt,
  };
}
