import { Filter, X } from 'lucide-react';
import { Platform } from '../../domain/value-objects/Platform';

const SOURCE_OPTIONS: Platform[] = ['REDDIT', 'X_PLATFORM', 'HELLOPETER', 'RSS'];

export interface FilterState {
  sentiment: 'ALL' | 'NEGATIVE' | 'NEUTRAL' | 'POSITIVE';
  minVolume: number;
  recency: 'ALL' | '24h' | '7d' | '30d';
  sources: Platform[];
}

interface FiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onApply: () => void;
  onClear: () => void;
  className?: string;
}

const defaultFilters: FilterState = {
  sentiment: 'ALL',
  minVolume: 1,
  recency: 'ALL',
  sources: [...SOURCE_OPTIONS],
};

export default function Filters({
  filters,
  onChange,
  onApply,
  onClear,
  className = '',
}: FiltersProps) {
  const hasActiveFilters =
    filters.sentiment !== 'ALL' ||
    filters.minVolume > 1 ||
    filters.recency !== 'ALL' ||
    filters.sources.length !== SOURCE_OPTIONS.length;

  function toggleSource(source: Platform) {
    const nextSources = filters.sources.includes(source)
      ? filters.sources.filter((item) => item !== source)
      : [...filters.sources, source];

    onChange({
      ...filters,
      sources: nextSources,
    });
  }

  function formatSourceLabel(source: Platform): string {
    if (source === 'X_PLATFORM') return 'X';
    return source;
  }

  return (
    <div className={`card ${className}`}>
      <div className="relative z-10 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-[#C9A84C]" />
            <span className="text-sm font-semibold text-[#B8C2D1]">
              Filter Results
            </span>
          </div>
          {hasActiveFilters && (
            <button
              onClick={onClear}
              className="flex items-center gap-1 text-xs font-medium text-[#8B98AA] hover:text-[#F7F1E6]"
            >
              <X className="h-3 w-3" />
              Clear Filters
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          {/* Sentiment Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#657386]">
              Sentiment
            </label>
            <select
              value={filters.sentiment}
              onChange={(e) =>
                onChange({
                  ...filters,
                  sentiment: e.target.value as FilterState['sentiment'],
                })
              }
              className="select-control w-full"
            >
              <option value="ALL">All Sentiments</option>
              <option value="NEGATIVE">Negative (Concerns)</option>
              <option value="NEUTRAL">Neutral</option>
              <option value="POSITIVE">Positive (Praise)</option>
            </select>
          </div>

          {/* Volume Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#657386]">
              Min Posts
            </label>
            <select
              value={filters.minVolume}
              onChange={(e) =>
                onChange({
                  ...filters,
                  minVolume: parseInt(e.target.value),
                })
              }
              className="select-control w-full"
            >
              <option value={1}>Any Volume</option>
              <option value={5}>5+ Posts</option>
              <option value={10}>10+ Posts</option>
              <option value={20}>20+ Posts</option>
            </select>
          </div>

          {/* Recency Filter */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#657386]">
              Timeframe
            </label>
            <select
              value={filters.recency}
              onChange={(e) =>
                onChange({
                  ...filters,
                  recency: e.target.value as FilterState['recency'],
                })
              }
              className="select-control w-full"
            >
              <option value="ALL">All Time</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </div>

          {/* Apply Button */}
          <div>
            <button
              onClick={onApply}
              className="btn-primary w-full"
            >
              Apply Filters
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[#657386]">
            Sources
          </label>
          <div className="flex flex-wrap gap-3 rounded-lg border border-[#263244] bg-[#0D141E] p-3">
            {SOURCE_OPTIONS.map((source) => {
              const checked = filters.sources.includes(source);
              return (
                <label key={source} className="flex items-center gap-2 text-sm text-[#B8C2D1]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSource(source)}
                    className="h-4 w-4 rounded border-[#3A4558] bg-transparent accent-[#C9A84C]"
                  />
                  <span>{formatSourceLabel(source)}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 border-t border-[#263244] pt-4">
            <span className="text-xs text-[#657386]">Active:</span>
            {filters.sentiment !== 'ALL' && (
              <span className="badge badge-primary text-xs">
                {filters.sentiment.toLowerCase()} sentiment
              </span>
            )}
            {filters.minVolume > 1 && (
              <span className="badge badge-primary text-xs">
                {filters.minVolume}+ posts
              </span>
            )}
            {filters.recency !== 'ALL' && (
              <span className="badge badge-primary text-xs">
                Last {filters.recency}
              </span>
            )}
            {filters.sources.length !== SOURCE_OPTIONS.length && (
              <span className="badge badge-primary text-xs">
                Sources: {filters.sources.map(formatSourceLabel).join(', ')}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export { defaultFilters };
