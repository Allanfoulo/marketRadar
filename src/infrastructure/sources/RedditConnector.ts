import { Platform } from '../../domain/value-objects/Platform';
import { SourcePost, RedditOptions } from './types';

/**
 * Reddit Connector - Fetches real posts from Reddit public API
 * No authentication required for basic subreddit fetching
 * Endpoint: https://www.reddit.com/r/{subreddit}.json
 */
export class RedditConnector {
  readonly platform: Platform = 'REDDIT';
  readonly name = 'Reddit';

  private baseUrl = 'https://www.reddit.com';
  private proxyBaseUrl = 'https://api.codetabs.com/v1/proxy/?quest=';

  /**
   * Fetch posts from a subreddit
   * @param options - subreddit name, sort order, limit
   * @returns Array of SourcePosts
   */
  async fetchPosts(options: RedditOptions): Promise<SourcePost[]> {
    const { subreddit, sort = 'new', limit = 25 } = options;

    try {
      console.log(`Fetching Reddit posts from r/${subreddit}...`);
      const targetUrl = `${this.baseUrl}/r/${subreddit}/${sort}.json?limit=${limit}&raw_json=1`;
      const data = await this.fetchRedditJson(targetUrl);
      return this.parsePosts(data.data?.children || []);
    } catch (error) {
      console.error('Error fetching from Reddit:', error);
      // Return empty array on error - don't break the app
      return [];
    }
  }

  /**
   * Search posts across Reddit
   * @param query - search query
   * @param limit - max results
   */
  async searchPosts(query: string, limit: number = 25): Promise<SourcePost[]> {
    try {
      console.log(`Searching Reddit for: ${query}`);
      const targetUrl = `${this.baseUrl}/search.json?q=${encodeURIComponent(query)}&limit=${limit}&sort=new&raw_json=1`;
      const data = await this.fetchRedditJson(targetUrl);
      return this.parsePosts(data.data?.children || []);
    } catch (error) {
      console.error('Error searching Reddit:', error);
      return [];
    }
  }

  private async fetchRedditJson(targetUrl: string): Promise<RedditApiResponse> {
    const urlsToTry = [
      targetUrl,
      `${this.proxyBaseUrl}${encodeURIComponent(targetUrl)}`,
    ];

    const errors: string[] = [];

    for (const url of urlsToTry) {
      try {
        const response = await fetch(url, {
          headers: {
            Accept: 'application/json',
          },
        });

        if (!response.ok) {
          errors.push(`${url} -> HTTP ${response.status} ${response.statusText}`);
          continue;
        }

        const body = await response.text();
        if (!body || body.trim().length === 0) {
          errors.push(`${url} -> empty response body`);
          continue;
        }

        let parsed: unknown;
        try {
          parsed = JSON.parse(body);
        } catch {
          const snippet = body.slice(0, 180).replace(/\s+/g, ' ').trim();
          errors.push(`${url} -> non-JSON response: "${snippet}"`);
          continue;
        }

        if (
          parsed &&
          typeof parsed === 'object' &&
          'data' in parsed &&
          parsed.data &&
          typeof parsed.data === 'object' &&
          'children' in parsed.data &&
          Array.isArray((parsed.data as { children?: unknown[] }).children)
        ) {
          return parsed as RedditApiResponse;
        }

        errors.push(`${url} -> unexpected JSON shape`);
      } catch (error) {
        errors.push(
          `${url} -> ${error instanceof Error ? error.message : 'unknown network error'}`
        );
      }
    }

    throw new Error(`Reddit fetch failed for all endpoints. ${errors.join(' | ')}`);
  }

  private parsePosts(children: unknown[]): SourcePost[] {
    return children
      .filter((child: unknown): child is { data: RedditPost } => {
        return child !== null &&
               typeof child === 'object' &&
               'data' in child &&
               child.data !== null;
      })
      .map((child) => this.parsePost(child.data))
      .filter((post): post is SourcePost => post !== null);
  }

  private parsePost(data: RedditPost): SourcePost | null {
    if (!data.title || !data.id) {
      return null;
    }

    return {
      id: `reddit-${data.id}`,
      platform: 'REDDIT',
      sourceUrl: `https://reddit.com${data.permalink || ''}`,
      authorHandle: data.author || 'unknown',
      content: this.formatContent(data.title, data.selftext),
      createdAt: new Date(data.created_utc * 1000), // Reddit uses Unix timestamp
      metadata: {
        title: data.title,
        score: data.score,
        commentCount: data.num_comments,
        subreddit: data.subreddit,
      },
    };
  }

  private formatContent(title: string, selftext?: string): string {
    if (selftext && selftext.trim()) {
      return `${title}\n\n${selftext}`;
    }
    return title;
  }
}

// Reddit post data structure from API
interface RedditPost {
  id: string;
  title: string;
  selftext?: string;
  author?: string;
  permalink?: string;
  created_utc: number;
  score?: number;
  num_comments?: number;
  subreddit?: string;
}

interface RedditApiResponse {
  data?: {
    children?: Array<{ data: RedditPost }>;
  };
}

// Singleton instance
let redditConnectorInstance: RedditConnector | null = null;

export function getRedditConnector(): RedditConnector {
  if (!redditConnectorInstance) {
    redditConnectorInstance = new RedditConnector();
  }
  return redditConnectorInstance;
}

export async function fetchFromReddit(options: RedditOptions): Promise<SourcePost[]> {
  const connector = getRedditConnector();
  return connector.fetchPosts(options);
}
