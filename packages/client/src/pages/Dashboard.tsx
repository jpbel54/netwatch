import OverviewGrid from '../components/dashboard/OverviewGrid';
import PingGraph from '../components/dashboard/PingGraph';
import BandwidthSummary from '../components/dashboard/BandwidthSummary';
import { useDevices } from '../hooks/useDevices';
import DeviceGrid from '../components/devices/DeviceGrid';

export default function Dashboard() {
  const { devices, loading } = useDevices();
  const onlineDevices = devices.filter(d => d.is_online).slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-bold text-nw-text">Vue d'ensemble</h1>
        <p className="text-sm text-nw-text-secondary">Monitoring réseau en temps réel</p>
      </div>

      <OverviewGrid />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PingGraph />
        </div>
        <BandwidthSummary />
      </div>

      <div>
        <h2 className="mb-4 text-sm font-semibold text-nw-text">Appareils récents</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {onlineDevices.map(device => (
            <div key={device.id} className="card p-3">
              <div className="flex items-center gap-3">
                <span className="status-dot status-dot-online" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-nw-text">
                    {device.device_name || device.hostname || device.ip}
                  </p>
                  <p className="font-mono text-[10px] text-nw-text-muted">{device.ip}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
