import { completeCurrentHarnessPhase, failCurrentHarnessPhase, getCurrentHarnessPhase, pauseHarnessRunForInput } from '../../../domain/entities/HarnessRun';
import { IHarnessEventPublisher } from '../../ports/IHarnessEventPublisher';
import { IHarnessRunRepository } from '../../ports/IHarnessRunRepository';
import { IPhaseExecutor } from '../../ports/IPhaseExecutor';

export interface AdvanceHarnessPhaseInput {
  runId: string;
  resultOverride?: unknown;
}

export interface AdvanceHarnessPhaseDependencies {
  repository: IHarnessRunRepository;
  phaseExecutor: IPhaseExecutor;
  eventPublisher: IHarnessEventPublisher;
}

export async function advanceHarnessPhase(
  input: AdvanceHarnessPhaseInput,
  dependencies: AdvanceHarnessPhaseDependencies
) {
  const run = await dependencies.repository.findById(input.runId);
  if (!run) {
    throw new Error(`Harness run not found: ${input.runId}`);
  }

  const phase = getCurrentHarnessPhase(run);

  try {
    const execution = input.resultOverride === undefined
      ? await dependencies.phaseExecutor.execute(phase, run)
      : { output: input.resultOverride };

    if (execution.requiresHumanInput) {
      const pausedRun = pauseHarnessRunForInput(run, execution.humanInputPrompt ?? 'Additional input is required.');
      const savedPausedRun = await dependencies.repository.update(pausedRun);
      await dependencies.eventPublisher.publish({
        type: 'harness_human_input_required',
        run: savedPausedRun,
        phase: getCurrentHarnessPhase(savedPausedRun),
        payload: { prompt: execution.humanInputPrompt },
        occurredAt: new Date(),
      });
      return savedPausedRun;
    }

    const advancedRun = completeCurrentHarnessPhase(run, execution.output);
    const savedRun = await dependencies.repository.update(advancedRun);
    const eventType = savedRun.status === 'completed' ? 'harness_completed' : 'harness_phase_completed';

    await dependencies.eventPublisher.publish({
      type: eventType,
      run: savedRun,
      phase,
      payload: execution.output,
      occurredAt: new Date(),
    });

    if (savedRun.status === 'running') {
      await dependencies.eventPublisher.publish({
        type: 'harness_phase_started',
        run: savedRun,
        phase: getCurrentHarnessPhase(savedRun),
        occurredAt: new Date(),
      });
    }

    return savedRun;
  } catch (error) {
    const failedRun = failCurrentHarnessPhase(run, error instanceof Error ? error.message : String(error));
    const savedFailedRun = await dependencies.repository.update(failedRun);
    await dependencies.eventPublisher.publish({
      type: 'harness_failed',
      run: savedFailedRun,
      phase,
      payload: { error },
      occurredAt: new Date(),
    });
    return savedFailedRun;
  }
}
