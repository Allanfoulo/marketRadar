import { HarnessPhase } from '../../domain/entities/HarnessPhase';
import { HarnessRun } from '../../domain/entities/HarnessRun';
import { IPhaseExecutor, PhaseExecutionResult } from '../ports/IPhaseExecutor';

export class StaticPhaseExecutor implements IPhaseExecutor {
  async execute(phase: HarnessPhase, run: HarnessRun): Promise<PhaseExecutionResult> {
    if (phase.phaseType === 'llm_human_input') {
      return {
        requiresHumanInput: true,
        humanInputPrompt: `Provide input for ${phase.name}.`,
      };
    }

    return {
      output: {
        runId: run.id,
        phaseIndex: phase.index,
        phaseName: phase.name,
        workspaceOutput: phase.workspaceOutput,
      },
    };
  }
}
