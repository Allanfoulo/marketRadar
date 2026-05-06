import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, Sparkles, RefreshCw, MessageSquare, X, ExternalLink, Calendar, User, Code, BookOpen, Globe, Filter, TrendingUp } from 'lucide-react';
import { ThemeCluster } from '../../domain/entities/ThemeCluster';
import { generateInsightsFromPosts } from '../../application/use-cases/GenerateInsightsFromPosts';
import { fetchRssFeed } from '../../infrastructure/rss/RssFetcher';
import { Post } from '../../domain/entities/Post';
import Filters, { FilterState, defaultFilters } from '../components/Filters';
import { getFilterService } from '../../application/services/FilterService';

const tabs = ['All', 'High Severity', 'Medium Severity', 'Low Severity'];

// Feed presets - same as FeedPage
interface PresetFeed {
  name: string;
  url: string;
  icon: React.ReactNode;
  description: string;
}

const PRESET_FEEDS: PresetFeed[] = [
  {
    name: 'Hacker News',
    url: 'https://hnrss.org/newest',
    icon: <Code className="h-4 w-4" />,
    description: 'Latest tech news',
  },
  {
    name: 'Ars Technica',
    url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',
    icon: <BookOpen className="h-4 w-4" />,
    description: 'Technology lab news',
  },
  {
    name: 'GitHub Blog',
    url: 'https://github.blog/feed/',
    icon: <Code className="h-4 w-4" />,
    description: 'GitHub updates',
  },
];

// Demo posts for fallback
function getDemoPosts(): Post[] {
  return [
    {
      id: '1',
      tenantId: 'default',
      platform: 'RSS',
      sourceUrl: 'https://example.com/1',
      authorHandle: 'TechNews',
      content: 'Payment integration APIs are poorly documented and outdated',
      createdAt: new Date(),
    },
    {
      id: '2',
      tenantId: 'default',
      platform: 'RSS',
      sourceUrl: 'https://example.com/2',
      authorHandle: 'DevDaily',
      content: 'ISP providers failing during power outages despite customer UPS',
      createdAt: new Date(),
    },
    {
      id: '3',
      tenantId: 'default',
      platform: 'RSS',
      sourceUrl: 'https://example.com/3',
      authorHandle: 'BizOwner',
      content: 'Accounting software does not match tax authority requirements',
      createdAt: new Date(),
    },
    {
      id: '4',
      tenantId: 'default',
      platform: 'RSS',
      sourceUrl: 'https://example.com/4',
      authorHandle: 'CoderX',
      content: 'Web frameworks requiring JavaScript when Python should suffice',
      createdAt: new Date(),
    },
  ];
}

export default function InsightsPage() {
  const navigate = useNavigate();
  const [clusters, setClusters] = useState<ThemeCluster[]>([]);
  const [filteredClusters, setFilteredClusters] = useState<ThemeCluster[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatingOpps, setGeneratingOpps] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('All');
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [filtersApplied, setFiltersApplied] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoaded, setPostsLoaded] = useState(false);
  const [selectedCluster, setSelectedCluster] = useState<ThemeCluster | null>(null);
  const [selectedFeed, setSelectedFeed] = useState<PresetFeed>(PRESET_FEEDS[0]);
  const [lastUsedFeed, setLastUsedFeed] = useState<PresetFeed | null>(null);

  // Load posts when feed changes
  useEffect(() => {
    if (selectedFeed) {
      loadPostsFromFeed(selectedFeed.url);
    }
  }, [selectedFeed]);

  async function loadPostsFromFeed(url: string) {
    try {
      setPostsLoaded(false);
      const result = await fetchRssFeed(url, 'default-tenant');
      if (result.posts && result.posts.length > 0) {
        setPosts(result.posts);
        setPostsLoaded(true);
      } else {
        // Use demo posts if RSS returns empty
        setPosts(getDemoPosts());
        setPostsLoaded(true);
      }
    } catch {
      // Use demo posts on error
      setPosts(getDemoPosts());
      setPostsLoaded(true);
    }
  }

  async function handleGenerateInsights() {
    if (!postsLoaded || posts.length === 0) {
      setError('No posts available. Please select a feed with posts.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setLastUsedFeed(selectedFeed);

      const result = await generateInsightsFromPosts({
        posts,
        tenantId: 'default-tenant',
      });

      if (result.error) {
        setError(result.error);
      } else {
        setClusters(result.clusters);
        setFilteredClusters(result.clusters);
        setFiltersApplied(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate insights');
    } finally {
      setLoading(false);
    }
  }

  function handleApplyFilters() {
    const filterService = getFilterService();
    const filtered = filterService.filterByVolume(clusters, filters.minVolume);
    
    // Also filter by severity based on active tab
    let finalFiltered = filtered;
    if (activeTab !== 'All') {
      finalFiltered = filtered.filter(
        cluster => cluster.severity === activeTab.split(' ')[0].toUpperCase()
      );
    }
    
    setFilteredClusters(finalFiltered);
    setFiltersApplied(true);
  }

  function handleClearFilters() {
    setFilters(defaultFilters);
    setFilteredClusters(clusters);
    setFiltersApplied(false);
  }

  async function handleGenerateOpportunities() {
    const clustersToUse = filtersApplied ? filteredClusters : clusters;
    
    if (clustersToUse.length === 0) {
      setError('No insights available to generate opportunities');
      return;
    }

    try {
      setGeneratingOpps(true);
      setError(null);
      
      // Save clusters to localStorage for OpportunitiesPage
      localStorage.setItem('insightClusters', JSON.stringify(clustersToUse));
      
      // Navigate to opportunities page
      navigate('/opportunities');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate opportunities');
    } finally {
      setGeneratingOpps(false);
    }
  }

  function handleViewPosts(cluster: ThemeCluster) {
    setSelectedCluster(cluster);
  }

  function handleCloseModal() {
    setSelectedCluster(null);
  }

  function getClusterPosts(cluster: ThemeCluster): Post[] {
    return cluster.postIds
      .map((id) => posts.find((p) => p.id === id))
      .filter((p): p is Post => Boolean(p));
  }


  function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1 hour ago';
    if (hours < 24) return `${hours} hours ago`;
    const days = Math.floor(hours / 24);
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  }

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  function getSeverityColor(severity: string): string {
    switch (severity) {
      case 'HIGH':
        return 'status-danger';
      case 'MEDIUM':
        return 'status-warning';
      case 'LOW':
        return 'status-info';
      default:
        return '';
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="page-eyebrow">Review queue</p>
          <h1 className="page-title mt-2">Insights Feed</h1>
          <p className="page-description">AI-detected pain points and business opportunities</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleGenerateInsights}
            disabled={loading || !postsLoaded}
            className="btn-primary inline-flex items-center gap-2"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Insights
              </>
            )}
          </button>
          <button type="button" className="btn-secondary inline-flex items-center gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </button>
        </div>
      </div>

      {/* Feed Selector */}
      <div className="card">
        <div className="relative z-10 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#8B98AA]" />
            <span className="text-sm font-semibold text-[#B8C2D1]">Select RSS Feed Source</span>
          </div>
          
          {/* Feed Selection Buttons */}
          <div className="flex flex-wrap gap-2">
            {PRESET_FEEDS.map((feed) => (
              <button
                key={feed.url}
                onClick={() => setSelectedFeed(feed)}
                className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
                  selectedFeed.url === feed.url
                    ? 'border-[#C9A84C] bg-[#C9A84C]/20 text-[#C9A84C]'
                    : 'border-[#263244] bg-[#0D141E] text-[#8B98AA] hover:border-[#8B98AA] hover:text-[#F7F1E6]'
                }`}
              >
                {feed.icon}
                {feed.name}
              </button>
            ))}
          </div>

          {/* Current Feed Info */}
          <div className="flex items-center justify-between gap-4 rounded-lg border border-[#263244] bg-[#0D141E] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C9A84C]/20">
                {selectedFeed.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#F7F1E6]">{selectedFeed.name}</p>
                <p className="text-xs text-[#8B98AA]">{selectedFeed.description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#657386]">URL</p>
              <p className="text-xs text-[#8B98AA] truncate max-w-[200px] sm:max-w-[300px]">{selectedFeed.url}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Posts Available Badge */}
      <div className="card">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C9A84C]/20">
              <MessageSquare className="h-5 w-5 text-[#C9A84C]" />
            </div>
            <div>
              <p className="font-semibold text-[#F7F1E6]">
                {postsLoaded ? `${posts.length} posts available from ${selectedFeed.name}` : 'Loading posts...'}
              </p>
              <p className="text-sm text-[#8B98AA]">
                {postsLoaded 
                  ? lastUsedFeed 
                    ? `Last generated from: ${lastUsedFeed.name}`
                    : 'Ready to generate AI-powered insights'
                  : `Fetching posts from ${selectedFeed.name}...`
                }
              </p>
            </div>
          </div>
          {postsLoaded && posts.length > 0 && (
            <button
              onClick={handleGenerateInsights}
              disabled={loading}
              className="text-sm font-bold text-[#E0C46A] hover:text-[#F7F1E6] disabled:opacity-50"
            >
              Generate Now →
            </button>
          )}
        </div>
      </div>

      {/* Filters Component */}
      {clusters.length > 0 && (
        <Filters
          filters={filters}
          onChange={setFilters}
          onApply={handleApplyFilters}
          onClear={handleClearFilters}
        />
      )}

      {/* Generate Opportunities Button */}
      {clusters.length > 0 && (
        <div className="card">
          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#7CA7FF]/20">
                <TrendingUp className="h-5 w-5 text-[#7CA7FF]" />
              </div>
              <div>
                <p className="font-semibold text-[#F7F1E6]">
                  {filtersApplied ? filteredClusters.length : clusters.length} insights ready
                </p>
                <p className="text-sm text-[#8B98AA]">
                  Generate actionable opportunities from these insights
                </p>
              </div>
            </div>
            <button
              onClick={handleGenerateOpportunities}
              disabled={generatingOpps || (filtersApplied ? filteredClusters.length === 0 : clusters.length === 0)}
              className="btn-primary inline-flex items-center gap-2"
            >
              {generatingOpps ? (
                <>Generating... <RefreshCw className="h-4 w-4 animate-spin" /></>
              ) : (
                <>Generate Opportunities <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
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

      {/* Error State */}
      {error && (
        <div className="card border-[#F87171]/30">
          <div className="relative z-10 flex items-center gap-3 py-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-[#F87171]" />
            <div>
              <p className="font-semibold text-[#F87171]">Error generating insights</p>
              <p className="text-sm text-[#8B98AA]">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card">
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <div className="h-12 w-12 animate-spin rounded-full border-2 border-[#C9A84C] border-t-transparent" />
                <Sparkles className="absolute inset-0 m-auto h-5 w-5 text-[#C9A84C]" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-[#F7F1E6]">Analyzing {selectedFeed.name} posts with AI...</p>
                <p className="mt-1 text-sm text-[#8B98AA]">Clustering by theme and severity</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Empty State - No insights generated yet */}
      {!loading && !error && clusters.length === 0 && (
        <div className="card">
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#C9A84C]/10">
              <Sparkles className="h-8 w-8 text-[#C9A84C]" />
            </div>
            <h3 className="mt-4 text-lg font-extrabold text-[#F7F1E6]">
              No insights generated yet
            </h3>
            <p className="mt-2 max-w-md text-sm text-[#8B98AA]">
              Select a feed and click "Generate Insights" to analyze posts using AI clustering.
              Patterns will emerge showing themes, pain points, and opportunities.
            </p>
            <button
              onClick={handleGenerateInsights}
              disabled={loading || !postsLoaded}
              className="btn-primary mt-6"
            >
              Generate Insights
            </button>
          </div>
        </div>
      )}

      {/* Clusters List */}
      <div className="grid gap-4">
        {filteredClusters.map((cluster) => (
          <article
            key={cluster.id}
            className="card interactive-card relative overflow-hidden"
          >
            <div className="relative z-10">
              <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-primary">
                    <Sparkles className="h-3 w-3" />
                    AI Generated
                  </span>
                  <span className="text-xs font-semibold text-[#8B98AA]">
                    {formatTimeAgo(cluster.createdAt)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`badge ${getSeverityColor(cluster.severity)}`}>
                    <AlertCircle className="h-3.5 w-3.5" />
                    {cluster.severity} Severity
                  </span>
                  <span className="badge status-info">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {cluster.postCount} Posts
                  </span>
                </div>
              </div>

              <h3 className="mb-3 text-lg font-extrabold leading-snug text-[#F7F1E6]">
                {cluster.theme}
              </h3>
              <p className="mb-5 max-w-4xl text-sm leading-6 text-[#B8C2D1]">
                {cluster.summary}
              </p>

              <div className="flex flex-col gap-3 border-t border-[#263244] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#657386]">Posts in cluster</span>
                  <div className="flex -space-x-1">
                    {cluster.postIds.slice(0, 5).map((_, idx) => (
                      <div
                        key={idx}
                        className="flex h-6 w-6 items-center justify-center rounded-full border border-[#263244] bg-[#0D141E] text-xs text-[#8B98AA]"
                      >
                        {idx + 1}
                      </div>
                    ))}
                    {cluster.postCount > 5 && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#263244] bg-[#0D141E] text-xs text-[#8B98AA]">
                        +{cluster.postCount - 5}
                      </div>
                    )}
                  </div>
                </div>
                <button 
                  onClick={() => handleViewPosts(cluster)}
                  className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E0C46A] hover:text-[#F7F1E6]"
                >
                  View Posts <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Results Summary */}
      {!loading && filteredClusters.length > 0 && (
        <div className="text-center">
          <p className="text-sm text-[#657386]">
            Showing {filteredClusters.length} of {clusters.length} theme clusters
            {lastUsedFeed && ` from ${lastUsedFeed.name}`}
          </p>
        </div>
      )}

      {/* Cluster Posts Modal */}
      {selectedCluster && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-4xl max-h-[85vh] overflow-hidden rounded-xl border border-[#263244] bg-[#101722] shadow-[0_24px_80px_rgba(0,0,0,0.5)]">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-[#263244] bg-[#0D141E] px-6 py-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#F7F1E6]">
                  {selectedCluster.theme}
                </h2>
                <p className="mt-1 text-sm text-[#8B98AA]">
                  {selectedCluster.postCount} posts in this cluster
                </p>
              </div>
              <button
                onClick={handleCloseModal}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#263244] text-[#8B98AA] transition-colors hover:border-[#8B98AA] hover:text-[#F7F1E6]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="max-h-[70vh] overflow-y-auto p-6">
              <div className="mb-6 rounded-lg border border-[#263244] bg-[#0D141E] p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`badge ${getSeverityColor(selectedCluster.severity)}`}>
                    {selectedCluster.severity} Severity
                  </span>
                  <span className="badge badge-primary">
                    {selectedCluster.postCount} Posts
                  </span>
                  {lastUsedFeed && (
                    <span className="badge status-info">
                      <Globe className="h-3 w-3 mr-1" />
                      {lastUsedFeed.name}
                    </span>
                  )}
                </div>
                <p className="mt-3 text-sm text-[#B8C2D1]">{selectedCluster.summary}</p>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-[#657386]">Posts in this cluster</h3>
                {getClusterPosts(selectedCluster).map((post, index) => (
                  <article
                    key={post.id}
                    className="rounded-lg border border-[#263244] bg-[#0A0F16] p-4 transition-colors hover:border-[#C9A84C]/30"
                  >
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="badge badge-primary text-xs">{post.platform}</span>
                          <span className="text-xs text-[#657386]">#{index + 1}</span>
                          {/* Feed Source Badge */}
                          {lastUsedFeed && (
                            <span className="text-xs bg-[#263244]/50 text-[#8B98AA] px-2 py-0.5 rounded">
                              {lastUsedFeed.name}
                            </span>
                          )}
                        </div>
                        <a
                          href={post.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs font-medium text-[#E0C46A] hover:text-[#F7F1E6]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          View Source
                        </a>
                      </div>

                      <h4 className="text-sm font-semibold leading-snug text-[#F7F1E6]">
                        {post.content}
                      </h4>

                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#8B98AA]">
                        <div className="flex items-center gap-1">
                          <User className="h-3 w-3" />
                          <span>{post.authorHandle}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(post.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t border-[#263244] bg-[#0D141E] px-6 py-4">
              <button
                onClick={handleCloseModal}
                className="btn-secondary w-full sm:w-auto"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
