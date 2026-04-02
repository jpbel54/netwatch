import { useState } from 'react';
import { useDevices } from '../hooks/useDevices';
import DeviceGrid from '../components/devices/DeviceGrid';
import NetworkMap from '../components/devices/NetworkMap';

export default function Devices() {
  const { devices, loading } = useDevices();
  const [view, setView] = useState<'grid' | 'map'>('grid');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-1 text-xl font-bold text-nw-text">Appareils</h1>
          <p className="text-sm text-nw-text-secondary">
            {devices.filter(d => d.is_online).length} en ligne — {devices.length} total
          </p>
        </div>
        <div className="flex rounded-lg border border-nw-border bg-nw-bg/50 p-0.5">
          <button
            onClick={() => setView('grid')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              view === 'grid' ? 'bg-nw-accent/15 text-nw-accent' : 'text-nw-text-muted hover:text-nw-text-secondary'
            }`}
          >
            Grille
          </button>
          <button
            onClick={() => setView('map')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              view === 'map' ? 'bg-nw-accent/15 text-nw-accent' : 'text-nw-text-muted hover:text-nw-text-secondary'
            }`}
          >
            Carte réseau
          </button>
        </div>
      </div>

      {view === 'grid' ? (
        <DeviceGrid devices={devices} loading={loading} />
      ) : (
        <NetworkMap devices={devices} />
      )}
    </div>
  );
}
