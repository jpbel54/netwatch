import { useState, useEffect } from 'react';
import { api, type Alert } from '../../lib/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import AlertCard from './AlertCard';
import EmptyState from '../shared/EmptyState';

export default function AlertsFeed() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [filter, setFilter] = useState<'all' | 'danger' | 'warning' | 'info'>('all');
  const { on } = useWebSocket();

  useEffect(() => {
    api.getAlerts({ limit: 100 }).then(setAlerts).catch(() => {});
  }, []);

  useEffect(() => {
    return on('alert:new', (raw) => {
      const alert = raw as Alert;
      setAlerts(prev => [alert, ...prev]);
    });
  }, [on]);

  const handleMarkRead = async (id: number) => {
    await api.markAlertRead(id);
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: 1 } : a));
  };

  const filtered = filter === 'all'
    ? alerts
    : alerts.filter(a => a.type === filter);

  const filters = [
    { key: 'all', label: 'Toutes' },
    { key: 'danger', label: 'Danger' },
    { key: 'warning', label: 'Warning' },
    { key: 'info', label: 'Info' },
  ] as const;

  return (
    <div>
      <div className="mb-4 flex gap-2">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === f.key
                ? 'bg-nw-accent/15 text-nw-accent'
                : 'text-nw-text-muted hover:text-nw-text-secondary'
            }`}
          >
            {f.label} ({f.key === 'all' ? alerts.length : alerts.filter(a => a.type === f.key).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="🔔"
          title="Aucune alerte"
          description="Tout semble fonctionner correctement."
        />
      ) : (
        <div className="space-y-2">
          {filtered.map(alert => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onMarkRead={handleMarkRead}
            />
          ))}
        </div>
      )}
    </div>
  );
}
