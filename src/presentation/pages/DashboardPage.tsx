import { ArrowUpRight, MessageSquareWarning, Zap, Target, Radio } from 'lucide-react';

const metrics = [
  { name: 'Complaints Indexed (7d)', value: '1,240', change: '+12.5%', trend: 'up', icon: MessageSquareWarning },
  { name: 'Top Pain Point', value: 'App Login Error', change: '+24.1%', trend: 'up', icon: Zap },
  { name: 'Active Watchlists', value: '3', change: '0%', trend: 'neutral', icon: Target },
];

const recentOpportunities = [
  { title: 'Simplified Payroll Sync', score: 8.9, mentions: 134, signal: 'High' },
  { title: 'Network Status Reporter', score: 7.2, mentions: 89, signal: 'Medium' },
  { title: 'Transparent Fee Calculator', score: 9.1, mentions: 245, signal: 'High' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="page-eyebrow">Market intelligence</p>
          <h1 className="page-title mt-2">South Africa signal room</h1>
          <p className="page-description">Real-time market intelligence for South Africa</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="badge status-success">
            <span className="h-2 w-2 rounded-full bg-[#62D99C] animate-pulse" />
            System online
          </div>
          <select className="select-control w-auto min-w-36">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>All time</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <div key={metric.name} className="card interactive-card">
            <div className="relative z-10">
              <div className="mb-5 flex items-start justify-between gap-4">
                <div className="metric-icon">
                  <metric.icon className="h-5 w-5" />
                </div>
                <span className={`badge ${metric.trend === 'up' ? 'status-success' : ''}`}>
                  {metric.change}
                  {metric.trend === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
                </span>
              </div>
              <p className="text-3xl font-extrabold text-[#F7F1E6]">{metric.value}</p>
              <p className="mt-2 text-sm font-semibold text-[#8B98AA]">{metric.name}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <div className="card h-[400px]">
            <div className="relative z-10 mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="page-eyebrow">Weighted sentiment</p>
                <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Sentiment Timeline</h2>
              </div>
              <div className="flex gap-2">
                <span className="badge badge-primary">Weighted</span>
                <span className="badge">Raw</span>
              </div>
            </div>

            <div className="relative h-[290px] overflow-hidden rounded-lg border border-[#263244] bg-[#0A0F16]">
              <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(#263244_1px,transparent_1px),linear-gradient(90deg,#263244_1px,transparent_1px)] [background-size:42px_42px]" />
              <div className="absolute inset-x-8 bottom-10 h-36 bg-gradient-to-t from-[#C9A84C]/5 to-[#C9A84C]/70 [clip-path:polygon(0_68%,10%_52%,20%_60%,31%_28%,42%_46%,53%_20%,64%_38%,76%_18%,88%_32%,100%_24%,100%_100%,0_100%)]" />
              <div className="absolute inset-x-8 bottom-10 h-px bg-[#C9A84C]/70" />
              <div className="absolute left-6 top-6 flex items-center gap-2 text-sm font-bold text-[#B8C2D1]">
                <Radio className="h-4 w-4 text-[#C9A84C]" />
                Signal preview
              </div>
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between text-xs font-semibold text-[#657386]">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <div className="card h-full">
            <div className="relative z-10 mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="page-eyebrow">Opportunity radar</p>
                <h2 className="mt-2 text-lg font-extrabold text-[#F7F1E6]">Top Signals</h2>
              </div>
              <a href="/opportunities" className="text-sm font-bold text-[#E0C46A] hover:text-[#F7F1E6]">
                View All
              </a>
            </div>

            <div className="relative z-10 space-y-3">
              {recentOpportunities.map((opp) => (
                <div key={opp.title} className="rounded-lg border border-[#263244] bg-[#0D141E] p-4 transition-colors hover:border-[#C9A84C]/45">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <h4 className="text-sm font-extrabold text-[#F7F1E6]">{opp.title}</h4>
                    <span className={`badge ${opp.signal === 'High' ? 'status-warning' : 'status-info'}`}>
                      {opp.score}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-[#8B98AA]">{opp.mentions} signals</p>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((signal) => (
                        <div
                          key={signal}
                          className={`h-1.5 w-5 rounded-sm ${signal <= Math.ceil(opp.score / 2) ? 'bg-[#C9A84C]' : 'bg-[#263244]'}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button className="btn-primary relative z-10 mt-5 w-full">
              Run Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
