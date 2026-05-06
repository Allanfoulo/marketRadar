import { HarnessPhase } from '../../domain/entities/HarnessPhase';
import { HarnessRun } from '../../domain/entities/HarnessRun';
import { IPhaseExecutor, PhaseExecutionResult } from '../ports/IPhaseExecutor';

type MastraAgentName =
  | 'market-intelligence-supervisor'
  | 'signal-collector-agent'
  | 'pain-point-agent'
  | 'competitor-research-agent'
  | 'market-sizing-agent'
  | 'risk-assessment-agent'
  | 'report-synthesis-agent';

interface MastraPhaseExecutorOptions {
  baseUrl?: string;
  defaultModelId?: string;
}

export interface MastraTraceEvent {
  type: string;
  timestamp: string;
  deltaPreview?: string;
}

export interface MastraExecutionTrace {
  agentId: MastraAgentName;
  endpoint: string;
  modelId?: string;
  startedAt: string;
  completedAt: string;
  durationMs: number;
  eventCount: number;
  streamEvents: MastraTraceEvent[];
}

export class MastraPhaseExecutor implements IPhaseExecutor {
  private readonly baseUrl: string;
  private readonly defaultModelId?: string;

  constructor(options: MastraPhaseExecutorOptions = {}) {
    this.baseUrl = options.baseUrl ?? (
      typeof import.meta !== 'undefined' && import.meta.env?.VITE_MASTRA_CHAT_BASE_URL
        ? import.meta.env.VITE_MASTRA_CHAT_BASE_URL
        : 'http://127.0.0.1:4111'
    );
    this.defaultModelId = options.defaultModelId;
  }

  async execute(phase: HarnessPhase, run: HarnessRun): Promise<PhaseExecutionResult> {
    if (phase.phaseType === 'llm_human_input') {
      return {
        requiresHumanInput: true,
        humanInputPrompt: `Provide context for ${phase.name}.`,
      };
    }

    const agentId = resolveAgentName(phase);
    const execution = await this.generateFromMastraAgent(agentId, buildPrompt(phase, run));

    return {
      output: {
        text: execution.text,
        runId: run.id,
        phaseIndex: phase.index,
        phaseName: phase.name,
        agent: agentId,
        workspaceOutput: phase.workspaceOutput,
        trace: execution.trace,
      },
    };
  }

  private async generateFromMastraAgent(agentId: MastraAgentName, prompt: string): Promise<{ text: string; trace: MastraExecutionTrace }> {
    const startedAt = Date.now();
    const endpoint = `${this.baseUrl}/chat/${agentId}`;
    const requestBody: Record<string, unknown> = {
      messages: [
        {
          id: crypto.randomUUID(),
          role: 'user',
          parts: [{ type: 'text', text: prompt }],
        },
      ],
    };

    if (this.defaultModelId) {
      requestBody.requestContext = { modelId: this.defaultModelId };
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const responseBody = await response.text();
      throw new Error(responseBody || `Mastra request failed with status ${response.status}`);
    }

    const body = await response.text();
    const parsed = readTextFromSse(body);
    const completedAt = Date.now();
    const trace: MastraExecutionTrace = {
      agentId,
      endpoint,
      modelId: this.defaultModelId,
      startedAt: new Date(startedAt).toISOString(),
      completedAt: new Date(completedAt).toISOString(),
      durationMs: completedAt - startedAt,
      eventCount: parsed.events.length,
      streamEvents: parsed.events,
    };

    if (!parsed.text.trim()) {
      throw new Error(`Mastra response for "${agentId}" did not include text output.`);
    }

    return {
      text: parsed.text,
      trace,
    };
  }
}

function resolveAgentName(phase: HarnessPhase): MastraAgentName {
  const normalizedName = phase.name.toLowerCase();

  if (normalizedName.includes('signal')) return 'signal-collector-agent';
  if (normalizedName.includes('pain')) return 'pain-point-agent';
  if (normalizedName.includes('competitor')) return 'competitor-research-agent';
  if (normalizedName.includes('sizing') || normalizedName.includes('market size')) return 'market-sizing-agent';
  if (normalizedName.includes('risk')) return 'risk-assessment-agent';
  if (normalizedName.includes('report') || normalizedName.includes('summary')) return 'report-synthesis-agent';

  return 'market-intelligence-supervisor';
}

function buildPrompt(phase: HarnessPhase, run: HarnessRun): string {
  return [
    `Harness run: ${run.harnessType} v${run.harnessVersion}`,
    `Thread: ${run.threadId}`,
    `Phase ${phase.index + 1}: ${phase.name}`,
    `Phase type: ${phase.phaseType}`,
    `Description: ${phase.description}`,
    `Workspace inputs: ${phase.workspaceInputs.length ? phase.workspaceInputs.join(', ') : 'none'}`,
    `Workspace output: ${phase.workspaceOutput}`,
    '',
    'Execute this phase as a bounded market intelligence task. Return concise markdown suitable for the workspace artifact.',
  ].join('\n');
}

function readTextFromSse(responseBody: string): { text: string; events: MastraTraceEvent[] } {
  const chunks: string[] = [];
  const events: MastraTraceEvent[] = [];

  for (const rawLine of responseBody.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line.startsWith('data:')) continue;

    const payload = line.slice('data:'.length).trim();
    if (!payload || payload === '[DONE]') continue;

    try {
      const event = JSON.parse(payload) as { type?: string; delta?: string };
      if (typeof event.type === 'string') {
        events.push({
          type: event.type,
          timestamp: new Date().toISOString(),
          deltaPreview: event.type === 'text-delta' && typeof event.delta === 'string'
            ? event.delta.slice(0, 120)
            : undefined,
        });
      }
      if (event.type === 'text-delta' && typeof event.delta === 'string') {
        chunks.push(event.delta);
      }
    } catch {
      // Ignore non-JSON SSE lines.
    }
  }

  return {
    text: chunks.join('').trim(),
    events,
  };
}
