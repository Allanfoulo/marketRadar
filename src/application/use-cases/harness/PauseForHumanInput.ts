import { getCurrentHarnessPhase, pauseHarnessRunForInput } from '../../../domain/entities/HarnessRun';
import { IHarnessEventPublisher } from '../../ports/IHarnessEventPublisher';
import { IHarnessRunRepository } from '../../ports/IHarnessRunRepository';

export interface PauseForHumanInputInput {
  runId: string;
  prompt: string;
}

export interface PauseForHumanInputDependencies {
  repository: IHarnessRunRepository;
  eventPublisher: IHarnessEventPublisher;
}

export async function pauseForHumanInput(
  input: PauseForHumanInputInput,
  dependencies: PauseForHumanInputDependencies
) {
  const run = await dependencies.repository.findById(input.runId);
  if (!run) {
    throw new Error(`Harness run not found: ${input.runId}`);
  }

  const pausedRun = pauseHarnessRunForInput(run, input.prompt);
  const savedRun = await dependencies.repository.update(pausedRun);

  await dependencies.eventPublisher.publish({
    type: 'harness_paused',
    run: savedRun,
    phase: getCurrentHarnessPhase(savedRun),
    payload: { prompt: input.prompt },
    occurredAt: new Date(),
  });

  return savedRun;
}
