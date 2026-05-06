import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListFilter,
  Lightbulb,
  TrendingUp,
  Bot,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Activity,
  Rss
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Watchlists', href: '/watchlists', icon: ListFilter },
  { name: 'RSS Feeds', href: '/feed', icon: Rss },
  { name: 'Insights Feed', href: '/insights', icon: Lightbulb },
  { name: 'Opportunities', href: '/opportunities', icon: TrendingUp },
  { name: 'Agent Harness', href: '/agents', icon: Bot },
  { name: 'Settings', href: '/settings', icon: Settings },
];

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside className={`fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-[#263244] bg-[#0A0F16]/96 shadow-[18px_0_60px_rgba(0,0,0,0.32)] backdrop-blur-xl transition-all duration-300 ${collapsed ? 'w-16' : 'w-60'}`}>
      <div className={`flex items-center border-b border-[#263244] p-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed && (
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E0C46A]/30 bg-[#C9A84C] text-sm font-black text-[#080B10] shadow-[0_0_34px_rgba(201,168,76,0.24)]">
              MR
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold text-[#F7F1E6]">
                MarketRader
              </h1>
              <p className="text-[11px] font-semibold text-[#8B98AA]">
                Signal Intelligence
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onToggle}
          className="icon-button h-8 w-8"
          aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 space-y-2 overflow-hidden px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#C9A84C] text-[#080B10] shadow-[0_10px_28px_rgba(201,168,76,0.18)]'
                    : 'text-[#8B98AA] hover:bg-[#C9A84C]/10 hover:text-[#F7F1E6]'
                } ${collapsed ? 'justify-center' : ''}`
              }
              title={collapsed ? item.name : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className={`space-y-3 border-t border-[#263244] p-4 ${collapsed ? 'px-2' : ''}`}>
        {!collapsed && (
          <div className="panel-muted p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#B8C2D1]">
              <Activity className="h-3.5 w-3.5 text-[#62D99C]" />
              Operational
            </div>
            <p className="text-[11px] text-[#8B98AA]">Live scans across Reddit, HelloPeter, and X Platform.</p>
          </div>
        )}

        <button className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-[#8B98AA] transition-all duration-150 hover:bg-[#C9A84C]/10 hover:text-[#F7F1E6] ${collapsed ? 'justify-center' : ''}`}>
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="truncate">Logout</span>}
        </button>

        <div className={`flex items-center gap-3 rounded-lg border border-[#263244] bg-[#101722] p-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C9A84C]/14 text-sm font-black text-[#E0C46A] ring-1 ring-[#C9A84C]/24">
            AD
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-[#F7F1E6]">Admin User</p>
              <p className="text-[11px] text-[#8B98AA]">Super Admin</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
