import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Search, Bell, Plus, Menu } from 'lucide-react';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen app-surface">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      <main className={`min-h-screen transition-all duration-300 ${sidebarCollapsed ? 'ml-16' : 'ml-60'}`}>
        <header className="sticky top-0 z-40 border-b border-[#263244]/80 bg-[#080B10]/82 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="icon-button lg:hidden"
              aria-label="Toggle navigation"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <div className="relative max-w-xl">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B98AA]" />
                <input
                  type="text"
                  placeholder="Search signals, watchlists, or opportunities"
                  className="input-search pl-11"
                />
              </div>
            </div>

            <div className="hidden items-center gap-3 md:flex">
              <div className="badge status-success">
                <span className="h-2 w-2 rounded-full bg-[#62D99C] animate-pulse" />
                System online
              </div>
              <button type="button" className="btn-primary">
                <Plus className="h-4 w-4" />
                Add New
              </button>
              <button type="button" className="icon-button relative" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#F87171]" />
              </button>
            </div>
          </div>
        </header>

        <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
