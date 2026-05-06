export type FileSource = 'agent' | 'sandbox' | 'upload';

export const FileSourceValues: FileSource[] = ['agent', 'sandbox', 'upload'];

export function isValidFileSource(value: string): value is FileSource {
  return FileSourceValues.includes(value as FileSource);
}
