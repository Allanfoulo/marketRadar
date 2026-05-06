import { getCurrentHarnessPhase, resumeHarnessRun } from '../../../domain/entities/HarnessRun';
import { IHarnessEventPublisher } from '../../ports/IHarnessEventPublisher';
import { IHarnessRunRepository } from '../../ports/IHarnessRunRepository';

export interface ResumeHarnessInput {
  runId: string;
}

export interface ResumeHarnessDependencies {
  repository: IHarnessRunRepository;
  eventPublisher: IHarnessEventPublisher;
}

export async function resumeHarness(
  input: ResumeHarnessInput,
  dependencies: ResumeHarnessDependencies
) {
  const run = await dependencies.repository.findById(input.runId);
  if (!run) {
    throw new Error(`Harness run not found: ${input.runId}`);
  }

  const resumedRun = resumeHarnessRun(run);
  const savedRun = await dependencies.repository.update(resumedRun);

  await dependencies.eventPublisher.publish({
    type: 'harness_resumed',
    run: savedRun,
    phase: getCurrentHarnessPhase(savedRun),
    occurredAt: new Date(),
  });

  return savedRun;
}
