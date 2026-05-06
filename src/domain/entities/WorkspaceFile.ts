import { FileSource } from '../value-objects/FileSource';
import { InvalidPathTraversalError } from '../exceptions/DomainErrors';

export interface WorkspaceFile {
  id: string;
  sessionId: string;
  path: string;
  content: string;
  source: FileSource;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWorkspaceFileInput {
  sessionId: string;
  path: string;
  content: string;
  source: FileSource;
}

export function createWorkspaceFile(input: CreateWorkspaceFileInput): WorkspaceFile {
  validateWorkspacePath(input.path);

  const now = new Date();
  return {
    id: crypto.randomUUID(),
    sessionId: input.sessionId,
    path: input.path,
    content: input.content,
    source: input.source,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateWorkspaceFile(file: WorkspaceFile, content: string, source: FileSource): WorkspaceFile {
  return {
    ...file,
    content,
    source,
    updatedAt: new Date(),
  };
}

export function validateWorkspacePath(path: string): void {
  const normalized = path.trim();
  if (!normalized || normalized.includes('..') || normalized.startsWith('/') || normalized.startsWith('\\')) {
    throw new InvalidPathTraversalError(path);
  }
}
