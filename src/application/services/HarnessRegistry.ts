import { HarnessDefinition, validateHarnessDefinition } from '../../domain/entities/HarnessDefinition';

export class HarnessRegistry {
  private readonly definitions = new Map<string, HarnessDefinition>();

  register(definition: HarnessDefinition): void {
    validateHarnessDefinition(definition);
    this.definitions.set(definition.type, definition);
  }

  get(type: string): HarnessDefinition {
    const definition = this.definitions.get(type);
    if (!definition) {
      throw new Error(`Harness definition not registered: ${type}`);
    }
    return definition;
  }

  list(): HarnessDefinition[] {
    return Array.from(this.definitions.values());
  }
}
