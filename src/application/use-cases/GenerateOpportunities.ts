import { Opportunity } from '../../domain/entities/Opportunity';
import { ThemeCluster } from '../../domain/entities/ThemeCluster';
import { FilterCriteria } from '../services/FilterService';
import { getFilterService } from '../services/FilterService';
import { generateOpportunitiesFromClusters } from '../services/OpportunityGenerator';

export interface GenerateOpportunitiesInput {
  clusters: ThemeCluster[];
  tenantId: string;
  filters?: FilterCriteria;
}

export interface GenerateOpportunitiesOutput {
  opportunities: Opportunity[];
  filteredCount: number;
  error?: string;
}

export async function generateOpportunities(
  input: GenerateOpportunitiesInput
): Promise<GenerateOpportunitiesOutput> {
  const { clusters, tenantId, filters } = input;

  if (!clusters || clusters.length === 0) {
    return {
      opportunities: [],
      filteredCount: 0,
      error: 'No insights available to generate opportunities',
    };
  }

  try {
    console.log(`Generating opportunities from ${clusters.length} clusters...`);

    // Apply volume filter to clusters
    let filteredClusters = [...clusters];
    if (filters?.minVolume) {
      const filterService = getFilterService();
      filteredClusters = filterService.filterByVolume(filteredClusters, filters.minVolume);
    }

    if (filteredClusters.length === 0) {
      return {
        opportunities: [],
        filteredCount: 0,
        error: 'No clusters match the filter criteria',
      };
    }

    // Generate opportunities from filtered clusters
    const result = await generateOpportunitiesFromClusters(filteredClusters, tenantId);

    if (result.error) {
      return {
        opportunities: [],
        filteredCount: 0,
        error: result.error,
      };
    }

    console.log(`Generated ${result.opportunities.length} opportunities`);

    return {
      opportunities: result.opportunities,
      filteredCount: filteredClusters.length,
    };
  } catch (error) {
    console.error('Error in generateOpportunities:', error);
    return {
      opportunities: [],
      filteredCount: 0,
      error: error instanceof Error ? error.message : 'Unknown error generating opportunities',
    };
  }
}
