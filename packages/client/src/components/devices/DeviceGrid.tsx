import { useState } from 'react';
import { type Device } from '../../lib/api';
import DeviceCard from './DeviceCard';
import DeviceDetail from './DeviceDetail';
import EmptyState from '../shared/EmptyState';

interface DeviceGridProps {
  devices: Device[];
  loading: boolean;
}

export default function DeviceGrid({ devices, loading }: DeviceGridProps) {
  const [selected, setSelected] = useState<Device | null>(null);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');

  const filtered = devices.filter(d => {
    if (filter === 'online') return d.is_online;
    if (filter === 'offline') return !d.is_online;
    return true;
  });

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="card h-36 animate-pulse bg-nw-surface" />
        ))}
      </div>
    );
  }

  if (devices.length === 0) {
    return (
      <EmptyState
        icon="📡"
        title="Aucun appareil détecté"
        description="Le scan réseau n'a pas encore trouvé d'appareils. Vérifiez votre configuration réseau."
      />
    );
  }

  return (
    <>
      {/* Filters */}
      <div className="mb-4 flex gap-2">
        {(['all', 'online', 'offline'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              filter === f
                ? 'bg-nw-accent/15 text-nw-accent'
                : 'text-nw-text-muted hover:text-nw-text-secondary'
            }`}
          >
            {f === 'all' ? `Tous (${devices.length})` :
             f === 'online' ? `En ligne (${devices.filter(d => d.is_online).length})` :
             `Hors ligne (${devices.filter(d => !d.is_online).length})`}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {filtered.map(device => (
          <DeviceCard
            key={device.id}
            device={device}
            onClick={setSelected}
          />
        ))}
      </div>

      {/* Detail modal */}
      {selected && (
        <DeviceDetail
          device={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
