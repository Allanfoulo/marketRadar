import { assertNoActiveHarnessRun, createHarnessRun, getCurrentHarnessPhase, startHarnessRun } from '../../../domain/entities/HarnessRun';
import { IHarnessEventPublisher } from '../../ports/IHarnessEventPublisher';
import { IHarnessRunRepository } from '../../ports/IHarnessRunRepository';
import { HarnessRegistry } from '../../services/HarnessRegistry';

export interface TriggerHarnessInput {
  tenantId: string;
  threadId: string;
  harnessType: string;
}

export interface TriggerHarnessDependencies {
  repository: IHarnessRunRepository;
  registry: HarnessRegistry;
  eventPublisher: IHarnessEventPublisher;
}

export async function triggerHarness(
  input: TriggerHarnessInput,
  dependencies: TriggerHarnessDependencies
) {
  const activeRun = await dependencies.repository.findActiveByThread(input.threadId);
  assertNoActiveHarnessRun(activeRun, input.threadId);

  const definition = dependencies.registry.get(input.harnessType);
  const startedRun = startHarnessRun(createHarnessRun({
    tenantId: input.tenantId,
    threadId: input.threadId,
    definition,
  }));

  const savedRun = await dependencies.repository.create(startedRun);
  const currentPhase = getCurrentHarnessPhase(savedRun);

  await dependencies.eventPublisher.publish({
    type: 'harness_started',
    run: savedRun,
    occurredAt: new Date(),
  });
  await dependencies.eventPublisher.publish({
    type: 'harness_phase_started',
    run: savedRun,
    phase: currentPhase,
    occurredAt: new Date(),
  });

  return savedRun;
}
