import { Platform } from '../../domain/value-objects/Platform';
import { Post, createPost } from '../../domain/entities/Post';
import { SourcePost } from '../../infrastructure/sources/types';
import { getRedditConnector, fetchFromReddit } from '../../infrastructure/sources/RedditConnector';
import { getHelloPeterConnector, fetchFromHelloPeter } from '../../infrastructure/sources/HelloPeterConnector';
import { getXConnector, fetchFromX } from '../../infrastructure/sources/XConnector';
import { fetchRssFeed } from '../../infrastructure/rss/RssFetcher';

export { Platform };

export interface SourceConfig {
  platform: Platform;
  enabled: boolean;
  options?: unknown;
}

export interface FetchFromAllSourcesOptions {
  reddit?: {
    subreddit: string;
    sort?: 'new' | 'hot' | 'top';
    limit?: number;
  };
  helloPeter?: {
    companySlug?: string;
    limit?: number;
  };
  xPlatform?: {
    query: string;
    limit?: number;
  };
  rss?: {
    url: string;
  };
}

const DEFAULT_RSS_FEED_URL =
  import.meta.env.VITE_DEFAULT_RSS_FEED_URL || 'https://hnrss.org/newest';

export interface FetchFromAllSourcesResult {
  posts: Post[];
  bySource: {
    reddit?: number;
    helloPeter?: number;
    xPlatform?: number;
    rss?: number;
    total: number;
  };
  errors: string[];
}

export type FetchFromMultipleSourcesResult = FetchFromAllSourcesResult;

export class SourceService {
  private sources: Map<Platform, { name: string; fetch: (options: unknown) => Promise<SourcePost[]> }>;

  constructor() {
    this.sources = new Map([
      [
        'REDDIT',
        {
          name: 'Reddit',
          fetch: async (options: unknown) => {
            const reddit = getRedditConnector();
            return reddit.fetchPosts(options as { subreddit: string; sort?: 'new' | 'hot' | 'top'; limit?: number });
          },
        },
      ],
      [
        'HELLOPETER',
        {
          name: 'HelloPeter',
          fetch: async (options: unknown) => {
            const helloPeter = getHelloPeterConnector();
            return helloPeter.fetchPosts(options as { companySlug?: string; limit?: number });
          },
        },
      ],
      [
        'X_PLATFORM',
        {
          name: 'X (Twitter)',
          fetch: async (options: unknown) => {
            const x = getXConnector();
            return x.fetchPosts(options as { query: string; limit?: number });
          },
        },
      ],
    ]);
  }

  /**
   * Get list of available sources
   */
  listSources(): { platform: Platform; name: string }[] {
    return Array.from(this.sources.entries()).map(([platform, config]) => ({
      platform,
      name: config.name,
    }));
  }

  /**
   * Fetch posts from a specific source
   */
  async fetchFromSource(platform: Platform, options: unknown, tenantId: string): Promise<Post[]> {
    const source = this.sources.get(platform);
    if (!source) {
      throw new Error(`Unknown source: ${platform}`);
    }

    const sourcePosts = await source.fetch(options);
    return this.convertToPosts(sourcePosts, tenantId);
  }

  /**
   * Fetch posts from ALL enabled sources
   * This is the main method for the Feed page
   */
  async fetchFromAllSources(
    options: FetchFromAllSourcesOptions,
    tenantId: string
  ): Promise<FetchFromAllSourcesResult> {
    const posts: Post[] = [];
    const bySource: FetchFromAllSourcesResult['bySource'] = {
      reddit: 0,
      helloPeter: 0,
      xPlatform: 0,
      rss: 0,
      total: 0,
    };
    const errors: string[] = [];

    // Fetch from Reddit
    if (options.reddit) {
      try {
        const redditPosts = await fetchFromReddit(options.reddit);
        const converted = this.convertToPosts(redditPosts, tenantId);
        posts.push(...converted);
        bySource.reddit = converted.length;
      } catch (error) {
        errors.push(`Reddit: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Fetch from HelloPeter
    if (options.helloPeter) {
      try {
        const helloPeterPosts = await fetchFromHelloPeter(options.helloPeter);
        const converted = this.convertToPosts(helloPeterPosts, tenantId);
        posts.push(...converted);
        bySource.helloPeter = converted.length;
      } catch (error) {
        errors.push(`HelloPeter: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Fetch from X (Twitter)
    if (options.xPlatform) {
      try {
        const xPosts = await fetchFromX(options.xPlatform);
        const converted = this.convertToPosts(xPosts, tenantId);
        posts.push(...converted);
        bySource.xPlatform = converted.length;
      } catch (error) {
        errors.push(`X (Twitter): ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Fetch from RSS
    if (options.rss) {
      try {
        const rssResult = await fetchRssFeed(options.rss.url, tenantId);
        posts.push(...rssResult.posts);
        bySource.rss = rssResult.posts.length;
        if (rssResult.error) {
          errors.push(`RSS: ${rssResult.error}`);
        }
      } catch (error) {
        errors.push(`RSS: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    bySource.total = posts.length;

    // Sort by date (newest first)
    posts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

    return {
      posts,
      bySource,
      errors,
    };
  }

  /**
   * Fetch from a subset of sources with a search query
   */
  async fetchFromMultipleSources(
    platforms: Platform[],
    query: string,
    tenantId: string = 'default-tenant',
    rssUrl: string = DEFAULT_RSS_FEED_URL
  ): Promise<FetchFromMultipleSourcesResult> {
    const options: FetchFromAllSourcesOptions = {};
    
    if (platforms.includes('REDDIT')) {
      options.reddit = { subreddit: 'all', limit: 20 }; // Using 'all' for general search
    }
    
    if (platforms.includes('HELLOPETER')) {
      options.helloPeter = { limit: 20 };
    }

    if (platforms.includes('X_PLATFORM')) {
      options.xPlatform = { query, limit: 20 };
    }

    if (platforms.includes('RSS')) {
      options.rss = { url: rssUrl };
    }
    
    const result = await this.fetchFromAllSources(options, tenantId);
    
    // Simple filter by query if the source doesn't support it natively yet
    let filteredPosts = result.posts;
    if (query) {
      const lowerQuery = query.toLowerCase();
      filteredPosts = result.posts.filter(p => 
        p.content.toLowerCase().includes(lowerQuery) || 
        p.authorHandle.toLowerCase().includes(lowerQuery)
      );
    }

    return {
      posts: filteredPosts,
      bySource: this.getSourceStats(filteredPosts),
      errors: result.errors,
    };
  }

  /**
   * Convert SourcePost to domain Post entity
   */
  private convertToPosts(sourcePosts: SourcePost[], tenantId: string): Post[] {
    return sourcePosts.map((sourcePost) =>
      createPost(
        {
          platform: sourcePost.platform,
          sourceUrl: sourcePost.sourceUrl,
          authorHandle: sourcePost.authorHandle,
          content: sourcePost.content,
        },
        tenantId
      )
    );
  }

  /**
   * Get source statistics
   */
  getSourceStats(posts: Post[]): {
    reddit: number;
    helloPeter: number;
    rss: number;
    xPlatform: number;
    total: number;
  } {
    return {
      reddit: posts.filter((p) => p.platform === 'REDDIT').length,
      helloPeter: posts.filter((p) => p.platform === 'HELLOPETER').length,
      rss: posts.filter((p) => p.platform === 'RSS').length,
      xPlatform: posts.filter((p) => p.platform === 'X_PLATFORM').length,
      total: posts.length,
    };
  }
}

// Singleton instance
let sourceServiceInstance: SourceService | null = null;

export function getSourceService(): SourceService {
  if (!sourceServiceInstance) {
    sourceServiceInstance = new SourceService();
  }
  return sourceServiceInstance;
}

// Convenience functions
export async function fetchAllSources(
  options: FetchFromAllSourcesOptions,
  tenantId: string
): Promise<FetchFromAllSourcesResult> {
  const service = getSourceService();
  return service.fetchFromAllSources(options, tenantId);
}
