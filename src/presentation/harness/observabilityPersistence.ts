import { MastraExecutionTrace } from '../../application/adapters/MastraPhaseExecutor';
import { HarnessRun } from '../../domain/entities/HarnessRun';
import { HarnessStatus } from '../../domain/value-objects/HarnessStatus';

const STORAGE_KEY = 'marketRadar.agents.observability.v1';

export interface PersistedTraceRecord {
  key: string;
  runId: string;
  phaseIndex: number;
  phaseName: string;
  runStatus: HarnessStatus;
  recordedAt: string;
  trace: MastraExecutionTrace;
}

export interface PersistedObservabilityState {
  runsById: Record<string, HarnessRun>;
  activeRunId: string | null;
  lastEventType: string | null;
  traceHistory: PersistedTraceRecord[];
}

interface SerializedObservabilityState {
  run?: unknown;
  runsById?: unknown;
  activeRunId?: unknown;
  lastEventType: unknown;
  traceHistory: unknown;
}

export function loadPersistedObservabilityState(): PersistedObservabilityState | null {
  if (typeof window === 'undefined') return null;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as SerializedObservabilityState;
    const legacyRun = reviveRun(parsed.run);
    const runsById = reviveRunsById(parsed.runsById, legacyRun);
    const activeRunId = resolveActiveRunId(parsed.activeRunId, legacyRun, runsById);
    const lastEventType = typeof parsed.lastEventType === 'string' ? parsed.lastEventType : null;
    const traceHistory = reviveTraceHistory(parsed.traceHistory);

    return {
      runsById,
      activeRunId,
      lastEventType,
      traceHistory,
    };
  } catch {
    return null;
  }
}

export function persistObservabilityState(state: PersistedObservabilityState): void {
  if (typeof window === 'undefined') return;

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function collectTraceRecordsFromRun(run: HarnessRun | null): PersistedTraceRecord[] {
  if (!run) return [];

  const records: PersistedTraceRecord[] = [];

  for (const phase of run.phases) {
    if (!hasMastraTrace(phase.result)) continue;

    records.push({
      key: createTraceRecordKey(run.id, phase.index),
      runId: run.id,
      phaseIndex: phase.index,
      phaseName: phase.name,
      runStatus: run.status,
      recordedAt: phase.completedAt?.toISOString() ?? run.updatedAt.toISOString(),
      trace: phase.result.trace,
    });
  }

  return records;
}

export function mergeTraceHistory(
  existing: PersistedTraceRecord[],
  incoming: PersistedTraceRecord[]
): PersistedTraceRecord[] {
  if (incoming.length === 0) return existing;

  const byKey = new Map<string, PersistedTraceRecord>();
  for (const trace of existing) {
    byKey.set(trace.key, trace);
  }
  for (const trace of incoming) {
    byKey.set(trace.key, trace);
  }

  return Array.from(byKey.values()).sort((left, right) => (
    Date.parse(right.recordedAt) - Date.parse(left.recordedAt)
  ));
}

export function hasMastraTrace(result: unknown): result is { trace: MastraExecutionTrace } {
  if (!result || typeof result !== 'object') return false;
  const trace = (result as { trace?: unknown }).trace;
  return Boolean(
    trace
    && typeof trace === 'object'
    && typeof (trace as MastraExecutionTrace).agentId === 'string'
    && Array.isArray((trace as MastraExecutionTrace).streamEvents)
  );
}

export function getTraceHistoryForRun(
  traceHistory: PersistedTraceRecord[],
  runId: string
): PersistedTraceRecord[] {
  return traceHistory.filter((trace) => trace.runId === runId);
}

export function mergeRunsById(
  existing: Record<string, HarnessRun>,
  incoming: HarnessRun
): Record<string, HarnessRun> {
  return {
    ...existing,
    [incoming.id]: incoming,
  };
}

function reviveRun(value: unknown): HarnessRun | null {
  if (!value || typeof value !== 'object') return null;

  const run = value as HarnessRun & {
    createdAt?: string;
    updatedAt?: string;
    completedAt?: string;
    phases: Array<Record<string, unknown>>;
  };

  if (!Array.isArray(run.phases) || typeof run.id !== 'string' || typeof run.status !== 'string') {
    return null;
  }

  return {
    ...run,
    createdAt: toDate(run.createdAt) ?? new Date(),
    updatedAt: toDate(run.updatedAt) ?? new Date(),
    completedAt: toDate(run.completedAt),
    phases: run.phases.map((phase) => ({
      ...phase,
      startedAt: toDate(phase.startedAt as string | undefined),
      completedAt: toDate(phase.completedAt as string | undefined),
    })) as HarnessRun['phases'],
  };
}

function reviveRunsById(value: unknown, legacyRun: HarnessRun | null): Record<string, HarnessRun> {
  const runsById: Record<string, HarnessRun> = {};

  if (value && typeof value === 'object') {
    for (const [runId, rawRun] of Object.entries(value as Record<string, unknown>)) {
      const run = reviveRun(rawRun);
      if (run && run.id === runId) {
        runsById[run.id] = run;
      }
    }
  }

  if (legacyRun) {
    runsById[legacyRun.id] = legacyRun;
  }

  return runsById;
}

function reviveTraceHistory(value: unknown): PersistedTraceRecord[] {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => item && typeof item === 'object')
    .map((item) => {
      const candidate = item as PersistedTraceRecord;
      if (
        typeof candidate.key !== 'string'
        || typeof candidate.runId !== 'string'
        || typeof candidate.phaseIndex !== 'number'
        || typeof candidate.phaseName !== 'string'
        || typeof candidate.recordedAt !== 'string'
        || !candidate.trace
      ) {
        return null;
      }

      return candidate;
    })
    .filter((item): item is PersistedTraceRecord => item !== null)
    .sort((left, right) => Date.parse(right.recordedAt) - Date.parse(left.recordedAt));
}

function createTraceRecordKey(runId: string, phaseIndex: number): string {
  return `${runId}:${phaseIndex}`;
}

function resolveActiveRunId(
  value: unknown,
  legacyRun: HarnessRun | null,
  runsById: Record<string, HarnessRun>
): string | null {
  if (typeof value === 'string' && runsById[value]) {
    return value;
  }

  if (legacyRun && runsById[legacyRun.id]) {
    return legacyRun.id;
  }

  return null;
}

function toDate(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
