import { Post } from '../../domain/entities/Post';
import { ThemeCluster, createThemeCluster } from '../../domain/entities/ThemeCluster';

export interface ClusterResult {
  theme: string;
  summary: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  postIds: string[];
}

export interface ClusterPostsResponse {
  clusters: ThemeCluster[];
  error?: string;
}

const CLUSTERING_SYSTEM_PROMPT = `You are a market intelligence analyst specializing in pattern recognition and theme extraction.

Your task is to analyze a collection of posts/news items and group them into thematic clusters.

For each cluster, identify:
1. A concise theme name (2-4 words) that captures the common topic
2. A one-sentence summary explaining what the posts in this cluster are about
3. A severity level based on intensity/volume: LOW, MEDIUM, or HIGH

Guidelines:
- Group posts that share common themes, pain points, or topics
- A single post can belong to multiple clusters if relevant
- Severity is HIGH for urgent/critical issues, MEDIUM for notable patterns, LOW for general observations
- Focus on actionable themes that could inform business decisions

Respond ONLY in valid JSON format without any markdown formatting or explanation.

Expected JSON structure:
[
  {
    "theme": "Brief Theme Name",
    "summary": "One sentence describing what this cluster represents",
    "severity": "HIGH", 
    "postIds": ["post-id-1", "post-id-2"]
  }
]`;

const OLLAMA_API_URL = 'https://api.ollama.com/v1/chat/completions';
const DEFAULT_MODEL = 'ollama-cloud/gemma4:31b';

export async function clusterPosts(
  posts: Post[],
  tenantId: string
): Promise<ClusterPostsResponse> {
  if (!posts || posts.length === 0) {
    return { clusters: [] };
  }

  const apiKey = import.meta.env.VITE_OLLAMA_API_KEY || import.meta.env.OLLAMA_API_KEY;

  if (!apiKey) {
    // Simulate clustering for demo purposes when no API key
    return simulateClustering(posts, tenantId);
  }

  try {
    const postsData = posts.map((post) => ({
      id: post.id,
      content: post.content,
      platform: post.platform,
      author: post.authorHandle,
    }));

    const userPrompt = `Analyze these ${posts.length} posts and group them into thematic clusters.

Posts:
${JSON.stringify(postsData, null, 2)}

Generate clusters in the specified JSON format. Include postIds from the posts above in each cluster.`;

    const response = await fetch(OLLAMA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: [
          { role: 'system', content: CLUSTERING_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ollama API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch =
      text.match(/```json\s*([\s\S]*?)```/) ||
      text.match(/```\s*([\s\S]*?)```/) ||
      [null, text];

    const jsonString = jsonMatch[1]?.trim() || text.trim();

    let clusterResults: ClusterResult[];
    try {
      clusterResults = JSON.parse(jsonString);
    } catch {
      console.error('Failed to parse LLM response as JSON:', text);
      return {
        clusters: [],
        error:
          'Failed to parse clustering results. The LLM may have returned invalid JSON.',
      };
    }

    if (!Array.isArray(clusterResults)) {
      return {
        clusters: [],
        error: 'Invalid response format: expected array of clusters',
      };
    }

    // Map cluster results to ThemeCluster entities
    const clusters: ThemeCluster[] = clusterResults.map((result) =>
      createThemeCluster(
        {
          theme: result.theme,
          summary: result.summary,
          severity: result.severity,
          postIds: result.postIds.filter((id) =>
            posts.some((p) => p.id === id)
          ),
        },
        tenantId
      )
    );

    return { clusters };
  } catch (error) {
    console.error('Error in clusterPosts:', error);
    // Fallback to simulation for demo
    return simulateClustering(posts, tenantId);
  }
}

// Simulate clustering for demo purposes
function simulateClustering(posts: Post[], tenantId: string): ClusterPostsResponse {
  const clusters: ThemeCluster[] = [
    createThemeCluster(
      {
        theme: 'Payment Integration Issues',
        summary:
          'Multiple posts indicate frustration with poorly documented payment gateway APIs and outdated integration guides.',
        severity: 'HIGH',
        postIds: posts.slice(0, Math.min(2, posts.length)).map((p) => p.id),
      },
      tenantId
    ),
    createThemeCluster(
      {
        theme: 'Infrastructure Reliability',
        summary:
          'Reports of service outages during critical times, highlighting concerns about infrastructure resilience.',
        severity: 'MEDIUM',
        postIds: posts.slice(Math.min(2, posts.length), Math.min(4, posts.length)).map((p) => p.id),
      },
      tenantId
    ),
    createThemeCluster(
      {
        theme: 'Compliance & Regulation',
        summary:
          'Business owners seeking tools that automatically align with regulatory requirements and tax standards.',
        severity: 'LOW',
        postIds: posts.slice(Math.min(4, posts.length)).map((p) => p.id),
      },
      tenantId
    ),
  ];

  return { clusters };
}
