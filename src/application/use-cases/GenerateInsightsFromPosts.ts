import { Post } from '../../domain/entities/Post';
import { ThemeCluster } from '../../domain/entities/ThemeCluster';
import { clusterPosts } from '../services/ClusteringService';

export interface GenerateInsightsFromPostsInput {
  posts: Post[];
  tenantId: string;
}

export interface GenerateInsightsFromPostsResponse {
  clusters: ThemeCluster[];
  error?: string;
}

export async function generateInsightsFromPosts(
  input: GenerateInsightsFromPostsInput
): Promise<GenerateInsightsFromPostsResponse> {
  const { posts, tenantId } = input;

  if (!posts || posts.length === 0) {
    return {
      clusters: [],
      error: 'No posts provided for insight generation',
    };
  }

  console.log(`Generating insights from ${posts.length} posts...`);

  try {
    const result = await clusterPosts(posts, tenantId);

    if (result.error) {
      return {
        clusters: [],
        error: result.error,
      };
    }

    console.log(`Generated ${result.clusters.length} theme clusters`);

    return {
      clusters: result.clusters,
    };
  } catch (error) {
    console.error('Error generating insights:', error);
    return {
      clusters: [],
      error: error instanceof Error ? error.message : 'Unknown error during insight generation',
    };
  }
}
