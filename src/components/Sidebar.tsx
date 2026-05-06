import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ListFilter,
  Lightbulb,
  TrendingUp,
  Bot,
  Settings,
  Rss
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', href: '/', icon: LayoutDashboard },
  { name: 'Watchlists', href: '/watchlists', icon: ListFilter },
  { name: 'RSS Feeds', href: '/feed', icon: Rss },
  { name: 'Insights feed', href: '/insights', icon: Lightbulb },
  { name: 'Opportunities', href: '/opportunities', icon: TrendingUp },
  { name: 'Agent Harness', href: '/agents', icon: Bot },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="flex h-full w-64 flex-col border-r border-[#263244] bg-[#0A0F16] font-sans">
      <div className="border-b border-[#263244] p-5">
        <h1 className="flex items-center gap-2 text-lg font-extrabold text-[#F7F1E6]">
          <span className="h-2 w-2 rounded-full bg-[#C9A84C] animate-pulse" />
          MarketRader
        </h1>
        <p className="mt-1 text-[11px] font-semibold text-[#8B98AA]">SA Recon</p>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-bold transition-all duration-150 ${
                  isActive
                    ? 'bg-[#C9A84C] text-[#080B10]'
                    : 'text-[#8B98AA] hover:bg-[#C9A84C]/10 hover:text-[#F7F1E6]'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
