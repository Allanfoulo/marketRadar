import { InMemoryHarnessRunRepository } from '../../application/adapters/InMemoryHarnessRunRepository';
import { MastraPhaseExecutor } from '../../application/adapters/MastraPhaseExecutor';
import { CollectingHarnessEventPublisher } from '../../application/adapters/CollectingHarnessEventPublisher';
import { createDefaultHarnessRegistry } from '../../application/harness/createDefaultHarnessRegistry';
import { advanceHarnessPhase } from '../../application/use-cases/harness/AdvanceHarnessPhase';
import { cancelHarnessRunUseCase } from '../../application/use-cases/harness/CancelHarnessRun';
import { pauseForHumanInput } from '../../application/use-cases/harness/PauseForHumanInput';
import { resumeHarness } from '../../application/use-cases/harness/ResumeHarness';
import { triggerHarness } from '../../application/use-cases/harness/TriggerHarness';
import { HarnessEvent } from '../../application/ports/IHarnessEventPublisher';
import { HarnessRun } from '../../domain/entities/HarnessRun';
import { HarnessStatus, isTerminalHarnessStatus } from '../../domain/value-objects/HarnessStatus';

interface StartHarnessInput {
  tenantId: string;
  threadId: string;
  harnessType: string;
}

export interface HarnessRuntimeState {
  runsById: Record<string, HarnessRun>;
  activeRunId: string | null;
  busyAction: string | null;
  errorMessage: string | null;
  events: HarnessEvent[];
}

interface HarnessRuntimeDependencies {
  repository: InMemoryHarnessRunRepository;
  phaseExecutor: MastraPhaseExecutor;
  eventPublisher: CollectingHarnessEventPublisher;
  registry: ReturnType<typeof createDefaultHarnessRegistry>;
}

const cancelReason = 'Cancelled from /agents control panel.';
const pausePrompt = 'Paused manually from /agents control panel.';

function createHarnessRuntimeDependencies(): HarnessRuntimeDependencies {
  return {
    repository: new InMemoryHarnessRunRepository(),
    phaseExecutor: new MastraPhaseExecutor(),
    eventPublisher: new CollectingHarnessEventPublisher(),
    registry: createDefaultHarnessRegistry(),
  };
}

export class HarnessRuntimeStore {
  private readonly dependencies = createHarnessRuntimeDependencies();

  private state: HarnessRuntimeState = {
    runsById: {},
    activeRunId: null,
    busyAction: null,
    errorMessage: null,
    events: [],
  };

  private readonly listeners = new Set<() => void>();

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly getSnapshot = (): HarnessRuntimeState => this.state;

  readonly getRunById = (runId: string): HarnessRun | null => this.state.runsById[runId] ?? null;

  readonly getEventsForRun = (runId: string): HarnessEvent[] => this.state.events.filter((event) => event.run.id === runId);

  readonly clearError = (): void => {
    this.setState((previous) => ({ ...previous, errorMessage: null }));
  };

  readonly startHarness = async (input: StartHarnessInput): Promise<HarnessRun | null> => (
    this.runAction('start', async () => triggerHarness(input, {
      repository: this.dependencies.repository,
      registry: this.dependencies.registry,
      eventPublisher: this.dependencies.eventPublisher,
    }))
  );

  readonly advancePhase = async (runId: string): Promise<HarnessRun | null> => (
    this.runAction('advance', async () => advanceHarnessPhase({
      runId,
    }, {
      repository: this.dependencies.repository,
      phaseExecutor: this.dependencies.phaseExecutor,
      eventPublisher: this.dependencies.eventPublisher,
    }))
  );

  readonly pauseHarness = async (runId: string): Promise<HarnessRun | null> => (
    this.runAction('pause', async () => pauseForHumanInput({
      runId,
      prompt: pausePrompt,
    }, {
      repository: this.dependencies.repository,
      eventPublisher: this.dependencies.eventPublisher,
    }))
  );

  readonly resumeHarness = async (runId: string): Promise<HarnessRun | null> => (
    this.runAction('resume', async () => resumeHarness({
      runId,
    }, {
      repository: this.dependencies.repository,
      eventPublisher: this.dependencies.eventPublisher,
    }))
  );

  readonly cancelHarness = async (runId: string): Promise<HarnessRun | null> => (
    this.runAction('cancel', async () => cancelHarnessRunUseCase({
      runId,
      reason: cancelReason,
    }, {
      repository: this.dependencies.repository,
      eventPublisher: this.dependencies.eventPublisher,
    }))
  );

  readonly submitHumanInput = async (runId: string, input: string): Promise<HarnessRun | null> => {
    const trimmedInput = input.trim();
    if (!trimmedInput) {
      this.setState((previous) => ({ ...previous, errorMessage: 'Human input is required before advancing this phase.' }));
      return null;
    }

    return this.runAction('submit-input', async () => {
      const resumedRun = await resumeHarness({
        runId,
      }, {
        repository: this.dependencies.repository,
        eventPublisher: this.dependencies.eventPublisher,
      });

      return advanceHarnessPhase({
        runId: resumedRun.id,
        resultOverride: {
          userInput: trimmedInput,
          submittedAt: new Date().toISOString(),
        },
      }, {
        repository: this.dependencies.repository,
        phaseExecutor: this.dependencies.phaseExecutor,
        eventPublisher: this.dependencies.eventPublisher,
      });
    });
  };

  readonly isRunTerminal = (runId: string): boolean => {
    const run = this.state.runsById[runId];
    return run ? isTerminalHarnessStatus(run.status as HarnessStatus) : false;
  };

  private async runAction(actionName: string, action: () => Promise<HarnessRun>): Promise<HarnessRun | null> {
    this.setState((previous) => ({
      ...previous,
      busyAction: actionName,
      errorMessage: null,
    }));

    try {
      const run = await action();
      this.setState((previous) => ({
        ...previous,
        runsById: {
          ...previous.runsById,
          [run.id]: run,
        },
        activeRunId: run.id,
        busyAction: null,
        errorMessage: null,
        events: [...this.dependencies.eventPublisher.events],
      }));
      return run;
    } catch (error) {
      this.setState((previous) => ({
        ...previous,
        busyAction: null,
        errorMessage: error instanceof Error ? error.message : String(error),
        events: [...this.dependencies.eventPublisher.events],
      }));
      return null;
    }
  }

  private setState(updater: (previous: HarnessRuntimeState) => HarnessRuntimeState): void {
    this.state = updater(this.state);
    this.listeners.forEach((listener) => listener());
  }
}

export const harnessRuntimeStore = new HarnessRuntimeStore();
