import { HarnessRun } from '../../domain/entities/HarnessRun';

export interface IHarnessRunRepository {
  create(run: HarnessRun): Promise<HarnessRun>;
  update(run: HarnessRun): Promise<HarnessRun>;
  findById(runId: string): Promise<HarnessRun | null>;
  findActiveByThread(threadId: string): Promise<HarnessRun | null>;
}
