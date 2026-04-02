import { useState, useEffect } from 'react';
import { Bell, Search } from 'lucide-react';
import { useWebSocket } from '../../hooks/useWebSocket';
import { api, type Alert } from '../../lib/api';

export default function TopBar() {
  const { connected } = useWebSocket();
  const [search, setSearch] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    api.getAlerts({ unread: true, limit: 100 }).then(alerts => {
      setUnreadCount(alerts.filter(a => !a.is_read).length);
    }).catch(() => {});
  }, []);

  const { on } = useWebSocket();
  useEffect(() => {
    return on('alert:new', () => {
      setUnreadCount(prev => prev + 1);
    });
  }, [on]);

  return (
    <header className="fixed right-0 top-0 z-20 flex h-14 items-center justify-between border-b border-nw-border bg-nw-bg/80 backdrop-blur-md px-6 left-16 lg:left-56">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-bold tracking-tight">
          <span className="gradient-text">NetWatch</span>
        </h1>
        <div className="flex items-center gap-2 rounded-full bg-nw-accent/10 px-3 py-1">
          <span className={`status-dot ${connected ? 'status-dot-online' : 'status-dot-offline'}`} />
          <span className={`text-xs font-semibold ${connected ? 'text-nw-accent' : 'text-nw-danger'}`}>
            {connected ? 'EN LIGNE' : 'DÉCONNECTÉ'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-nw-text-muted" size={16} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher..."
            className="h-8 w-56 rounded-lg border border-nw-border bg-nw-surface pl-9 pr-3 text-sm text-nw-text placeholder:text-nw-text-muted focus:border-nw-accent/30 focus:outline-none focus:ring-1 focus:ring-nw-accent/20"
          />
        </div>

        {/* Notifications */}
        <button className="relative rounded-lg p-2 text-nw-text-secondary transition-colors hover:bg-white/5 hover:text-nw-text">
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-nw-danger px-1 text-[10px] font-bold text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
