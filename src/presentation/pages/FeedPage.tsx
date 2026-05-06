import { useState, useEffect } from 'react';
import { Post } from '../../domain/entities/Post';
import { SourceService, Platform } from '../../application/services/SourceService';
import { Rss, ExternalLink, Calendar, User, Search, Globe, MessageCircle, Twitter, RefreshCw, AlertCircle } from 'lucide-react';

const DEFAULT_QUERY = 'South Africa fintech';
const DEFAULT_SOURCES: Platform[] = ['RSS', 'REDDIT', 'X_PLATFORM', 'HELLOPETER'];

const SOURCE_LABELS: Record<Platform, string> = {
  RSS: 'RSS',
  REDDIT: 'Reddit',
  X_PLATFORM: 'X',
  HELLOPETER: 'HelloPeter',
};

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState(DEFAULT_QUERY);
  const [selectedSources, setSelectedSources] = useState<Platform[]>(DEFAULT_SOURCES);
  const [sourceErrors, setSourceErrors] = useState<Partial<Record<Platform, string>>>({});
  const [sourceCounts, setSourceCounts] = useState<Record<Platform, number>>({
    RSS: 0,
    REDDIT: 0,
    X_PLATFORM: 0,
    HELLOPETER: 0,
  });

  useEffect(() => {
    loadAllSources(DEFAULT_SOURCES, DEFAULT_QUERY);
  }, []);

  function extractSourceErrors(errors: string[]): Partial<Record<Platform, string>> {
    const map: Partial<Record<Platform, string>> = {};
    for (const entry of errors) {
      if (entry.startsWith('Reddit:')) {
        map.REDDIT = entry.replace('Reddit:', '').trim();
      } else if (entry.startsWith('HelloPeter:')) {
        map.HELLOPETER = entry.replace('HelloPeter:', '').trim();
      } else if (entry.startsWith('X (Twitter):')) {
        map.X_PLATFORM = entry.replace('X (Twitter):', '').trim();
      } else if (entry.startsWith('RSS:')) {
        map.RSS = entry.replace('RSS:', '').trim();
      }
    }
    return map;
  }

  async function loadAllSources(sources: Platform[], searchQuery: string) {
    try {
      setLoading(true);
      setError(null);
      
      const sourceService = new SourceService();
      const results = await sourceService.fetchFromMultipleSources(
        sources,
        searchQuery
      );

      setPosts(results.posts);
      setSourceErrors(extractSourceErrors(results.errors));
      setSourceCounts({
        RSS: results.bySource.rss ?? 0,
        REDDIT: results.bySource.reddit ?? 0,
        X_PLATFORM: results.bySource.xPlatform ?? 0,
        HELLOPETER: results.bySource.helloPeter ?? 0,
      });

      if (results.errors.length > 0 && results.posts.length === 0) {
        setError('All selected sources failed or returned no usable data. See source status below.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data from sources');
    } finally {
      setLoading(false);
    }
  }

  function toggleSource(platform: Platform) {
    setSelectedSources(prev => 
      prev.includes(platform) 
        ? prev.filter(p => p !== platform) 
        : [...prev, platform]
    );
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    loadAllSources(selectedSources, query);
  }

  function formatDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  }

  function getPlatformIcon(platform: Platform) {
    switch (platform) {
      case 'REDDIT': return <MessageCircle className="h-3.5 w-3.5" />;
      case 'X_PLATFORM': return <Twitter className="h-3.5 w-3.5" />;
      case 'HELLOPETER': return <Globe className="h-3.5 w-3.5" />;
      case 'RSS': return <Rss className="h-3.5 w-3.5" />;
      default: return <Globe className="h-3.5 w-3.5" />;
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex-1 max-w-2xl">
          <p className="page-eyebrow">Multi-Source Intelligence</p>
          <h1 className="page-title mt-2">Signal Room</h1>
          <p className="page-description">Real-time monitoring across Reddit, X, HelloPeter, and RSS</p>
          
          <form onSubmit={handleSearch} className="mt-6 flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B98AA]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter keyword, company, or pain point..."
                className="input-search pl-11 w-full"
              />
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="btn-primary px-6 inline-flex items-center gap-2"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Search'}
            </button>
          </form>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-[#263244] bg-[#0D141E] p-1">
            {['RSS', 'REDDIT', 'X_PLATFORM', 'HELLOPETER'].map((p) => {
              const platform = p as Platform;
              return (
                <button
                  key={p}
                  onClick={() => toggleSource(platform)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                    selectedSources.includes(platform)
                      ? 'bg-[#C9A84C] text-[#080B10]'
                      : 'text-[#8B98AA] hover:text-[#F7F1E6]'
                  }`}
                >
                  {getPlatformIcon(platform)}
                  {platform === 'X_PLATFORM' ? 'X' : platform}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-[#8B98AA]" />
            <span className="text-sm font-semibold text-[#B8C2D1]">Source Status</span>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {DEFAULT_SOURCES.map((source) => {
              const enabled = selectedSources.includes(source);
              const sourceError = sourceErrors[source];
              const count = sourceCounts[source];
              const isOk = enabled && !loading && !sourceError;
              const isError = enabled && !loading && !!sourceError;
              const isDisabled = !enabled;

              return (
                <div
                  key={source}
                  className="rounded-lg border border-[#263244] bg-[#0D141E] p-3"
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F7F1E6]">
                      {SOURCE_LABELS[source]}
                    </span>
                    {isDisabled && (
                      <span className="text-xs text-[#657386]">Disabled</span>
                    )}
                    {loading && enabled && (
                      <span className="text-xs text-[#8B98AA]">Loading...</span>
                    )}
                    {isOk && (
                      <span className="text-xs text-[#6EE7B7]">OK</span>
                    )}
                    {isError && (
                      <span className="text-xs text-[#F87171]">Error</span>
                    )}
                  </div>
                  <p className="text-xs text-[#8B98AA]">
                    {isDisabled && 'Not selected for this run'}
                    {!isDisabled && loading && 'Fetching latest posts...'}
                    {isOk && `${count} post${count === 1 ? '' : 's'} returned`}
                    {isError && sourceError}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {loading && posts.length === 0 && (
        <div className="card">
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#C9A84C] border-t-transparent" />
              <p className="text-sm font-medium text-[#8B98AA]">Fetching signals from multiple sources...</p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="card border-[#F87171]/30">
          <div className="flex items-center gap-3 py-4">
            <AlertCircle className="h-5 w-5 text-[#F87171]" />
            <p className="text-sm text-[#F87171]">{error}</p>
          </div>
        </div>
      )}

      <div className="grid gap-4">
        {posts.map((post) => (
          <article
            key={post.id}
            className="card interactive-card relative overflow-hidden"
          >
            <div className="relative z-10 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`badge ${
                      post.platform === 'REDDIT' ? 'bg-orange-500/20 text-orange-400' : 
                      post.platform === 'X_PLATFORM' ? 'bg-blue-500/20 text-blue-400' : 
                      post.platform === 'HELLOPETER' ? 'bg-green-500/20 text-green-400' : 
                      'badge-primary'
                    }`}>
                      {getPlatformIcon(post.platform)}
                      <span className="ml-1">{post.platform}</span>
                    </span>
                    <span className="text-xs text-[#657386] font-medium">
                      #{post.id.slice(0, 8)}
                    </span>
                  </div>
                  <h2 className="text-lg font-extrabold text-[#F7F1E6] leading-snug">
                    {post.content}
                  </h2>
                </div>
                <a
                  href={post.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 rounded-lg border border-[#263244] bg-[#0D141E] p-2 text-[#8B98AA] transition-colors hover:border-[#C9A84C]/45 hover:text-[#C9A84C]"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm text-[#8B98AA]">
                <div className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  <span className="font-medium">{post.authorHandle}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(post.createdAt)}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      {!loading && posts.length === 0 && !error && (
        <div className="card text-center py-12">
          <p className="text-[#8B98AA]">No signals found for the current query across selected sources.</p>
        </div>
      )}
    </div>
  );
}
