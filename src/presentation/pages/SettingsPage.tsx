import { Save, Key, Bell, Globe, Database } from 'lucide-react';

const sources = ['Reddit', 'HelloPeter', 'X Platform'];

export default function SettingsPage() {
  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <p className="page-eyebrow">Control plane</p>
        <h1 className="page-title mt-2">Settings</h1>
        <p className="page-description">Configure your platform preferences and API keys</p>
      </div>

      <div className="space-y-6">
        <section className="card">
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="metric-icon h-10 w-10">
                <Key className="h-5 w-5" />
              </div>
              <div>
                <p className="page-eyebrow">Credentials</p>
                <h2 className="text-lg font-extrabold text-[#F7F1E6]">API Configuration</h2>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#B8C2D1]">OpenRouter API Key</label>
                <input
                  type="password"
                  placeholder="sk-or-..."
                  className="input-search"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-[#B8C2D1]">Convex Deployment URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  className="input-search"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="metric-icon h-10 w-10">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <p className="page-eyebrow">Connectors</p>
                <h2 className="text-lg font-extrabold text-[#F7F1E6]">Data Sources</h2>
              </div>
            </div>
            <div className="space-y-3">
              {sources.map((source) => (
                <div key={source} className="flex items-center justify-between gap-4 rounded-lg border border-[#263244] bg-[#0D141E] p-3">
                  <span className="text-sm font-extrabold text-[#F7F1E6]">{source}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-[#8B98AA]">Enabled</span>
                    <button type="button" className="relative h-6 w-11 rounded-lg border border-[#C9A84C]/32 bg-[#C9A84C]/24" aria-label={`${source} enabled`}>
                      <span className="absolute right-0.5 top-0.5 h-5 w-5 rounded-md bg-[#E0C46A] shadow-[0_4px_12px_rgba(201,168,76,0.32)]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card">
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="metric-icon h-10 w-10">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <p className="page-eyebrow">Thresholds</p>
                <h2 className="text-lg font-extrabold text-[#F7F1E6]">Alert Thresholds</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-bold text-[#B8C2D1]">Minimum Opportunity Score</label>
                <input
                  type="number"
                  defaultValue={7}
                  className="input-search"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-bold text-[#B8C2D1]">Cron Interval</label>
                <select className="select-control">
                  <option>30 minutes</option>
                  <option>1 hour</option>
                  <option>6 hours</option>
                  <option>24 hours</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="relative z-10">
            <div className="mb-5 flex items-center gap-3">
              <div className="metric-icon h-10 w-10">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <p className="page-eyebrow">Geography</p>
                <h2 className="text-lg font-extrabold text-[#F7F1E6]">Target Regions</h2>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-bold text-[#B8C2D1]">Default Scope</label>
              <select className="select-control max-w-xs">
                <option>South Africa</option>
                <option>Africa</option>
                <option>Global</option>
              </select>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button type="button" className="btn-primary">
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
