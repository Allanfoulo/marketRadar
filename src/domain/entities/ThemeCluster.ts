export interface ThemeCluster {
  id: string;
  tenantId: string;
  theme: string;
  summary: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  postIds: string[];
  postCount: number;
  createdAt: Date;
}

export interface CreateThemeClusterInput {
  theme: string;
  summary: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  postIds: string[];
}

export function createThemeCluster(
  input: CreateThemeClusterInput,
  tenantId: string
): ThemeCluster {
  if (!input.theme.trim()) {
    throw new Error('Theme is required');
  }
  if (!input.summary.trim()) {
    throw new Error('Summary is required');
  }
  if (!['LOW', 'MEDIUM', 'HIGH'].includes(input.severity)) {
    throw new Error('Severity must be LOW, MEDIUM, or HIGH');
  }
  if (!input.postIds || input.postIds.length === 0) {
    throw new Error('At least one post ID is required');
  }

  return {
    id: crypto.randomUUID(),
    tenantId,
    theme: input.theme.trim(),
    summary: input.summary.trim(),
    severity: input.severity,
    postIds: [...input.postIds],
    postCount: input.postIds.length,
    createdAt: new Date(),
  };
}
