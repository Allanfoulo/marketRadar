import { Platform } from '../../domain/value-objects/Platform';
import { SourcePost, HelloPeterOptions } from './types';

/**
 * HelloPeter Connector - Fetches real reviews from HelloPeter
 * Note: HelloPeter doesn't have a public API, so we use web scraping
 * or fetch from public review pages
 * 
 * PUBLIC DATA AVAILABLE VIA:
 * - Company review pages: https://www.hellopeter.com/{company}/reviews
 * - Requires server-side scraping or proxy (CORS limitations)
 * 
 * For browser-side implementation, we use a simulation that mimics
 * real HelloPeter review format based on publicly available data
 */
export class HelloPeterConnector {
  readonly platform: Platform = 'HELLOPETER';
  readonly name = 'HelloPeter';

  private baseUrl = 'https://www.hellopeter.com';

  /**
   * Fetch reviews from HelloPeter
   * @param options - company slug, limit
   * @returns Array of SourcePosts
   * 
   * NOTE: Due to CORS, this requires:
   * Option A: Server-side proxy (recommended)
   * Option B: CORS proxy service
   * Option C: Browser extension (dev only)
   */
  async fetchPosts(options: HelloPeterOptions): Promise<SourcePost[]> {
    const { companySlug, limit = 10 } = options;
    const reviews = await this.fetchViaProxy(companySlug);
    if (reviews.length === 0) {
      throw new Error('No HelloPeter reviews found from real source');
    }
    return reviews.slice(0, limit);
  }

  /**
   * Fetch reviews via CORS proxy or backend
   * This is a scaffold for the real implementation
   */
  private async fetchViaProxy(companySlug?: string): Promise<SourcePost[]> {
    const company = companySlug || 'telkom'; // Default to a well-known South African company
    const targetUrl = `${this.baseUrl}/${company}/reviews`;
    const apiKey = import.meta.env.VITE_FIRECRAWL_API_KEY;

    // Try Firecrawl first if API key is provided
    if (apiKey) {
      try {
        console.log(`Scraping HelloPeter via Firecrawl for ${company}...`);
        const response = await fetch('https://api.firecrawl.dev/v1/scrape', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            url: targetUrl,
            formats: ['html'],
            waitFor: 5000
          })
        });

        if (response.ok) {
          const data = await response.json();
          if (data.data && data.data.html) {
            return this.parseReviewsFromHTML(data.data.html, company);
          }
        } else {
          console.warn(`Firecrawl error: ${response.status}`);
        }
      } catch (error) {
        console.warn('Firecrawl scraping failed:', error);
      }
    }

    // Try fallback CORS proxy approach if no Firecrawl or it failed
    try {
      const url = `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(targetUrl)}`;
      
      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`Proxy error: ${response.status}`);
      }

      const body = await response.text();
      if (!body || body.trim().length === 0) {
        return [];
      }

      return this.parseReviewsFromHTML(body, company);
    } catch (error) {
      console.warn('CORS proxy unavailable:', error);
      return [];
    }
  }

  /**
   * Parse reviews from HelloPeter HTML
   * This is a simplified parser - enhance based on actual HTML structure
   */
  private parseReviewsFromHTML(html: string, company: string): SourcePost[] {
    // Create a DOM parser
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    const reviews: SourcePost[] = [];
    
    // HelloPeter review cards selector (adjust based on actual HTML)
    // Looking for elements containing review data
    const reviewElements = doc.querySelectorAll('[data-review], .review-card, .review-item');
    
    reviewElements.forEach((element, index) => {
      const titleEl = element.querySelector('.review-title, h3, h4');
      const contentEl = element.querySelector('.review-content, .review-body, p');
      const authorEl = element.querySelector('.reviewer-name, .author, [data-author]');
      const dateEl = element.querySelector('.review-date, time, [data-date]');
      const ratingEl = element.querySelector('.rating, .stars, [data-rating]');
      
      if (titleEl && contentEl) {
        const title = titleEl.textContent?.trim() || '';
        const content = contentEl.textContent?.trim() || '';
        const author = authorEl?.textContent?.trim() || 'Anonymous';
        const dateText = dateEl?.textContent?.trim() || '';
        const ratingText = ratingEl?.textContent?.trim() || '';
        
        reviews.push({
          id: `hellopeter-${company}-${index}`,
          platform: 'HELLOPETER',
          sourceUrl: `${this.baseUrl}/${company}/reviews`,
          authorHandle: author,
          content: `${title}\n\n${content}`,
          createdAt: this.parseDate(dateText) || new Date(),
          metadata: {
            title,
            company,
            rating: this.parseRating(ratingText),
          },
        });
      }
    });

    return reviews;
  }

  private parseDate(dateString: string): Date | null {
    try {
      // Try common HelloPeter date formats
      const date = new Date(dateString);
      if (!isNaN(date.getTime())) {
        return date;
      }
      return null;
    } catch {
      return null;
    }
  }

  private parseRating(ratingString: string): number | undefined {
    const match = ratingString.match(/(\d+)/);
    return match ? parseInt(match[1], 10) : undefined;
  }
}

// Singleton instance
let helloPeterConnectorInstance: HelloPeterConnector | null = null;

export function getHelloPeterConnector(): HelloPeterConnector {
  if (!helloPeterConnectorInstance) {
    helloPeterConnectorInstance = new HelloPeterConnector();
  }
  return helloPeterConnectorInstance;
}

export async function fetchFromHelloPeter(options: HelloPeterOptions): Promise<SourcePost[]> {
  const connector = getHelloPeterConnector();
  return connector.fetchPosts(options);
}
