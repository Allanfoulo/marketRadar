import { Post, createPost } from '../../domain/entities/Post';

export interface RssItem {
  title: string;
  link: string;
  pubDate: string;
  description?: string;
  author?: string;
}

export interface RssFetcher {
  fetchFeed(url: string, tenantId: string): Promise<{ posts: Post[]; error?: string }>;
}

export class RssFetcherImpl implements RssFetcher {
  async fetchFeed(url: string, tenantId: string): Promise<{ posts: Post[]; error?: string }> {
    try {
      console.log('Fetching RSS from:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const xmlText = await response.text();
      console.log('Received XML length:', xmlText.length);
      
      const items = this.parseRssXml(xmlText);
      console.log('Parsed RSS items:', items.length);
      
      if (items.length === 0) {
        return { posts: [], error: 'No items found in RSS feed. The feed structure may be different (Atom vs RSS).' };
      }
      
      const posts = items.map(item => this.mapToPost(item, tenantId));
      return { posts };
    } catch (error) {
      console.error('Error fetching RSS feed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Check if it's a CORS error
      if (errorMessage.includes('Failed to fetch') || errorMessage.includes('NetworkError')) {
        return { 
          posts: [], 
          error: `CORS Error: Cannot fetch RSS directly from browser due to CORS policy. Try using a CORS proxy or server-side fetching.\nOriginal error: ${errorMessage}`
        };
      }
      
      return { posts: [], error: errorMessage };
    }
  }

  private parseRssXml(xmlText: string): RssItem[] {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlText, 'text/xml');
    
    // Check for parsing errors
    const parserError = xmlDoc.querySelector('parsererror');
    if (parserError) {
      console.error('XML Parse error:', parserError.textContent);
      throw new Error('Failed to parse RSS XML');
    }
    
    // Try RSS 2.0 format first (<item>)
    let items = xmlDoc.querySelectorAll('item');
    
    // If no items, try Atom format (<entry>)
    if (items.length === 0) {
      items = xmlDoc.querySelectorAll('entry');
    }
    
    console.log('Found items:', items.length, '(checked both RSS and Atom formats)');
    
    return Array.from(items).map(item => {
      const title = item.querySelector('title')?.textContent || '';
      // RSS uses <link>, Atom uses <link href="...">
      const linkEl = item.querySelector('link');
      const link = linkEl?.getAttribute('href') || linkEl?.textContent || '';
      const pubDate = item.querySelector('pubDate, published, updated')?.textContent || '';
      const description = item.querySelector('description, summary, content')?.textContent || '';
      const author = item.querySelector('author > name, author, dc\\:creator')?.textContent || '';
      
      return {
        title,
        link,
        pubDate,
        description,
        author,
      };
    });
  }

  private mapToPost(item: RssItem, tenantId: string): Post {
    return createPost(
      {
        platform: 'RSS',
        sourceUrl: item.link,
        authorHandle: item.author || 'RSS Feed',
        content: item.title || item.description || 'Untitled Post',
      },
      tenantId
    );
  }
}

// Convenience function for direct usage
export async function fetchRssFeed(url: string, tenantId: string): Promise<{ posts: Post[]; error?: string }> {
  const fetcher = new RssFetcherImpl();
  return fetcher.fetchFeed(url, tenantId);
}
