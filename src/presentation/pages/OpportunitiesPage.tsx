import { useState, useEffect } from 'react';
import { Zap, Target, Sparkles, AlertCircle, Lightbulb, CheckCircle2, Filter, X, TrendingUp, Shield } from 'lucide-react';
import { Opportunity } from '../../domain/entities/Opportunity';
import { generateOpportunities } from '../../application/use-cases/GenerateOpportunities';
import { ThemeCluster } from '../../domain/entities/ThemeCluster';
import Filters, { FilterState, defaultFilters } from '../components/Filters';

// Mock data for initial state - can be replaced with real data
function getMockClusters(): ThemeCluster[] {
  return [
    {
      id: 'cluster-1',
      tenantId: 'default',
      theme: 'Payment Integration Issues',
      summary: 'Developers frustrated with outdated payment gateway documentation',
      severity: 'HIGH',
      postIds: ['1', '2', '3'],
      postCount: 3,
      createdAt: new Date(),
    },
    {
      id: 'cluster-2',
      tenantId: 'default',
      theme: 'Infrastructure Reliability',
      summary: 'Service outages during critical business hours',
      severity: 'MEDIUM',
      postIds: ['4', '5'],
      postCount: 2,
      createdAt: new Date(),
    },
    {
      id: 'cluster-3',
      tenantId: 'default',
      theme: 'Compliance Automation',
      summary: 'Manual compliance processes causing delays',
      severity: 'LOW',
      postIds: ['6'],
      postCount: 1,
      createdAt: new Date(),
    },
  ];
}

// Opportunity-specific filters
interface OpportunityFiltersState {
  difficulty: 'ALL' | 'EASY' | 'MEDIUM' | 'HARD';
  impact: 'ALL' | 'LOW' | 'MEDIUM' | 'HIGH';
}

const defaultOpportunityFilters: OpportunityFiltersState = {
  difficulty: 'ALL',
  impact: 'ALL',
};

const tabs = ['All', 'New', 'Investigating', 'Validated'];

function statusClass(status: string) {
  switch (status) {
    case 'VALIDATED':
      return 'status-success';
    case 'INVESTIGATING':
      return 'status-warning';
    case 'NEW':
      return 'status-info';
    default:
      return '';
  }
}

function difficultyClass(difficulty: string) {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'status-success';
    case 'medium':
      return 'status-warning';
    case 'hard':
      return 'status-danger';
    default:
      return 'status-info';
  }
}

export default function OpportunitiesPage() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [filteredOpportunities, setFilteredOpportunities] = useState<Opportunity[]>([]);
  const [clusters, setClusters] = useState<ThemeCluster[]>(getMockClusters());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('All');
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [oppFilters, setOppFilters] = useState<OpportunityFiltersState>(defaultOpportunityFilters);
  const [hasGenerated, setHasGenerated] = useState(false);
  

  // Load clusters from localStorage (set by InsightsPage)
  useEffect(() => {
    const saved = localStorage.getItem('insightClusters');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setClusters(parsed);
      } catch {
        console.error('Failed to parse saved clusters');
      }
    }
  }, []);

  // Apply opportunity filters when they change
  useEffect(() => {
    applyOpportunityFilters();
  }, [oppFilters, opportunities, activeTab]);

  async function handleGenerate() {
    try {
      setLoading(true);
      setError(null);

      const result = await generateOpportunities({
        clusters,
        tenantId: 'default-tenant',
        filters: {
          sentiment: filters.sentiment,
          minVolume: filters.minVolume,
          recency: filters.recency,
        },
      });

      if (result.error) {
        setError(result.error);
      } else {
        setOpportunities(result.opportunities);
        setFilteredOpportunities(result.opportunities);
        setHasGenerated(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate opportunities');
    } finally {
      setLoading(false);
    }
  }

  function applyOpportunityFilters() {
    let filtered = opportunities.filter((opp) => {
      if (activeTab === 'All') return true;
      return opp.status === activeTab.toUpperCase();
    });

    // Filter by difficulty
    if (oppFilters.difficulty !== 'ALL') {
      filtered = filtered.filter((opp) => {
        const oppDifficulty = getDifficulty(opp);
        return oppDifficulty === oppFilters.difficulty.toLowerCase();
      });
    }

    // Filter by impact
    if (oppFilters.impact !== 'ALL') {
      filtered = filtered.filter((opp) => {
        const oppImpact = getImpact(opp);
        return oppImpact === oppFilters.impact.toLowerCase();
      });
    }

    setFilteredOpportunities(filtered);
  }

  function getDifficulty(opp: Opportunity): string {
    const score = opp.marketSignalStrength;
    if (score >= 8) return 'hard';
    if (score >= 6) return 'medium';
    return 'easy';
  }

  function getImpact(opp: Opportunity): string {
    const score = opp.marketSignalStrength;
    if (score >= 8) return 'high';
    if (score >= 6) return 'medium';
    return 'low';
  }

  function clearOpportunityFilters() {
    setOppFilters(defaultOpportunityFilters);
  }

  const hasActiveFilters = oppFilters.difficulty !== 'ALL' || oppFilters.impact !== 'ALL';

  return (
    <div className="space-y-6">
      <div>
        <p className="page-eyebrow">Decision pipeline</p>
        <h1 className="page-title mt-2">Opportunities</h1>
        <p className="page-description">AI-generated business opportunities based on market insights</p>
      </div>

      {/* Generate Section */}
      {!hasGenerated && (
        <div className="card">
          <div className="relative z-10 space-y-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C9A84C]/20">
                  <Lightbulb className="h-5 w-5 text-[#C9A84C]" />
                </div>
                <div>
                  <p className="font-semibold text-[#F7F1E6]">
                    {clusters.length} insights available
                  </p>
                  <p className="text-sm text-[#8B98AA]">
                    Generate opportunities using AI based on insights
                  </p>
                </div>
              </div>
              <button
                onClick={handleGenerate}
                disabled={loading || clusters.length === 0}
                className="btn-primary inline-flex items-center gap-2"
              >
                {loading ? (
                  <>
                    <Zap className="h-4 w-4 animate-pulse" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Generate Opportunities
                  </>
                )}
              </button>
            </div>

            {/* Filters for generation */}
            <Filters
              filters={filters}
              onChange={setFilters}
              onApply={handleGenerate}
              onClear={() => setFilters(defaultFilters)}
            />
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="card border-[#F87171]/30">
          <div className="flex items-center gap-3 py-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-[#F87171]" />
            <div>
              <p className="font-semibold text-[#F87171]">Error</p>
              <p className="text-sm text-[#8B98AA]">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="card">
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#C9A84C] border-t-transparent" />
                <Sparkles className="absolute inset-0 m-auto h-5 w-5 text-[#C9A84C]" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-[#F7F1E6]">Generating opportunities...</p>
                <p className="mt-1 text-sm text-[#8B98AA]">AI analyzing insights and creating solutions</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Results */}
      {hasGenerated && opportunities.length > 0 && (
        <>
          {/* Opportunity Filters */}
          <div className="card">
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-[#C9A84C]" />
                  <span className="text-sm font-semibold text-[#B8C2D1]">
                    Filter Opportunities
                  </span>
                  {hasActiveFilters && (
                    <span className="badge badge-primary text-xs">
                      {filteredOpportunities.length} of {opportunities.length}
                    </span>
                  )}
                </div>
                {hasActiveFilters && (
                  <button
                    onClick={clearOpportunityFilters}
                    className="flex items-center gap-1 text-xs font-medium text-[#8B98AA] hover:text-[#F7F1E6]"
                  >
                    <X className="h-3 w-3" />
                    Clear
                  </button>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Difficulty Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#657386]">
                    <Shield className="h-3 w-3 inline mr-1" />
                    Difficulty
                  </label>
                  <select
                    value={oppFilters.difficulty}
                    onChange={(e) => setOppFilters({ ...oppFilters, difficulty: e.target.value as OpportunityFiltersState['difficulty'] })}
                    className="select-control w-full"
                  >
                    <option value="ALL">All Difficulties</option>
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>

                {/* Impact Filter */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-[#657386]">
                    <TrendingUp className="h-3 w-3 inline mr-1" />
                    Impact
                  </label>
                  <select
                    value={oppFilters.impact}
                    onChange={(e) => setOppFilters({ ...oppFilters, impact: e.target.value as OpportunityFiltersState['impact'] })}
                    className="select-control w-full"
                  >
                    <option value="ALL">All Impacts</option>
                    <option value="LOW">Low Impact</option>
                    <option value="MEDIUM">Medium Impact</option>
                    <option value="HIGH">High Impact</option>
                  </select>
                </div>
              </div>

              {/* Active Filters Display */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 border-t border-[#263244] pt-4">
                  <span className="text-xs text-[#657386]">Active filters:</span>
                  {oppFilters.difficulty !== 'ALL' && (
                    <span className={`badge ${difficultyClass(oppFilters.difficulty.toLowerCase())} text-xs`}>
                      {oppFilters.difficulty.toLowerCase()} difficulty
                    </span>
                  )}
                  {oppFilters.impact !== 'ALL' && (
                    <span className="badge status-info text-xs">
                      {oppFilters.impact.toLowerCase()} impact
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Tabs and Regenerate */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`tab ${activeTab === tab ? 'tab-active' : 'tab-inactive'}`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="btn-secondary inline-flex items-center gap-2 text-sm"
            >
              <Sparkles className="h-4 w-4" />
              Regenerate
            </button>
          </div>

          {/* Opportunity Cards */}
          <div className="grid gap-4">
            {filteredOpportunities.map((opportunity) => (
              <article
                key={opportunity.id}
                className="card interactive-card relative overflow-hidden"
              >
                <div className="relative z-10">
                  <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`badge ${statusClass(opportunity.status)}`}>
                        {opportunity.status}
                      </span>
                      <span className={`badge ${difficultyClass(getDifficulty(opportunity))}`}>
                        {getDifficulty(opportunity)} difficulty
                      </span>
                      <span className="badge status-info">
                        {getImpact(opportunity)} impact
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-[#C9A84C]" />
                      <span className="text-2xl font-extrabold text-[#F7F1E6]">
                        {opportunity.marketSignalStrength}
                      </span>
                      <span className="text-xs text-[#657386]">Score</span>
                    </div>
                  </div>

                  <h3 className="mb-2 text-lg font-extrabold text-[#F7F1E6]">
                    {opportunity.opportunityTitle}
                  </h3>

                  <div className="mb-4 text-sm leading-relaxed text-[#B8C2D1]">
                    {opportunity.solutionConcept.split('\n\n')[0]}
                  </div>

                  {opportunity.solutionConcept.includes('Solution:') && (
                    <div className="mb-4 rounded-lg border border-[#263244] bg-[#0D141E] p-3">
                      <p className="text-xs font-semibold text-[#C9A84C] mb-1">Solution:</p>
                      <p className="text-sm text-[#B8C2D1]">
                        {opportunity.solutionConcept.split('Solution:')[1]?.trim() || opportunity.solutionConcept}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col gap-3 border-t border-[#263244] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-[#657386]">
                      Based on theme cluster
                    </div>
                    <div className="flex gap-2">
                      <button className="btn-secondary text-sm">
                        Investigate
                      </button>
                      <button className="inline-flex items-center gap-1 text-sm font-bold text-[#E0C46A] hover:text-[#F7F1E6]">
                        Validate <CheckCircle2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Summary */}
          <div className="text-center">
            <p className="text-sm text-[#657386]">
              Showing {filteredOpportunities.length} of {opportunities.length} opportunities
              {hasActiveFilters && ' (filtered)'}
            </p>
          </div>
        </>
      )}

      {/* Empty State */}
      {hasGenerated && filteredOpportunities.length === 0 && !loading && (
        <div className="card">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#263244]">
              <Target className="h-8 w-8 text-[#8B98AA]" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#F7F1E6]">
              No opportunities match your filters
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#8B98AA]">
              Try adjusting the difficulty or impact filters to see more results.
            </p>
            <button
              onClick={clearOpportunityFilters}
              className="btn-primary mt-6"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* No Results Generated */}
      {hasGenerated && opportunities.length === 0 && !loading && (
        <div className="card">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#263244]">
              <Target className="h-8 w-8 text-[#8B98AA]" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#F7F1E6]">
              No opportunities found
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#8B98AA]">
              Adjust your filters or generate from insights on the Insights page.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
