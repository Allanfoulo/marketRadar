import { Platform, isValidPlatform } from '../value-objects/Platform';

export interface Post {
  id: string;
  tenantId: string;
  watchlistId?: string;
  platform: Platform;
  sourceUrl: string;
  authorHandle: string;
  content: string;
  createdAt: Date;
}

export interface CreatePostInput {
  platform: string;
  sourceUrl: string;
  authorHandle: string;
  content: string;
  watchlistId?: string;
}

export function createPost(input: CreatePostInput, tenantId: string): Post {
  if (!isValidPlatform(input.platform)) {
    throw new Error(`Invalid platform: ${input.platform}`);
  }
  if (!input.content || input.content.trim() === '') {
    throw new Error('Post content cannot be empty');
  }

  return {
    id: crypto.randomUUID(),
    tenantId,
    watchlistId: input.watchlistId,
    platform: input.platform as Platform,
    sourceUrl: input.sourceUrl,
    authorHandle: input.authorHandle,
    content: input.content,
    createdAt: new Date(),
  };
}
