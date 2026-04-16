import { Plus, Search, MoreVertical, Activity, Filter } from 'lucide-react';

const watchlists = [
  { name: 'SA Fintech Complaints', keywords: ['Capitec down', 'FNB app error', 'Standard Bank fees'], sources: ['Reddit', 'HelloPeter'], status: 'ACTIVE', posts: 1240 },
  { name: 'Retail Logistics Frustrations', keywords: ['Takealot late', 'Courier Guy tracking', 'Pudo lost'], sources: ['Reddit', 'X Platform'], status: 'ACTIVE', posts: 843 },
  { name: 'Telecom Signal Drops', keywords: ['Vodacom no signal', 'MTN slow', 'Rain terrible'], sources: ['Reddit', 'HelloPeter', 'X Platform'], status: 'PAUSED', posts: 4210 },
];

export default function WatchlistsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="page-eyebrow">Source control</p>
          <h1 className="page-title mt-2">Watchlists</h1>
          <p className="page-description">Manage your monitoring keywords and data sources</p>
        </div>
        <button type="button" className="btn-primary w-fit">
          <Plus className="h-4 w-4" />
          New Watchlist
        </button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B98AA]" />
          <input
            type="text"
            placeholder="Search watchlists"
            className="input-search pl-10"
          />
        </div>
        <button type="button" className="btn-secondary w-fit">
          <Filter className="h-4 w-4" />
          Filter
        </button>
      </div>

      <div className="card table-shell">
        <table className="w-full">
          <thead>
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-4 py-4">Keywords</th>
              <th className="px-4 py-4">Sources</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4 text-right">Posts</th>
              <th className="w-12 px-4 py-4" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {watchlists.map((watchlist) => (
              <tr key={watchlist.name}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className={`h-2.5 w-2.5 rounded-full ${watchlist.status === 'ACTIVE' ? 'bg-[#62D99C]' : 'bg-[#657386]'}`} />
                    <span className="font-extrabold text-[#F7F1E6]">{watchlist.name}</span>
                  </div>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-1.5">
                    {watchlist.keywords.map((keyword) => (
                      <span key={keyword} className="chip">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-4 py-4">
                  <span className="text-sm font-semibold text-[#B8C2D1]">{watchlist.sources.join(', ')}</span>
                </td>
                <td className="px-4 py-4">
                  <span className={`badge ${watchlist.status === 'ACTIVE' ? 'status-success' : ''}`}>
                    {watchlist.status === 'ACTIVE' && <Activity className="h-3.5 w-3.5" />}
                    {watchlist.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right">
                  <span className="font-extrabold text-[#F7F1E6]">{watchlist.posts.toLocaleString()}</span>
                </td>
                <td className="px-4 py-4">
                  <button type="button" className="icon-button h-8 w-8" aria-label={`More actions for ${watchlist.name}`}>
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
