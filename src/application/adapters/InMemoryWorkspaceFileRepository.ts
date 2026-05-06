import { createWorkspaceFile, updateWorkspaceFile, validateWorkspacePath, WorkspaceFile } from '../../domain/entities/WorkspaceFile';
import { WorkspaceFileNotFoundError } from '../../domain/exceptions/DomainErrors';
import { IWorkspaceFileRepository, WriteWorkspaceFileInput } from '../ports/IWorkspaceFileRepository';

export class InMemoryWorkspaceFileRepository implements IWorkspaceFileRepository {
  private readonly files = new Map<string, WorkspaceFile>();

  async write(input: WriteWorkspaceFileInput): Promise<WorkspaceFile> {
    validateWorkspacePath(input.path);
    const key = this.key(input.sessionId, input.path);
    const existing = this.files.get(key);
    const file = existing
      ? updateWorkspaceFile(existing, input.content, input.source)
      : createWorkspaceFile(input);

    this.files.set(key, file);
    return file;
  }

  async read(sessionId: string, path: string): Promise<WorkspaceFile | null> {
    validateWorkspacePath(path);
    return this.files.get(this.key(sessionId, path)) ?? null;
  }

  async list(sessionId: string): Promise<WorkspaceFile[]> {
    return Array.from(this.files.values())
      .filter((file) => file.sessionId === sessionId)
      .sort((left, right) => left.path.localeCompare(right.path));
  }

  async delete(sessionId: string, path: string): Promise<void> {
    validateWorkspacePath(path);
    const key = this.key(sessionId, path);
    if (!this.files.delete(key)) {
      throw new WorkspaceFileNotFoundError(path, sessionId);
    }
  }

  private key(sessionId: string, path: string): string {
    return `${sessionId}:${path}`;
  }
}
