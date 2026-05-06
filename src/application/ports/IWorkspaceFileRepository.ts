import { WorkspaceFile } from '../../domain/entities/WorkspaceFile';
import { FileSource } from '../../domain/value-objects/FileSource';

export interface WriteWorkspaceFileInput {
  sessionId: string;
  path: string;
  content: string;
  source: FileSource;
}

export interface IWorkspaceFileRepository {
  write(input: WriteWorkspaceFileInput): Promise<WorkspaceFile>;
  read(sessionId: string, path: string): Promise<WorkspaceFile | null>;
  list(sessionId: string): Promise<WorkspaceFile[]>;
  delete(sessionId: string, path: string): Promise<void>;
}
