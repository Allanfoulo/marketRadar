import { Star, AlertCircle, ArrowRight, Filter } from 'lucide-react';

const insights = [
  {
    platform: 'Reddit',
    author: 'za_dev',
    painPoint: 'Local payment gate integrations are poorly documented',
    sentiment: 'Negative',
    opportunityScore: 8,
    industry: 'Fintech',
    summary: 'User is extremely frustrated trying to integrate legacy local payment gateways due to outdated API docs and poor support.',
    time: '2 hours ago'
  },
  {
    platform: 'HelloPeter',
    author: 'Anonymous',
    painPoint: 'Internet service provider keeps dropping connection during loadshedding despite UPS',
    sentiment: 'Negative',
    opportunityScore: 6,
    industry: 'Telecom',
    summary: 'Customer complains that the ISP tower loses power immediately, rendering their home UPS useless.',
    time: '5 hours ago'
  },
  {
    platform: 'X Platform',
    author: 'biz_owner',
    painPoint: "Accounting software formatting doesn't match SARS requirements automatically",
    sentiment: 'Neutral',
    opportunityScore: 9,
    industry: 'Accounting',
    summary: 'Small business owner asking for a tool that formats standard Xero exports exactly as SARS wants them.',
    time: '24 hours ago'
  }
];

const tabs = ['All', 'Fintech', 'Telecom', 'Retail', 'Banking', 'Healthcare', 'Energy'];

export default function InsightsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="page-eyebrow">Review queue</p>
          <h1 className="page-title mt-2">Insights Feed</h1>
          <p className="page-description">AI-detected pain points and business opportunities</p>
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

      <div className="space-y-4">
        {insights.map((insight) => (
          <article key={`${insight.platform}-${insight.author}-${insight.time}`} className="card interactive-card">
            <div className="relative z-10">
              <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="badge badge-primary">{insight.platform}</span>
                  <span className="text-xs font-semibold text-[#8B98AA]">
                    {insight.author} - {insight.time}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`badge ${insight.sentiment === 'Negative' ? 'status-danger' : ''}`}>
                    <AlertCircle className="h-3.5 w-3.5" />
                    {insight.sentiment}
                  </span>
                  <span className="badge status-info">
                    <Star className="h-3.5 w-3.5" />
                    Score {insight.opportunityScore}
                  </span>
                </div>
              </div>

              <h3 className="mb-3 text-lg font-extrabold leading-snug text-[#F7F1E6]">
                "{insight.painPoint}"
              </h3>
              <p className="mb-5 max-w-4xl text-sm leading-6 text-[#B8C2D1]">
                {insight.summary}
              </p>

              <div className="flex flex-col gap-3 border-t border-[#263244] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#657386]">Industry</span>
                  <span className="chip">{insight.industry}</span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E0C46A] hover:text-[#F7F1E6]">
                  View Source <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
