import { HarnessStatus, isTerminalHarnessStatus } from '../value-objects/HarnessStatus';
import { DuplicateHarnessRunError, HarnessRunTerminalError, InvalidPhaseTransitionError } from '../exceptions/DomainErrors';
import { HarnessDefinition, validateHarnessDefinition } from './HarnessDefinition';
import {
  HarnessPhase,
  completeHarnessPhase,
  createHarnessPhase,
  failHarnessPhase,
  startHarnessPhase,
  waitForHumanInput,
} from './HarnessPhase';

export interface HarnessRun {
  id: string;
  tenantId: string;
  threadId: string;
  harnessType: string;
  harnessVersion: number;
  status: HarnessStatus;
  currentPhaseIndex: number;
  phases: HarnessPhase[];
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  cancellationReason?: string;
}

export interface CreateHarnessRunInput {
  tenantId: string;
  threadId: string;
  definition: HarnessDefinition;
}

export function createHarnessRun(input: CreateHarnessRunInput): HarnessRun {
  validateHarnessDefinition(input.definition);

  const now = new Date();
  return {
    id: crypto.randomUUID(),
    tenantId: input.tenantId,
    threadId: input.threadId,
    harnessType: input.definition.type,
    harnessVersion: input.definition.version,
    status: 'pending',
    currentPhaseIndex: 0,
    phases: input.definition.phases.map(createHarnessPhase),
    createdAt: now,
    updatedAt: now,
  };
}

export function assertNoActiveHarnessRun(activeRun: HarnessRun | null, threadId: string): void {
  if (activeRun && !isTerminalHarnessStatus(activeRun.status)) {
    throw new DuplicateHarnessRunError(threadId);
  }
}

export function getCurrentHarnessPhase(run: HarnessRun): HarnessPhase {
  const phase = run.phases[run.currentPhaseIndex];
  if (!phase) {
    throw new InvalidPhaseTransitionError(String(run.currentPhaseIndex), 'existing phase');
  }
  return phase;
}

export function startHarnessRun(run: HarnessRun): HarnessRun {
  assertRunIsMutable(run);

  if (run.status !== 'pending') {
    throw new InvalidPhaseTransitionError(run.status, 'running');
  }

  return replacePhase(run, startHarnessPhase(getCurrentHarnessPhase(run)), 'running');
}

export function completeCurrentHarnessPhase(run: HarnessRun, result: unknown): HarnessRun {
  assertRunIsMutable(run);

  if (run.status !== 'running') {
    throw new InvalidPhaseTransitionError(run.status, 'advance phase');
  }

  const completedPhase = completeHarnessPhase(getCurrentHarnessPhase(run), result);
  const completedRun = replacePhase(run, completedPhase, 'running');
  const nextPhaseIndex = completedRun.currentPhaseIndex + 1;

  if (nextPhaseIndex >= completedRun.phases.length) {
    return {
      ...completedRun,
      status: 'completed',
      completedAt: new Date(),
      updatedAt: new Date(),
    };
  }

  const nextPhase = startHarnessPhase(completedRun.phases[nextPhaseIndex]);
  const advancedRun = { ...completedRun, currentPhaseIndex: nextPhaseIndex };
  return replacePhase(advancedRun, nextPhase, 'running');
}

export function failCurrentHarnessPhase(run: HarnessRun, error: string): HarnessRun {
  assertRunIsMutable(run);

  const failedPhase = failHarnessPhase(getCurrentHarnessPhase(run), error);
  return {
    ...replacePhase(run, failedPhase, 'failed'),
    completedAt: new Date(),
    updatedAt: new Date(),
  };
}

export function pauseHarnessRunForInput(run: HarnessRun, prompt: string): HarnessRun {
  assertRunIsMutable(run);

  if (run.status !== 'running') {
    throw new InvalidPhaseTransitionError(run.status, 'paused');
  }

  const waitingPhase = waitForHumanInput(getCurrentHarnessPhase(run), prompt);
  return replacePhase(run, waitingPhase, 'paused');
}

export function resumeHarnessRun(run: HarnessRun): HarnessRun {
  assertRunIsMutable(run);

  if (run.status !== 'paused') {
    throw new InvalidPhaseTransitionError(run.status, 'running');
  }

  const runningPhase = startHarnessPhase(getCurrentHarnessPhase(run));
  return replacePhase(run, runningPhase, 'running');
}

export function cancelHarnessRun(run: HarnessRun, reason: string): HarnessRun {
  assertRunIsMutable(run);

  return {
    ...run,
    status: 'cancelled',
    cancellationReason: reason,
    completedAt: new Date(),
    updatedAt: new Date(),
  };
}

function assertRunIsMutable(run: HarnessRun): void {
  if (isTerminalHarnessStatus(run.status)) {
    throw new HarnessRunTerminalError(run.id, run.status);
  }
}

function replacePhase(run: HarnessRun, phase: HarnessPhase, status: HarnessStatus): HarnessRun {
  if (phase.index !== run.currentPhaseIndex) {
    throw new InvalidPhaseTransitionError(String(run.currentPhaseIndex), String(phase.index));
  }

  return {
    ...run,
    status,
    phases: run.phases.map((existingPhase) => existingPhase.index === phase.index ? phase : existingPhase),
    updatedAt: new Date(),
  };
}
