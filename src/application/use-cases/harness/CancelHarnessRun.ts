import { cancelHarnessRun, getCurrentHarnessPhase } from '../../../domain/entities/HarnessRun';
import { IHarnessEventPublisher } from '../../ports/IHarnessEventPublisher';
import { IHarnessRunRepository } from '../../ports/IHarnessRunRepository';

export interface CancelHarnessRunInput {
  runId: string;
  reason: string;
}

export interface CancelHarnessRunDependencies {
  repository: IHarnessRunRepository;
  eventPublisher: IHarnessEventPublisher;
}

export async function cancelHarnessRunUseCase(
  input: CancelHarnessRunInput,
  dependencies: CancelHarnessRunDependencies
) {
  const run = await dependencies.repository.findById(input.runId);
  if (!run) {
    throw new Error(`Harness run not found: ${input.runId}`);
  }

  const cancelledRun = cancelHarnessRun(run, input.reason);
  const savedRun = await dependencies.repository.update(cancelledRun);

  await dependencies.eventPublisher.publish({
    type: 'harness_cancelled',
    run: savedRun,
    phase: getCurrentHarnessPhase(savedRun),
    payload: { reason: input.reason },
    occurredAt: new Date(),
  });

  return savedRun;
}
