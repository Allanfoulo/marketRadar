import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, Bot, ExternalLink, Pause, Play, Radio, RotateCcw, Send, ShieldCheck, SkipForward, Square } from 'lucide-react';
import { InMemoryHarnessRunRepository } from '../../application/adapters/InMemoryHarnessRunRepository';
import { MastraExecutionTrace, MastraPhaseExecutor } from '../../application/adapters/MastraPhaseExecutor';
import { CollectingHarnessEventPublisher } from '../../application/adapters/CollectingHarnessEventPublisher';
import { createDefaultHarnessRegistry } from '../../application/harness/createDefaultHarnessRegistry';
import { advanceHarnessPhase } from '../../application/use-cases/harness/AdvanceHarnessPhase';
import { cancelHarnessRunUseCase } from '../../application/use-cases/harness/CancelHarnessRun';
import { pauseForHumanInput } from '../../application/use-cases/harness/PauseForHumanInput';
import { resumeHarness } from '../../application/use-cases/harness/ResumeHarness';
import { triggerHarness } from '../../application/use-cases/harness/TriggerHarness';
import { marketIntelligenceHarnessDefinition } from '../../application/harness/definitions/MarketIntelligenceHarness';
import { HarnessPhase } from '../../domain/entities/HarnessPhase';
import { HarnessRun } from '../../domain/entities/HarnessRun';
import { HarnessStatus } from '../../domain/value-objects/HarnessStatus';
import {
  collectTraceRecordsFromRun,
  getTraceHistoryForRun,
  loadPersistedObservabilityState,
  mergeRunsById,
  mergeTraceHistory,
  persistObservabilityState,
  PersistedTraceRecord,
} from '../harness/observabilityPersistence';
import PhaseProgress, { PhaseProgressItem } from '../components/harness/PhaseProgress';
import PlanPanel, { PlanItem } from '../components/harness/PlanPanel';
import WorkspacePanel, { WorkspaceFileItem } from '../components/harness/WorkspacePanel';
import MastraChatPanel from '../components/harness/MastraChatPanel';

interface HarnessRuntimeDependencies {
  repository: InMemoryHarnessRunRepository;
  phaseExecutor: MastraPhaseExecutor;
  eventPublisher: CollectingHarnessEventPublisher;
  registry: ReturnType<typeof createDefaultHarnessRegistry>;
}

const tenantId = 'local-tenant';
const threadId = 'agents-page-thread';
const cancelReason = 'Cancelled from /agents control panel.';
const pausePrompt = 'Paused manually from /agents control panel.';
const mastraStudioUrl = import.meta.env.VITE_MASTRA_CHAT_BASE_URL ?? 'http://127.0.0.1:4111';

function createHarnessRuntimeDependencies(): HarnessRuntimeDependencies {
  return {
    repository: new InMemoryHarnessRunRepository(),
    phaseExecutor: new MastraPhaseExecutor(),
    eventPublisher: new CollectingHarnessEventPublisher(),
    registry: createDefaultHarnessRegistry(),
  };
}

function toPhaseProgressItems(run: HarnessRun | null): PhaseProgressItem[] {
  if (!run) {
    return marketIntelligenceHarnessDefinition.phases.map((phase) => ({
      index: phase.index,
      name: phase.name,
      phaseType: phase.phaseType,
      description: phase.description,
      status: 'pending',
    }));
  }

  return run.phases.map((phase) => ({
    index: phase.index,
    name: phase.name,
    phaseType: phase.phaseType,
    description: phase.description,
    status: phase.status,
  }));
}

function toPlanItems(run: HarnessRun | null): PlanItem[] {
  if (!run) {
    return [
      {
        title: 'Start harness',
        detail: 'Create a new market intelligence run and begin phase execution.',
        status: 'pending',
      },
      {
        title: 'Advance phases',
        detail: 'Run each phase with Mastra-backed execution and track transitions.',
        status: 'pending',
      },
      {
        title: 'Handle human-input checkpoints',
        detail: 'Pause, resume, and submit scoped input when required by a phase.',
        status: 'pending',
      },
    ];
  }

  const currentPhase = run.phases[run.currentPhaseIndex];
  const remainingPhases = run.phases.filter((phase) => phase.status !== 'completed').length;

  return [
    {
      title: 'Run lifecycle',
      detail: `Run ${run.id.slice(0, 8)} is ${run.status}.`,
      status: toPlanStatus(run.status),
    },
    {
      title: 'Current phase',
      detail: currentPhase
        ? `${currentPhase.name} is ${currentPhase.status.split('_').join(' ')}.`
        : 'No active phase.',
      status: currentPhase && (currentPhase.status === 'running' || currentPhase.status === 'waiting_for_input')
        ? 'in_progress'
        : currentPhase && currentPhase.status === 'completed'
          ? 'completed'
          : 'pending',
    },
    {
      title: 'Remaining phases',
      detail: remainingPhases === 0
        ? 'All phases completed.'
        : `${remainingPhases} phase(s) remaining in this harness run.`,
      status: remainingPhases === 0 ? 'completed' : 'in_progress',
    },
  ];
}

function toWorkspaceItems(run: HarnessRun | null): WorkspaceFileItem[] {
  if (!run) {
    return marketIntelligenceHarnessDefinition.phases.map((phase) => ({
      path: phase.workspaceOutput,
      status: 'pending',
      description: `Pending artifact for "${phase.name}".`,
    }));
  }

  return run.phases.map((phase) => ({
    path: phase.workspaceOutput,
    status: phase.status === 'completed' ? 'ready' : 'pending',
    description: phase.status === 'completed'
      ? getPhaseOutputSummary(phase)
      : `Pending artifact for "${phase.name}".`,
  }));
}

function toPlanStatus(status: HarnessStatus): PlanItem['status'] {
  if (status === 'completed') return 'completed';
  if (status === 'running' || status === 'paused') return 'in_progress';
  return 'pending';
}

function getStatusLabel(status: HarnessStatus | null): string {
  if (!status) return 'Idle';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function getStatusTextClass(status: HarnessStatus | null): string {
  if (status === 'completed') return 'text-[#62D99C]';
  if (status === 'failed' || status === 'cancelled') return 'text-[#F87171]';
  if (status === 'paused') return 'text-[#FBBF24]';
  if (status === 'running') return 'text-[#7CA7FF]';
  return 'text-[#E0C46A]';
}

function getPhaseOutputSummary(phase: HarnessPhase): string {
  if (!phase.result) {
    return `Output generated for "${phase.name}".`;
  }

  if (typeof phase.result === 'string') {
    return phase.result.slice(0, 140);
  }

  if (typeof phase.result === 'object' && phase.result !== null) {
    const text = (phase.result as { text?: unknown }).text;
    if (typeof text === 'string' && text.trim()) {
      return text.slice(0, 140);
    }
  }

  return `Output generated for "${phase.name}".`;
}

export default function AgentsPage() {
  const runtimeRef = useRef<HarnessRuntimeDependencies | null>(null);
  if (!runtimeRef.current) {
    runtimeRef.current = createHarnessRuntimeDependencies();
  }

  const runtime = runtimeRef.current;

  const [run, setRun] = useState<HarnessRun | null>(null);
  const [runsById, setRunsById] = useState<Record<string, HarnessRun>>({});
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [humanInput, setHumanInput] = useState('');
  const [traceHistory, setTraceHistory] = useState<PersistedTraceRecord[]>([]);
  const [lastEventType, setLastEventType] = useState<string | null>(null);
  const [hasHydratedPersistence, setHasHydratedPersistence] = useState(false);

  const phases = useMemo(() => toPhaseProgressItems(run), [run]);
  const planItems = useMemo(() => toPlanItems(run), [run]);
  const workspaceFiles = useMemo(() => toWorkspaceItems(run), [run]);
  const runTraceHistory = useMemo(() => (
    run ? getTraceHistoryForRun(traceHistory, run.id) : []
  ), [run, traceHistory]);
  const latestTraceRecord = useMemo(() => runTraceHistory[0] ?? null, [runTraceHistory]);
  const latestTrace: MastraExecutionTrace | null = latestTraceRecord?.trace ?? null;

  const totalPhases = phases.length;
  const currentPhase = run ? run.phases[run.currentPhaseIndex] : null;
  const isBusy = busyAction !== null;
  const awaitingHumanInput = run?.status === 'paused' && currentPhase?.status === 'waiting_for_input';
  const canStart = !run || run.status === 'completed' || run.status === 'failed' || run.status === 'cancelled';
  const canAdvance = run?.status === 'running';
  const canPause = run?.status === 'running';
  const canResume = run?.status === 'paused';
  const canCancel = run?.status === 'running' || run?.status === 'paused';

  useEffect(() => {
    const persisted = loadPersistedObservabilityState();
    if (!persisted) {
      setHasHydratedPersistence(true);
      return;
    }

    setRunsById(persisted.runsById);
    for (const restoredRun of Object.values(persisted.runsById)) {
      void runtime.repository.create(restoredRun);
    }

    if (persisted.activeRunId && persisted.runsById[persisted.activeRunId]) {
      setRun(persisted.runsById[persisted.activeRunId]);
    }

    setLastEventType(persisted.lastEventType);
    setTraceHistory(persisted.traceHistory);
    setHasHydratedPersistence(true);
  }, [runtime]);

  useEffect(() => {
    const incoming = collectTraceRecordsFromRun(run);
    if (incoming.length === 0) return;
    setTraceHistory((previous) => mergeTraceHistory(previous, incoming));
  }, [run]);

  useEffect(() => {
    if (!hasHydratedPersistence) return;

    persistObservabilityState({
      runsById,
      activeRunId: run?.id ?? null,
      lastEventType,
      traceHistory,
    });
  }, [run, runsById, lastEventType, traceHistory, hasHydratedPersistence]);

  const runAction = useCallback(async (actionName: string, action: () => Promise<HarnessRun>) => {
    setBusyAction(actionName);
    setRuntimeError(null);

    try {
      const updatedRun = await action();
      setRun(updatedRun);
      setRunsById((previous) => mergeRunsById(previous, updatedRun));
      const latestEvent = runtime.eventPublisher.events[runtime.eventPublisher.events.length - 1];
      setLastEventType(latestEvent?.type ?? null);
    } catch (error) {
      setRuntimeError(error instanceof Error ? error.message : String(error));
      const latestEvent = runtime.eventPublisher.events[runtime.eventPublisher.events.length - 1];
      setLastEventType(latestEvent?.type ?? lastEventType);
    } finally {
      setBusyAction(null);
    }
  }, [lastEventType, runtime.eventPublisher]);

  const handleStartHarness = useCallback(async () => {
    if (!canStart) return;

    await runAction('start', () => triggerHarness({
      tenantId,
      threadId,
      harnessType: marketIntelligenceHarnessDefinition.type,
    }, {
      repository: runtime.repository,
      registry: runtime.registry,
      eventPublisher: runtime.eventPublisher,
    }));
  }, [canStart, runAction, runtime]);

  const handleAdvancePhase = useCallback(async () => {
    if (!run || !canAdvance) return;

    await runAction('advance', () => advanceHarnessPhase({
      runId: run.id,
    }, {
      repository: runtime.repository,
      phaseExecutor: runtime.phaseExecutor,
      eventPublisher: runtime.eventPublisher,
    }));
  }, [canAdvance, run, runAction, runtime]);

  const handlePauseHarness = useCallback(async () => {
    if (!run || !canPause) return;

    await runAction('pause', () => pauseForHumanInput({
      runId: run.id,
      prompt: pausePrompt,
    }, {
      repository: runtime.repository,
      eventPublisher: runtime.eventPublisher,
    }));
  }, [canPause, run, runAction, runtime]);

  const handleResumeHarness = useCallback(async () => {
    if (!run || !canResume) return;

    await runAction('resume', () => resumeHarness({
      runId: run.id,
    }, {
      repository: runtime.repository,
      eventPublisher: runtime.eventPublisher,
    }));
  }, [canResume, run, runAction, runtime]);

  const handleCancelHarness = useCallback(async () => {
    if (!run || !canCancel) return;

    await runAction('cancel', () => cancelHarnessRunUseCase({
      runId: run.id,
      reason: cancelReason,
    }, {
      repository: runtime.repository,
      eventPublisher: runtime.eventPublisher,
    }));
  }, [canCancel, run, runAction, runtime]);

  const handleSubmitHumanInput = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!run || !awaitingHumanInput) return;
    const trimmedInput = humanInput.trim();
    if (!trimmedInput) {
      setRuntimeError('Human input is required before advancing this phase.');
      return;
    }

    setBusyAction('submit-input');
    setRuntimeError(null);

    try {
      const resumedRun = await resumeHarness({
        runId: run.id,
      }, {
        repository: runtime.repository,
        eventPublisher: runtime.eventPublisher,
      });

      const updatedRun = await advanceHarnessPhase({
        runId: resumedRun.id,
        resultOverride: {
          userInput: trimmedInput,
          submittedAt: new Date().toISOString(),
        },
      }, {
        repository: runtime.repository,
        phaseExecutor: runtime.phaseExecutor,
        eventPublisher: runtime.eventPublisher,
      });

      setRun(updatedRun);
      setRunsById((previous) => mergeRunsById(previous, updatedRun));
      const latestEvent = runtime.eventPublisher.events[runtime.eventPublisher.events.length - 1];
      setLastEventType(latestEvent?.type ?? null);
      setHumanInput('');
    } catch (error) {
      setRuntimeError(error instanceof Error ? error.message : String(error));
    } finally {
      setBusyAction(null);
    }
  }, [awaitingHumanInput, humanInput, run, runtime]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="page-eyebrow">Deep mode</p>
          <h1 className="page-title mt-2">Agent Harness</h1>
          <p className="page-description">
            Monitor autonomous market investigations, phase progress, plans, and workspace artifacts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="badge status-success">
            <Radio className="h-3.5 w-3.5" />
            State machine verified
          </div>
          <button type="button" className="btn-primary" onClick={handleStartHarness} disabled={!canStart || isBusy}>
            <Play className="h-4 w-4" />
            {busyAction === 'start' ? 'Starting...' : 'Start Harness'}
          </button>
          <button type="button" className="btn-secondary" onClick={handleAdvancePhase} disabled={!canAdvance || isBusy}>
            <SkipForward className="h-4 w-4" />
            {busyAction === 'advance' ? 'Running...' : 'Run Phase'}
          </button>
          <button type="button" className="btn-secondary" onClick={handlePauseHarness} disabled={!canPause || isBusy}>
            <Pause className="h-4 w-4" />
            {busyAction === 'pause' ? 'Pausing...' : 'Pause'}
          </button>
          <button type="button" className="btn-secondary" onClick={handleResumeHarness} disabled={!canResume || isBusy}>
            <RotateCcw className="h-4 w-4" />
            {busyAction === 'resume' ? 'Resuming...' : 'Resume'}
          </button>
          <button type="button" className="btn-secondary" onClick={handleCancelHarness} disabled={!canCancel || isBusy}>
            <Square className="h-4 w-4" />
            {busyAction === 'cancel' ? 'Cancelling...' : 'Cancel'}
          </button>
        </div>
      </div>

      {runtimeError && (
        <div className="rounded-lg border border-[#F87171]/35 bg-[#F87171]/10 p-3 text-sm text-[#FCA5A5]">
          {runtimeError}
        </div>
      )}

      <section className="card">
        <div className="relative z-10 grid gap-5 lg:grid-cols-[1.6fr_1fr] lg:items-center">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <div className="metric-icon">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <p className="page-eyebrow">Active run</p>
                <h2 className="text-2xl font-extrabold text-[#F7F1E6]">{marketIntelligenceHarnessDefinition.name}</h2>
              </div>
            </div>
            <p className="max-w-3xl text-sm leading-6 text-[#B8C2D1]">
              {marketIntelligenceHarnessDefinition.description}
            </p>
            <p className="mt-2 text-xs text-[#8B98AA]">
              {run
                ? `Run ID: ${run.id} - Last event: ${lastEventType ?? 'none'}`
                : 'No active run yet. Start harness to initialize phase execution.'}
            </p>
            {run && (
              <Link to={`/agents/${run.id}`} className="btn-secondary mt-3 inline-flex">
                Inspect Session
              </Link>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            <div className="panel-muted p-3">
              <p className="text-xs font-bold text-[#8B98AA]">Status</p>
              <p className={`mt-1 text-lg font-extrabold ${getStatusTextClass(run?.status ?? null)}`}>
                {getStatusLabel(run?.status ?? null)}
              </p>
            </div>
            <div className="panel-muted p-3">
              <p className="text-xs font-bold text-[#8B98AA]">Phase</p>
              <p className="mt-1 text-lg font-extrabold text-[#F7F1E6]">
                {run ? Math.min(run.currentPhaseIndex + 1, totalPhases) : 0} / {totalPhases}
              </p>
            </div>
            <div className="panel-muted p-3">
              <p className="text-xs font-bold text-[#8B98AA]">Guardrails</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-extrabold text-[#62D99C]">
                <ShieldCheck className="h-4 w-4" />
                Active
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="relative z-10 mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="page-eyebrow">Backend visibility</p>
            <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Mastra Observability</h2>
            <p className="mt-2 text-sm leading-6 text-[#8B98AA]">
              Inspect backend execution flow for phase runs, including stream events and timing.
            </p>
          </div>
          <a href={mastraStudioUrl} target="_blank" rel="noreferrer" className="btn-secondary">
            <ExternalLink className="h-4 w-4" />
            Open Mastra Studio
          </a>
        </div>

        <div className="relative z-10">
          {!latestTrace ? (
            <div className="rounded-lg border border-dashed border-[#334257] p-4 text-sm leading-6 text-[#8B98AA]">
              No backend trace yet. Run a non-human phase to capture Mastra execution telemetry.
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="panel-muted p-3">
                  <p className="text-xs font-bold text-[#8B98AA]">Agent</p>
                  <p className="mt-1 text-sm font-extrabold text-[#F7F1E6]">{latestTrace.agentId}</p>
                </div>
                <div className="panel-muted p-3">
                  <p className="text-xs font-bold text-[#8B98AA]">Duration</p>
                  <p className="mt-1 text-sm font-extrabold text-[#E0C46A]">{latestTrace.durationMs} ms</p>
                </div>
                <div className="panel-muted p-3">
                  <p className="text-xs font-bold text-[#8B98AA]">Events</p>
                  <p className="mt-1 text-sm font-extrabold text-[#7CA7FF]">{latestTrace.eventCount}</p>
                </div>
                <div className="panel-muted p-3">
                  <p className="text-xs font-bold text-[#8B98AA]">Completed</p>
                  <p className="mt-1 text-xs font-extrabold text-[#F7F1E6]">{new Date(latestTrace.completedAt).toLocaleTimeString()}</p>
                </div>
              </div>
              <p className="text-xs text-[#8B98AA]">
                Endpoint: <span className="font-mono text-[#B8C2D1]">{latestTrace.endpoint}</span>
              </p>
              <p className="text-xs text-[#8B98AA]">
                Source: <span className="font-mono text-[#B8C2D1]">{latestTraceRecord?.runId}:{latestTraceRecord?.phaseIndex + 1}</span>
              </p>

              <div className="max-h-60 space-y-2 overflow-y-auto rounded-lg border border-[#263244] bg-[#0A0F16] p-3">
                {latestTrace.streamEvents.length === 0 ? (
                  <p className="text-xs text-[#8B98AA]">No stream events captured for this run.</p>
                ) : (
                  latestTrace.streamEvents.map((event, index) => (
                    <div key={`${event.type}-${index}`} className="flex items-start gap-3 rounded-lg border border-[#263244] bg-[#101722] p-2">
                      <Activity className="mt-0.5 h-3.5 w-3.5 text-[#E0C46A]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#F7F1E6]">{event.type}</p>
                        <p className="text-[11px] text-[#8B98AA]">{new Date(event.timestamp).toLocaleTimeString()}</p>
                        {event.deltaPreview && (
                          <p className="mt-1 text-xs text-[#B8C2D1]">{event.deltaPreview}</p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {awaitingHumanInput && (
        <section className="card">
          <div className="relative z-10 space-y-3">
            <p className="page-eyebrow">Human checkpoint</p>
            <h2 className="text-lg font-extrabold text-[#F7F1E6]">Input Required</h2>
            <p className="text-sm leading-6 text-[#B8C2D1]">
              {currentPhase?.humanInputPrompt ?? 'Provide additional context to continue this phase.'}
            </p>
            <form onSubmit={handleSubmitHumanInput} className="flex flex-col gap-3 sm:flex-row">
              <textarea
                value={humanInput}
                onChange={(event) => setHumanInput(event.target.value)}
                placeholder="Add scoped context for this phase..."
                className="input-search min-h-20 resize-none sm:min-h-12"
              />
              <button type="submit" className="btn-primary sm:self-start" disabled={isBusy}>
                <Send className="h-4 w-4" />
                {busyAction === 'submit-input' ? 'Submitting...' : 'Submit Input'}
              </button>
            </form>
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <PhaseProgress phases={phases} />
        <div className="space-y-6">
          <PlanPanel items={planItems} />
          <WorkspacePanel files={workspaceFiles} />
        </div>
      </div>

      <MastraChatPanel />
    </div>
  );
}
