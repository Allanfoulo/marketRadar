import { Platform } from '../value-objects/Platform';

export interface Watchlist {
  id: string;
  tenantId: string;
  name: string;
  keywords: string[];
  sources: Platform[];
  alertThreshold?: number;
  status: 'ACTIVE' | 'PAUSED';
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateWatchlistInput {
  name: string;
  keywords: string[];
  sources: Platform[];
  alertThreshold?: number;
}

export interface UpdateWatchlistInput {
  id: string;
  name?: string;
  keywords?: string[];
  sources?: Platform[];
  alertThreshold?: number;
  status?: 'ACTIVE' | 'PAUSED';
}

export function createWatchlist(input: CreateWatchlistInput, tenantId: string): Watchlist {
  if (!input.name || input.name.trim() === '') {
    throw new Error('Watchlist name is required');
  }
  if (!input.keywords || input.keywords.length === 0) {
    throw new Error('At least one keyword is required');
  }
  if (!input.sources || input.sources.length === 0) {
    throw new Error('At least one source is required');
  }

  const now = new Date();
  return {
    id: crypto.randomUUID(),
    tenantId,
    name: input.name.trim(),
    keywords: input.keywords.map(k => k.trim()).filter(k => k),
    sources: input.sources,
    alertThreshold: input.alertThreshold,
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  };
}
