import { HarnessRun } from '../../domain/entities/HarnessRun';
import { HarnessPhase } from '../../domain/entities/HarnessPhase';

export interface PhaseExecutionResult {
  output?: unknown;
  requiresHumanInput?: boolean;
  humanInputPrompt?: string;
}

export interface IPhaseExecutor {
  execute(phase: HarnessPhase, run: HarnessRun): Promise<PhaseExecutionResult>;
}
