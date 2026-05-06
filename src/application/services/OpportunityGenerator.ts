import { Opportunity, createOpportunity } from '../../domain/entities/Opportunity';
import { ThemeCluster } from '../../domain/entities/ThemeCluster';

export interface GeneratedOpportunity {
  title: string;
  description: string;
  solution: string;
  difficulty: 'easy' | 'medium' | 'hard';
  impact: 'low' | 'medium' | 'high';
}

export interface GenerateOpportunitiesResponse {
  opportunities: Opportunity[];
  error?: string;
}

const OLLAMA_API_URL = 'https://api.ollama.com/v1/chat/completions';
const DEFAULT_MODEL = 'ollama-cloud/gemma4:31b';

const OPPORTUNITY_GENERATION_PROMPT = `You are a business strategist and product manager. Given an insight about customer pain points or market trends, generate 1-3 actionable business opportunities.

For each opportunity, provide:
1. A compelling title (what product/service to build)
2. A brief description (the problem it solves)
3. A solution concept (how it works)
4. Implementation difficulty (easy, medium, or hard)
5. Estimated market impact (low, medium, or high)

Guidelines:
- Focus on actionable solutions that can be implemented
- Consider the severity and volume of the insight
- Think about what would genuinely solve the user's pain
- Estimate realistically based on complexity

Respond ONLY in valid JSON format without markdown:

[
  {
    "title": "Product/service name",
    "description": "Brief problem description",
    "solution": "How the solution works",
    "difficulty": "easy|medium|hard",
    "impact": "low|medium|high"
  }
]`;

export async function generateOpportunitiesFromCluster(
  cluster: ThemeCluster,
  tenantId: string
): Promise<GenerateOpportunitiesResponse> {
  const apiKey = import.meta.env.VITE_OLLAMA_API_KEY || import.meta.env.OLLAMA_API_KEY;

  if (!apiKey) {
    // Simulate generation for demo purposes
    return simulateGeneration(cluster, tenantId);
  }

  try {
    const prompt = `Generate business opportunities based on this market insight:

Theme: ${cluster.theme}
Summary: ${cluster.summary}
Severity: ${cluster.severity}
Post Count: ${cluster.postCount}

Generate opportunities in JSON format.`;

    const response = await fetch(OLLAMA_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: [
          { role: 'system', content: OPPORTUNITY_GENERATION_PROMPT },
          { role: 'user', content: prompt },
        ],
        temperature: 0.4,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content || '';

    // Extract JSON
    const jsonMatch = 
      text.match(/```json\s*([\s\S]*?)```/) ||
      text.match(/```\s*([\s\S]*?)```/) ||
      [null, text];
    
    const jsonString = jsonMatch[1]?.trim() || text.trim();
    
    let generated: GeneratedOpportunity[];
    try {
      generated = JSON.parse(jsonString);
    } catch {
      return simulateGeneration(cluster, tenantId);
    }

    if (!Array.isArray(generated)) {
      return simulateGeneration(cluster, tenantId);
    }

    const opportunities: Opportunity[] = generated.map((opp) =>
      createOpportunity(
        {
          opportunityTitle: opp.title,
          solutionConcept: `${opp.description}\n\nSolution: ${opp.solution}`,
          marketSignalStrength: calculateScore(opp.difficulty, opp.impact, cluster.severity),
          themeId: cluster.id,
        },
        tenantId
      )
    );

    return { opportunities };

  } catch (error) {
    console.error('Error generating opportunities:', error);
    return simulateGeneration(cluster, tenantId);
  }
}

function calculateScore(
  difficulty: string,
  impact: string,
  severity: string
): number {
  let score = 5;
  
  // Adjust for difficulty
  if (difficulty === 'easy') score += 2;
  if (difficulty === 'hard') score -= 1;
  
  // Adjust for impact
  if (impact === 'high') score += 2;
  if (impact === 'low') score -= 1;
  
  // Adjust for severity
  if (severity === 'HIGH') score += 1;
  if (severity === 'LOW') score -= 0.5;
  
  return Math.min(10, Math.max(0, score));
}

function simulateGeneration(
  cluster: ThemeCluster,
  tenantId: string
): GenerateOpportunitiesResponse {
  const opportunities: Opportunity[] = [];

  switch (cluster.theme.toLowerCase()) {
    case 'payment integration issues':
      opportunities.push(
        createOpportunity(
          {
            opportunityTitle: 'Unified Payment Gateway SDK',
            solutionConcept: 'A developer-friendly SDK that abstracts multiple payment providers with modern documentation and testing tools.\n\nSolution: Single SDK supporting multiple gateways with auto-generated API docs and sandbox environment.',
            marketSignalStrength: 8.5,
            themeId: cluster.id,
          },
          tenantId
        ),
        createOpportunity(
          {
            opportunityTitle: 'Payment Integration AI Assistant',
            solutionConcept: 'AI-powered tool that guides developers through payment gateway integration step-by-step.\n\nSolution: Chat-based assistant answering API questions and generating code examples.',
            marketSignalStrength: 7.2,
            themeId: cluster.id,
          },
          tenantId
        )
      );
      break;

    case 'infrastructure reliability':
      opportunities.push(
        createOpportunity(
          {
            opportunityTitle: 'Smart UPS Monitoring System',
            solutionConcept: 'IoT device that monitors UPS health and predicts failures before they happen.\n\nSolution: Real-time monitoring with predictive maintenance alerts and automated failover.',
            marketSignalStrength: 8.0,
            themeId: cluster.id,
          },
          tenantId
        ),
        createOpportunity(
          {
            opportunityTitle: 'Offline-First Service Architecture',
            solutionConcept: 'Architecture patterns and libraries for building resilient services during outages.\n\nSolution: Circuit breakers, local caching, and graceful degradation patterns.',
            marketSignalStrength: 7.8,
            themeId: cluster.id,
          },
          tenantId
        )
      );
      break;

    case 'compliance & regulation':
    default:
      opportunities.push(
        createOpportunity(
          {
            opportunityTitle: 'Automated Tax Compliance Tool',
            solutionConcept: 'Software that automatically formats exports to meet tax authority requirements.\n\nSolution: Integration with accounting software to generate compliant reports automatically.',
            marketSignalStrength: 9.0,
            themeId: cluster.id,
          },
          tenantId
        ),
        createOpportunity(
          {
            opportunityTitle: 'Regulatory Change Tracker',
            solutionConcept: 'Service that monitors regulation changes and alerts businesses to required updates.\n\nSolution: Real-time monitoring of regulatory bodies with actionable compliance checklists.',
            marketSignalStrength: 7.5,
            themeId: cluster.id,
          },
          tenantId
        )
      );
  }

  return { opportunities };
}

// Generate opportunities from multiple clusters
export async function generateOpportunitiesFromClusters(
  clusters: ThemeCluster[],
  tenantId: string
): Promise<{ opportunities: Opportunity[]; error?: string }> {
  try {
    const results = await Promise.all(
      clusters.map(cluster => generateOpportunitiesFromCluster(cluster, tenantId))
    );

    const allOpportunities: Opportunity[] = [];
    let hasError = false;

    results.forEach(result => {
      if (result.error) {
        hasError = true;
      } else {
        allOpportunities.push(...result.opportunities);
      }
    });

    if (hasError && allOpportunities.length === 0) {
      return { opportunities: [], error: 'Failed to generate opportunities' };
    }

    return { opportunities: allOpportunities };
  } catch (error) {
    return {
      opportunities: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
