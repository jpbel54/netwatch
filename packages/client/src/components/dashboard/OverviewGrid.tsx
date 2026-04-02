import { useState, useEffect } from 'react';
import { Monitor, Globe, Gauge, Shield } from 'lucide-react';
import StatCard from './StatCard';
import { useDevices } from '../../hooks/useDevices';
import { usePingMetrics } from '../../hooks/useMetrics';
import { api, type DnsStats, type SpeedTestResult, type SecurityScore } from '../../lib/api';
import { COLORS } from '../../lib/constants';

export default function OverviewGrid() {
  const { onlineCount, devices } = useDevices();
  const { data: pingData, current: currentPing } = usePingMetrics('8.8.8.8', 30);
  const [dnsStats, setDnsStats] = useState<DnsStats | null>(null);
  const [speedtest, setSpeedtest] = useState<SpeedTestResult | null>(null);
  const [security, setSecurity] = useState<SecurityScore | null>(null);

  useEffect(() => {
    api.getDnsStats().then(setDnsStats).catch(() => {});
    api.getLatestSpeedTest().then(setSpeedtest).catch(() => {});
    api.getSecurityScore().then(setSecurity).catch(() => {});
  }, []);

  const pingSparkline = pingData.map(d => ({ value: d.latency_ms ?? 0 }));

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Appareils en ligne"
        value={onlineCount}
        subtext={`${devices.length} total`}
        accentColor={COLORS.accent}
        icon={<Monitor size={18} />}
      />
      <StatCard
        label="Latence"
        value={currentPing !== null ? currentPing.toFixed(1) : '—'}
        unit="ms"
        subtext="Google DNS (8.8.8.8)"
        accentColor={
          currentPing !== null
            ? currentPing < 20 ? COLORS.accent
            : currentPing < 50 ? COLORS.warning
            : COLORS.danger
            : COLORS.textMuted
        }
        sparklineData={pingSparkline}
      />
      <StatCard
        label="DNS bloqué"
        value={dnsStats ? `${dnsStats.block_percentage.toFixed(1)}` : '—'}
        unit="%"
        subtext={dnsStats ? `${dnsStats.blocked_queries.toLocaleString()} requêtes` : 'Non configuré'}
        accentColor={COLORS.blue}
        icon={<Globe size={18} />}
      />
      <StatCard
        label="Débit descendant"
        value={speedtest ? speedtest.download_mbps.toFixed(0) : '—'}
        unit="Mbps"
        subtext={speedtest ? `Upload: ${speedtest.upload_mbps.toFixed(0)} Mbps` : 'Aucun test'}
        accentColor={COLORS.violet}
        icon={<Gauge size={18} />}
      />
    </div>
  );
}
