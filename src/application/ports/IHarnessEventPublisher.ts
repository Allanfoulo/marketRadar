import { HarnessRun } from '../../domain/entities/HarnessRun';
import { HarnessPhase } from '../../domain/entities/HarnessPhase';

export type HarnessEventType =
  | 'harness_started'
  | 'harness_phase_started'
  | 'harness_phase_completed'
  | 'harness_human_input_required'
  | 'harness_paused'
  | 'harness_resumed'
  | 'harness_cancelled'
  | 'harness_completed'
  | 'harness_failed';

export interface HarnessEvent {
  type: HarnessEventType;
  run: HarnessRun;
  phase?: HarnessPhase;
  payload?: unknown;
  occurredAt: Date;
}

export interface IHarnessEventPublisher {
  publish(event: HarnessEvent): Promise<void>;
}
