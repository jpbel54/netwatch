import { useState, useEffect } from 'react';
import { Globe, ShieldOff } from 'lucide-react';
import { api, type DnsStats } from '../../lib/api';
import StatCard from '../dashboard/StatCard';
import { COLORS } from '../../lib/constants';

export default function DnsOverview() {
  const [stats, setStats] = useState<DnsStats | null>(null);

  useEffect(() => {
    api.getDnsStats().then(setStats).catch(() => {});
    const interval = setInterval(() => {
      api.getDnsStats().then(setStats).catch(() => {});
    }, 10000);
    return () => clearInterval(interval);
  }, []);

  if (!stats) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card h-28 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      <StatCard
        label="Requêtes totales"
        value={stats.total_queries.toLocaleString()}
        accentColor={COLORS.blue}
        icon={<Globe size={18} />}
      />
      <StatCard
        label="Requêtes bloquées"
        value={stats.blocked_queries.toLocaleString()}
        accentColor={COLORS.danger}
        icon={<ShieldOff size={18} />}
      />
      <StatCard
        label="Taux de blocage"
        value={stats.block_percentage.toFixed(1)}
        unit="%"
        accentColor={COLORS.warning}
      />
    </div>
  );
}
