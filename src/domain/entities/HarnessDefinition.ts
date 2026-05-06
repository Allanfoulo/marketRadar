import { PhaseType } from '../value-objects/PhaseType';
import { InvalidHarnessDefinitionError } from '../exceptions/DomainErrors';

export interface PhaseDefinition {
  index: number;
  name: string;
  phaseType: PhaseType;
  description: string;
  workspaceInputs: string[];
  workspaceOutput: string;
  timeoutSeconds?: number;
}

export interface HarnessDefinition {
  type: string;
  name: string;
  description: string;
  version: number;
  phases: PhaseDefinition[];
}

export function validateHarnessDefinition(definition: HarnessDefinition): void {
  if (!definition.type.trim()) {
    throw new InvalidHarnessDefinitionError('Harness definition type is required');
  }

  if (!definition.name.trim()) {
    throw new InvalidHarnessDefinitionError('Harness definition name is required');
  }

  if (definition.phases.length === 0) {
    throw new InvalidHarnessDefinitionError('Harness definition must include at least one phase');
  }

  definition.phases.forEach((phase, expectedIndex) => {
    if (phase.index !== expectedIndex) {
      throw new InvalidHarnessDefinitionError(`Phase "${phase.name}" must use sequential index ${expectedIndex}`);
    }

    if (!phase.name.trim()) {
      throw new InvalidHarnessDefinitionError(`Phase at index ${phase.index} must have a name`);
    }

    if (!phase.workspaceOutput.trim()) {
      throw new InvalidHarnessDefinitionError(`Phase "${phase.name}" must declare a workspace output`);
    }
  });
}
