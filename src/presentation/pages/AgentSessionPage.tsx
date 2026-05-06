import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, Clock3, ExternalLink } from 'lucide-react';
import { MastraExecutionTrace } from '../../application/adapters/MastraPhaseExecutor';
import { HarnessPhase } from '../../domain/entities/HarnessPhase';
import { HarnessRun } from '../../domain/entities/HarnessRun';
import { HarnessStatus } from '../../domain/value-objects/HarnessStatus';
import PhaseProgress, { PhaseProgressItem } from '../components/harness/PhaseProgress';
import WorkspacePanel, { WorkspaceFileItem } from '../components/harness/WorkspacePanel';
import {
  getTraceHistoryForRun,
  loadPersistedObservabilityState,
  PersistedTraceRecord,
} from '../harness/observabilityPersistence';

const mastraStudioUrl = import.meta.env.VITE_MASTRA_CHAT_BASE_URL ?? 'http://127.0.0.1:4111';

function toPhaseProgressItems(run: HarnessRun): PhaseProgressItem[] {
  return run.phases.map((phase) => ({
    index: phase.index,
    name: phase.name,
    phaseType: phase.phaseType,
    description: phase.description,
    status: phase.status,
  }));
}

function toWorkspaceItems(run: HarnessRun): WorkspaceFileItem[] {
  return run.phases.map((phase) => ({
    path: phase.workspaceOutput,
    status: phase.status === 'completed' ? 'ready' : 'pending',
    description: phase.status === 'completed'
      ? getPhaseOutputSummary(phase)
      : `Pending artifact for "${phase.name}".`,
  }));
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

function getStatusTextClass(status: HarnessStatus): string {
  if (status === 'completed') return 'text-[#62D99C]';
  if (status === 'failed' || status === 'cancelled') return 'text-[#F87171]';
  if (status === 'paused') return 'text-[#FBBF24]';
  if (status === 'running') return 'text-[#7CA7FF]';
  return 'text-[#E0C46A]';
}

function getLatestTrace(traceHistory: PersistedTraceRecord[]): MastraExecutionTrace | null {
  return traceHistory[0]?.trace ?? null;
}

export default function AgentSessionPage() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [run, setRun] = useState<HarnessRun | null>(null);
  const [traceHistory, setTraceHistory] = useState<PersistedTraceRecord[]>([]);

  useEffect(() => {
    if (!sessionId) return;

    const hydrate = (): void => {
      const persisted = loadPersistedObservabilityState();
      if (!persisted) {
        setRun(null);
        setTraceHistory([]);
        return;
      }

      setRun(persisted.runsById[sessionId] ?? null);
      setTraceHistory(getTraceHistoryForRun(persisted.traceHistory, sessionId));
    };

    hydrate();
    window.addEventListener('storage', hydrate);
    return () => window.removeEventListener('storage', hydrate);
  }, [sessionId]);

  const latestTrace = useMemo(() => getLatestTrace(traceHistory), [traceHistory]);
  const phases = useMemo(() => (run ? toPhaseProgressItems(run) : []), [run]);
  const workspaceFiles = useMemo(() => (run ? toWorkspaceItems(run) : []), [run]);

  if (!sessionId) {
    return (
      <div className="space-y-4">
        <h1 className="page-title">Session Not Found</h1>
        <p className="page-description">A session id is required to inspect a run.</p>
        <Link to="/agents" className="btn-secondary inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back To Harness
        </Link>
      </div>
    );
  }

  if (!run) {
    return (
      <div className="space-y-4">
        <h1 className="page-title">Session Not Found</h1>
        <p className="page-description">No persisted run was found for id <span className="font-mono">{sessionId}</span>.</p>
        <Link to="/agents" className="btn-secondary inline-flex">
          <ArrowLeft className="h-4 w-4" />
          Back To Harness
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="page-eyebrow">Session detail</p>
          <h1 className="page-title mt-2">Run Inspection</h1>
          <p className="page-description">Run <span className="font-mono">{run.id}</span></p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/agents" className="btn-secondary inline-flex">
            <ArrowLeft className="h-4 w-4" />
            Back To Harness
          </Link>
          <a href={mastraStudioUrl} target="_blank" rel="noreferrer" className="btn-secondary">
            <ExternalLink className="h-4 w-4" />
            Open Mastra Studio
          </a>
        </div>
      </div>

      <section className="card">
        <div className="relative z-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="panel-muted p-3">
            <p className="text-xs font-bold text-[#8B98AA]">Status</p>
            <p className={`mt-1 text-sm font-extrabold ${getStatusTextClass(run.status)}`}>{run.status}</p>
          </div>
          <div className="panel-muted p-3">
            <p className="text-xs font-bold text-[#8B98AA]">Phase</p>
            <p className="mt-1 text-sm font-extrabold text-[#F7F1E6]">{Math.min(run.currentPhaseIndex + 1, run.phases.length)} / {run.phases.length}</p>
          </div>
          <div className="panel-muted p-3">
            <p className="text-xs font-bold text-[#8B98AA]">Updated</p>
            <p className="mt-1 text-xs font-extrabold text-[#F7F1E6]">{new Date(run.updatedAt).toLocaleString()}</p>
          </div>
          <div className="panel-muted p-3">
            <p className="text-xs font-bold text-[#8B98AA]">Trace Records</p>
            <p className="mt-1 text-sm font-extrabold text-[#E0C46A]">{traceHistory.length}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="relative z-10 mb-4">
          <p className="page-eyebrow">Trace timeline</p>
          <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Mastra Execution History</h2>
        </div>
        {!latestTrace ? (
          <div className="rounded-lg border border-dashed border-[#334257] p-4 text-sm leading-6 text-[#8B98AA]">
            No traces were captured for this run yet.
          </div>
        ) : (
          <div className="space-y-3">
            {traceHistory.map((record) => (
              <div key={record.key} className="rounded-lg border border-[#263244] bg-[#101722] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-extrabold text-[#F7F1E6]">
                    Phase {record.phaseIndex + 1}: {record.phaseName}
                  </p>
                  <p className="text-xs text-[#8B98AA]">
                    <Clock3 className="mr-1 inline h-3 w-3" />
                    {new Date(record.recordedAt).toLocaleString()}
                  </p>
                </div>
                <p className="mt-1 text-xs text-[#8B98AA]">
                  Agent <span className="font-mono text-[#B8C2D1]">{record.trace.agentId}</span> - {record.trace.durationMs} ms - {record.trace.eventCount} events
                </p>
                <div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border border-[#263244] bg-[#0A0F16] p-2">
                  {record.trace.streamEvents.map((event, index) => (
                    <div key={`${record.key}-${event.type}-${index}`} className="flex items-start gap-2 rounded border border-[#263244] bg-[#101722] p-2">
                      <Activity className="mt-0.5 h-3.5 w-3.5 text-[#E0C46A]" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#F7F1E6]">{event.type}</p>
                        <p className="text-[11px] text-[#8B98AA]">{new Date(event.timestamp).toLocaleTimeString()}</p>
                        {event.deltaPreview && (
                          <p className="mt-1 text-xs text-[#B8C2D1]">{event.deltaPreview}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <PhaseProgress phases={phases} />
        <WorkspacePanel files={workspaceFiles} />
      </div>
    </div>
  );
}
