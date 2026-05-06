import { HarnessEvent, IHarnessEventPublisher } from '../ports/IHarnessEventPublisher';

export class CollectingHarnessEventPublisher implements IHarnessEventPublisher {
  readonly events: HarnessEvent[] = [];

  async publish(event: HarnessEvent): Promise<void> {
    this.events.push(event);
  }
}
