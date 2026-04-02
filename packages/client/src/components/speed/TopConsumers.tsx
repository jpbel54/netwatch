import { useBandwidthMetrics } from '../../hooks/useMetrics';
import { useDevices } from '../../hooks/useDevices';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { DEVICE_ICONS, COLORS } from '../../lib/constants';

export default function TopConsumers() {
  const { data } = useBandwidthMetrics();
  const { devices } = useDevices();

  const consumers = data
    .map(b => {
      const device = devices.find(d => d.id === b.device_id);
      return device ? { ...b, device } : null;
    })
    .filter(Boolean)
    .sort((a, b) => (b!.download_mbps + b!.upload_mbps) - (a!.download_mbps + a!.upload_mbps))
    .slice(0, 10) as Array<{ device_id: number; download_mbps: number; upload_mbps: number; device: (typeof devices)[0] }>;

  if (consumers.length === 0) return null;

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-nw-text">Top consommateurs</h3>
      <div className="space-y-3">
        {consumers.map(c => {
          const icon = DEVICE_ICONS[c.device.device_type] || '❓';
          return (
            <div key={c.device_id} className="flex items-center gap-3">
              <span className="text-lg">{icon}</span>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-medium text-nw-text">
                  {c.device.device_name || c.device.hostname || c.device.ip}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1 text-nw-accent">
                  <ArrowDown size={12} />
                  {c.download_mbps.toFixed(1)}
                </span>
                <span className="flex items-center gap-1 text-nw-blue">
                  <ArrowUp size={12} />
                  {c.upload_mbps.toFixed(1)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
