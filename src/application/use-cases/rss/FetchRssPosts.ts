import { Post } from '../../../domain/entities/Post';
import { RssFetcherImpl } from '../../../infrastructure/rss/RssFetcher';

export interface FetchRssPostsInput {
  url: string;
  tenantId: string;
}

export interface FetchRssPostsResult {
  posts: Post[];
  error?: string;
}

export async function fetchRssPosts(input: FetchRssPostsInput): Promise<FetchRssPostsResult> {
  const fetcher = new RssFetcherImpl();
  return fetcher.fetchFeed(input.url, input.tenantId);
}
