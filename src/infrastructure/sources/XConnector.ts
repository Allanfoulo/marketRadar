import { Platform } from '../../domain/value-objects/Platform';
import { SourcePost, XOptions } from './types';

interface XTweet {
  id: string;
  text: string;
  created_at: string;
  author_id: string;
  public_metrics?: {
    like_count?: number;
    reply_count?: number;
  };
}

interface XUser {
  id: string;
  username?: string;
}

/**
 * X (Twitter) Connector - Fetches tweets using Twitter API v2
 * Requires TWITTER_BEARER_TOKEN in environment
 */
export class XConnector {
  readonly platform: Platform = 'X_PLATFORM';
  readonly name = 'X (Twitter)';

  private baseUrl = '/api/twitter/2';

  /**
   * Search for recent tweets
   * @param options - search query, limit
   */
  async fetchPosts(options: XOptions): Promise<SourcePost[]> {
    const { query, limit = 10 } = options;
    const bearerToken = import.meta.env.VITE_TWITTER_BEARER_TOKEN;

    if (!bearerToken) {
      throw new Error(
        'Missing VITE_TWITTER_BEARER_TOKEN. X connector requires a real bearer token.'
      );
    }

    console.log(`Fetching tweets from X for query: ${query}...`);

    const searchUrl =
      `${this.baseUrl}/tweets/search/recent?query=${encodeURIComponent(query)}` +
      `&max_results=${limit}&tweet.fields=created_at,author_id,public_metrics` +
      `&expansions=author_id&user.fields=username,name`;

    const response = await fetch(searchUrl, {
      headers: {
        Authorization: `Bearer ${bearerToken}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Twitter API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    if (!data.data || !Array.isArray(data.data)) {
      throw new Error('Invalid Twitter response format');
    }

    return this.parseTweets(data.data, data.includes?.users || []);
  }

  private parseTweets(tweets: XTweet[], users: XUser[]): SourcePost[] {
    return tweets.map((tweet) => ({
      id: `x-${tweet.id}`,
      platform: 'X_PLATFORM',
      sourceUrl: `https://x.com/i/web/status/${tweet.id}`,
      authorHandle: this.getAuthorHandle(tweet.author_id, users),
      content: tweet.text,
      createdAt: new Date(tweet.created_at),
      metadata: {
        score: tweet.public_metrics?.like_count || 0,
        commentCount: tweet.public_metrics?.reply_count || 0,
      },
    }));
  }

  private getAuthorHandle(authorId: string, users: XUser[]): string {
    const user = users.find((u) => u.id === authorId);
    return user?.username ?? authorId;
  }
}

// Singleton instance
let xConnectorInstance: XConnector | null = null;

export function getXConnector(): XConnector {
  if (!xConnectorInstance) {
    xConnectorInstance = new XConnector();
  }
  return xConnectorInstance;
}

export async function fetchFromX(options: XOptions): Promise<SourcePost[]> {
  const connector = getXConnector();
  return connector.fetchPosts(options);
}
