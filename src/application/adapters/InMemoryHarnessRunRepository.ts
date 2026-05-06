import { HarnessRun } from '../../domain/entities/HarnessRun';
import { isTerminalHarnessStatus } from '../../domain/value-objects/HarnessStatus';
import { IHarnessRunRepository } from '../ports/IHarnessRunRepository';

export class InMemoryHarnessRunRepository implements IHarnessRunRepository {
  private readonly runs = new Map<string, HarnessRun>();

  async create(run: HarnessRun): Promise<HarnessRun> {
    this.runs.set(run.id, run);
    return run;
  }

  async update(run: HarnessRun): Promise<HarnessRun> {
    if (!this.runs.has(run.id)) {
      throw new Error(`Harness run not found: ${run.id}`);
    }
    this.runs.set(run.id, run);
    return run;
  }

  async findById(runId: string): Promise<HarnessRun | null> {
    return this.runs.get(runId) ?? null;
  }

  async findActiveByThread(threadId: string): Promise<HarnessRun | null> {
    return Array.from(this.runs.values()).find((run) => (
      run.threadId === threadId && !isTerminalHarnessStatus(run.status)
    )) ?? null;
  }
}
