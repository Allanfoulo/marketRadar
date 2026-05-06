import { HarnessDefinition } from '../../domain/entities/HarnessDefinition';
import { DuplicateHarnessRunError, HarnessRunTerminalError, InvalidHarnessDefinitionError } from '../../domain/exceptions/DomainErrors';
import { CollectingHarnessEventPublisher } from '../adapters/CollectingHarnessEventPublisher';
import { InMemoryHarnessRunRepository } from '../adapters/InMemoryHarnessRunRepository';
import { StaticPhaseExecutor } from '../adapters/StaticPhaseExecutor';
import { HarnessRegistry } from '../services/HarnessRegistry';
import { advanceHarnessPhase } from '../use-cases/harness/AdvanceHarnessPhase';
import { resumeHarness } from '../use-cases/harness/ResumeHarness';
import { triggerHarness } from '../use-cases/harness/TriggerHarness';

export interface HarnessStateMachineVerificationResult {
  passed: true;
  eventsPublished: number;
  completedRunId: string;
}

export async function runHarnessStateMachineVerification(): Promise<HarnessStateMachineVerificationResult> {
  const repository = new InMemoryHarnessRunRepository();
  const registry = new HarnessRegistry();
  const eventPublisher = new CollectingHarnessEventPublisher();
  const phaseExecutor = new StaticPhaseExecutor();
  const definition = createVerificationHarnessDefinition();

  registry.register(definition);

  const startedRun = await triggerHarness({
    tenantId: 'tenant-1',
    threadId: 'thread-1',
    harnessType: definition.type,
  }, { repository, registry, eventPublisher });

  assert(startedRun.status === 'running', 'Harness should start running');
  assert(startedRun.currentPhaseIndex === 0, 'Harness should start at phase 0');

  const afterPhaseOne = await advanceHarnessPhase({
    runId: startedRun.id,
  }, { repository, phaseExecutor, eventPublisher });

  assert(afterPhaseOne.status === 'running', 'Harness should keep running after phase 1');
  assert(afterPhaseOne.currentPhaseIndex === 1, 'Harness should advance to phase 1');

  const pausedForInput = await advanceHarnessPhase({
    runId: startedRun.id,
  }, { repository, phaseExecutor, eventPublisher });

  assert(pausedForInput.status === 'paused', 'Human-input phase should pause the run');
  assert(pausedForInput.phases[1].status === 'waiting_for_input', 'Human-input phase should wait for input');

  const resumedRun = await resumeHarness({
    runId: startedRun.id,
  }, { repository, eventPublisher });

  assert(resumedRun.status === 'running', 'Paused run should resume');
  assert(resumedRun.phases[1].status === 'running', 'Waiting phase should return to running');

  const afterHumanInput = await advanceHarnessPhase({
    runId: startedRun.id,
    resultOverride: { userInput: 'Verified context' },
  }, { repository, phaseExecutor, eventPublisher });

  assert(afterHumanInput.currentPhaseIndex === 2, 'Harness should advance to final phase');

  const completedRun = await advanceHarnessPhase({
    runId: startedRun.id,
  }, { repository, phaseExecutor, eventPublisher });

  assert(completedRun.status === 'completed', 'Harness should complete after final phase');

  await expectError(HarnessRunTerminalError, () => advanceHarnessPhase({
    runId: completedRun.id,
  }, { repository, phaseExecutor, eventPublisher }));

  await verifyDuplicateActiveRunProtection(definition);
  verifyInvalidDefinitionProtection();

  return {
    passed: true,
    eventsPublished: eventPublisher.events.length,
    completedRunId: completedRun.id,
  };
}

function createVerificationHarnessDefinition(): HarnessDefinition {
  return {
    type: 'verification_harness',
    name: 'Verification Harness',
    description: 'Build-safe harness used to verify state-machine transitions.',
    version: 1,
    phases: [
      {
        index: 0,
        name: 'Prepare Scope',
        phaseType: 'programmatic',
        description: 'Prepare initial scope.',
        workspaceInputs: [],
        workspaceOutput: 'scope.md',
      },
      {
        index: 1,
        name: 'Collect Human Context',
        phaseType: 'llm_human_input',
        description: 'Pause for user input.',
        workspaceInputs: ['scope.md'],
        workspaceOutput: 'human-context.md',
      },
      {
        index: 2,
        name: 'Generate Summary',
        phaseType: 'programmatic',
        description: 'Generate final summary.',
        workspaceInputs: ['scope.md', 'human-context.md'],
        workspaceOutput: 'summary.md',
      },
    ],
  };
}

async function verifyDuplicateActiveRunProtection(definition: HarnessDefinition): Promise<void> {
  const repository = new InMemoryHarnessRunRepository();
  const registry = new HarnessRegistry();
  const eventPublisher = new CollectingHarnessEventPublisher();
  registry.register(definition);

  await triggerHarness({
    tenantId: 'tenant-1',
    threadId: 'duplicate-thread',
    harnessType: definition.type,
  }, { repository, registry, eventPublisher });

  await expectError(DuplicateHarnessRunError, () => triggerHarness({
    tenantId: 'tenant-1',
    threadId: 'duplicate-thread',
    harnessType: definition.type,
  }, { repository, registry, eventPublisher }));
}

function verifyInvalidDefinitionProtection(): void {
  const registry = new HarnessRegistry();
  expectSyncError(InvalidHarnessDefinitionError, () => registry.register({
    type: 'invalid_harness',
    name: 'Invalid Harness',
    description: 'Invalid because phase indexes skip.',
    version: 1,
    phases: [
      {
        index: 1,
        name: 'Invalid First Phase',
        phaseType: 'programmatic',
        description: 'This should fail validation.',
        workspaceInputs: [],
        workspaceOutput: 'invalid.md',
      },
    ],
  }));
}

async function expectError(errorType: new (...args: never[]) => Error, action: () => Promise<unknown>): Promise<void> {
  try {
    await action();
  } catch (error) {
    if (error instanceof errorType) {
      return;
    }
    throw error;
  }

  throw new Error(`Expected error ${errorType.name}`);
}

function expectSyncError(errorType: new (...args: never[]) => Error, action: () => void): void {
  try {
    action();
  } catch (error) {
    if (error instanceof errorType) {
      return;
    }
    throw error;
  }

  throw new Error(`Expected error ${errorType.name}`);
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}
