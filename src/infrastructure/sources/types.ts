import { Platform } from '../../domain/value-objects/Platform';

/**
 * Unified post format returned by all source connectors
 */
export interface SourcePost {
  id: string;
  platform: Platform;
  sourceUrl: string;
  authorHandle: string;
  content: string;
  createdAt: Date;
  metadata?: {
    title?: string;
    score?: number;
    commentCount?: number;
    subreddit?: string; // For Reddit
    company?: string;   // For HelloPeter
    rating?: number;    // For HelloPeter
  };
}

export interface SourceConnector {
  readonly platform: Platform;
  readonly name: string;
  fetchPosts(options?: unknown): Promise<SourcePost[]>;
}

export interface RedditOptions {
  subreddit: string;
  sort?: 'new' | 'hot' | 'top';
  limit?: number;
}

export interface HelloPeterOptions {
  companySlug?: string; // e.g., "telkom" for hellopeter.com/telkom
  limit?: number;
}

export interface XOptions {
  query: string;
  limit?: number;
}

