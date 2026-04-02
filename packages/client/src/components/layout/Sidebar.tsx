import { NavLink } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutDashboard,
  Monitor,
  Globe,
  Gauge,
  Bell,
  Shield,
  Settings,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Vue d\'ensemble' },
  { to: '/devices', icon: Monitor, label: 'Appareils' },
  { to: '/dns', icon: Globe, label: 'DNS' },
  { to: '/speed', icon: Gauge, label: 'Débit' },
  { to: '/alerts', icon: Bell, label: 'Alertes' },
  { to: '/security', icon: Shield, label: 'Sécurité' },
  { to: '/settings', icon: Settings, label: 'Paramètres' },
];

export default function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-16 flex-col items-center border-r border-nw-border bg-nw-bg py-4 lg:w-56">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2 px-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-nw-accent/10">
          <div className="h-3 w-3 rounded-full bg-nw-accent status-dot-online" />
        </div>
        <span className="hidden text-lg font-bold tracking-tight gradient-text lg:block">
          NetWatch
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 px-2 w-full">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                isActive
                  ? 'bg-nw-accent/10 text-nw-accent'
                  : 'text-nw-text-secondary hover:bg-white/5 hover:text-nw-text',
              )
            }
          >
            <Icon size={20} />
            <span className="hidden lg:block">{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Version */}
      <div className="hidden px-4 text-xs text-nw-text-muted lg:block">
        v0.1.0
      </div>
    </aside>
  );
}
