export class InvalidOpportunityScoreError extends Error {
  constructor(value: number) {
    super(`Opportunity score must be between 0 and 10, got: ${value}`);
    this.name = 'InvalidOpportunityScoreError';
  }
}

export class InvalidPhaseTransitionError extends Error {
  constructor(fromPhase: string, toPhase: string) {
    super(`Invalid phase transition from "${fromPhase}" to "${toPhase}". Phases must execute sequentially.`);
    this.name = 'InvalidPhaseTransitionError';
  }
}

export class DuplicateHarnessRunError extends Error {
  constructor(threadId: string) {
    super(`A harness is already running for thread "${threadId}". Only one active harness per thread is allowed.`);
    this.name = 'DuplicateHarnessRunError';
  }
}

export class WorkspaceFileNotFoundError extends Error {
  constructor(filePath: string, sessionId: string) {
    super(`Workspace file not found: "${filePath}" in session "${sessionId}"`);
    this.name = 'WorkspaceFileNotFoundError';
  }
}

export class InvalidPathTraversalError extends Error {
  constructor(path: string) {
    super(`Invalid path traversal detected: "${path}". Paths cannot contain ".." or start with "/".`);
    this.name = 'InvalidPathTraversalError';
  }
}

export class MaxDeepRoundsExceededError extends Error {
  constructor(maxRounds: number) {
    super(`Maximum deep mode rounds (${maxRounds}) exceeded. Agent must summarize and deliver results.`);
    this.name = 'MaxDeepRoundsExceededError';
  }
}

export class PhaseTimeoutError extends Error {
  constructor(phaseName: string, timeoutSeconds: number) {
    super(`Phase "${phaseName}" exceeded timeout of ${timeoutSeconds} seconds`);
    this.name = 'PhaseTimeoutError';
  }
}

export class InvalidHarnessDefinitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidHarnessDefinitionError';
  }
}

export class HarnessRunTerminalError extends Error {
  constructor(runId: string, status: string) {
    super(`Harness run "${runId}" is terminal with status "${status}" and cannot be changed.`);
    this.name = 'HarnessRunTerminalError';
  }
}
