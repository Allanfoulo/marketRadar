import { Search, Filter, TrendingUp, Zap, Target } from 'lucide-react';

const opportunities = [
  { id: 1, title: 'Simplified Payroll Sync', industry: 'Fintech', score: 8.9, signals: 134, status: 'New' },
  { id: 2, title: 'Network Status Reporter', industry: 'Telecom', score: 7.2, signals: 89, status: 'Investigating' },
  { id: 3, title: 'Transparent Fee Calculator', industry: 'Banking', score: 9.1, signals: 245, status: 'Validated' },
  { id: 4, title: 'Loadshedding Backup Solution', industry: 'Utilities', score: 8.5, signals: 312, status: 'New' },
  { id: 5, title: 'SARS Auto-Filing Tool', industry: 'Accounting', score: 9.3, signals: 178, status: 'Validated' },
];

const tabs = ['All', 'New', 'Investigating', 'Validated', 'Rejected'];

function statusClass(status: string) {
  if (status === 'Validated') return 'status-success';
  if (status === 'Investigating') return 'status-info';
  return '';
}

export default function OpportunitiesPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="page-eyebrow">Decision pipeline</p>
        <h1 className="page-title mt-2">Opportunities</h1>
        <p className="page-description">AI-detected business opportunities ranked by potential</p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B98AA]" />
          <input
            type="text"
            placeholder="Search opportunities"
            className="input-search pl-10"
          />
        </div>
        <button type="button" className="btn-secondary w-fit">
          <Filter className="h-4 w-4" />
          Filter
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            className={`tab ${index === 0 ? 'tab-active' : 'tab-inactive'}`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4">
        {opportunities.map((opportunity) => (
          <article key={opportunity.id} className="card interactive-card">
            <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 flex-1 items-start gap-4">
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border ${
                  opportunity.score >= 8
                    ? 'border-[#F59E0B]/32 bg-[#F59E0B]/12 text-[#FBBF24]'
                    : 'border-[#7CA7FF]/30 bg-[#7CA7FF]/12 text-[#7CA7FF]'
                }`}>
                  <Target className="h-6 w-6" />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-[#F7F1E6]">{opportunity.title}</h3>
                    <TrendingUp className="h-4 w-4 text-[#62D99C]" />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-[#8B98AA]">
                    <span>{opportunity.industry}</span>
                    <span className="text-[#46556B]">/</span>
                    <span>{opportunity.signals} signals</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
                <div className="rounded-lg border border-[#263244] bg-[#0D141E] px-4 py-2 sm:text-right">
                  <div className="flex items-center gap-1 sm:justify-end">
                    <Zap className="h-4 w-4 text-[#FBBF24]" />
                    <span className="text-2xl font-extrabold text-[#F7F1E6]">{opportunity.score}</span>
                  </div>
                  <p className="text-xs font-semibold text-[#657386]">Score</p>
                </div>

                <span className={`badge ${statusClass(opportunity.status)}`}>
                  {opportunity.status}
                </span>

                <button type="button" className="btn-primary">
                  Investigate
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
