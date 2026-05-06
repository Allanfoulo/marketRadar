import { Post } from '../../domain/entities/Post';
import { ThemeCluster } from '../../domain/entities/ThemeCluster';

export interface FilterCriteria {
  sentiment?: 'NEGATIVE' | 'NEUTRAL' | 'POSITIVE' | 'ALL';
  minVolume?: number;
  recency?: '24h' | '7d' | '30d' | 'ALL';
}

export interface FilterResult {
  posts: Post[];
  clusters: ThemeCluster[];
}

export class FilterService {
  /**
   * Filter posts by sentiment
   */
  filterBySentiment(posts: Post[], sentiment: 'NEGATIVE' | 'NEUTRAL' | 'POSITIVE' | 'ALL'): Post[] {
    if (sentiment === 'ALL') return posts;
    
    // For RSS posts, we'll analyze content sentiment
    // This is a simplified version - in production, you'd use sentiment analysis
    return posts.filter(post => {
      const content = post.content.toLowerCase();
      const negativeWords = ['frustrated', 'failing', 'error', 'problem', 'issue', 'bug', 'broken', 'poor', 'bad', 'outdated'];
      const positiveWords = ['great', 'excellent', 'improved', 'solution', 'success', 'works', 'good', 'helpful'];
      
      const negativeCount = negativeWords.filter(word => content.includes(word)).length;
      const positiveCount = positiveWords.filter(word => content.includes(word)).length;
      
      if (sentiment === 'NEGATIVE') return negativeCount > positiveCount;
      if (sentiment === 'POSITIVE') return positiveCount > negativeCount;
      if (sentiment === 'NEUTRAL') return negativeCount === positiveCount;
      
      return true;
    });
  }

  /**
   * Filter clusters by minimum volume (post count)
   */
  filterByVolume(clusters: ThemeCluster[], minVolume: number): ThemeCluster[] {
    if (!minVolume || minVolume <= 0) return clusters;
    return clusters.filter(cluster => cluster.postCount >= minVolume);
  }

  /**
   * Filter posts by recency
   */
  filterByRecency(posts: Post[], timeframe: '24h' | '7d' | '30d' | 'ALL'): Post[] {
    if (timeframe === 'ALL') return posts;
    
    const now = new Date();
    const cutoffDate = new Date(now.getTime());
    
    switch (timeframe) {
      case '24h':
        cutoffDate.setHours(cutoffDate.getHours() - 24);
        break;
      case '7d':
        cutoffDate.setDate(cutoffDate.getDate() - 7);
        break;
      case '30d':
        cutoffDate.setDate(cutoffDate.getDate() - 30);
        break;
    }
    
    return posts.filter(post => post.createdAt >= cutoffDate);
  }

  /**
   * Apply all filters
   */
  applyFilters(posts: Post[], clusters: ThemeCluster[], criteria: FilterCriteria): FilterResult {
    let filteredPosts = [...posts];
    let filteredClusters = [...clusters];

    // Apply sentiment filter to posts
    if (criteria.sentiment && criteria.sentiment !== 'ALL') {
      filteredPosts = this.filterBySentiment(filteredPosts, criteria.sentiment);
    }

    // Apply volume filter to clusters
    if (criteria.minVolume && criteria.minVolume > 0) {
      filteredClusters = this.filterByVolume(filteredClusters, criteria.minVolume);
    }

    // Apply recency filter to posts
    if (criteria.recency && criteria.recency !== 'ALL') {
      filteredPosts = this.filterByRecency(filteredPosts, criteria.recency);
    }

    return {
      posts: filteredPosts,
      clusters: filteredClusters,
    };
  }
}

// Singleton instance
let filterServiceInstance: FilterService | null = null;

export function getFilterService(): FilterService {
  if (!filterServiceInstance) {
    filterServiceInstance = new FilterService();
  }
  return filterServiceInstance;
}

// Convenience function
export function applyFilters(
  posts: Post[],
  clusters: ThemeCluster[],
  criteria: FilterCriteria
): FilterResult {
  const service = getFilterService();
  return service.applyFilters(posts, clusters, criteria);
}
