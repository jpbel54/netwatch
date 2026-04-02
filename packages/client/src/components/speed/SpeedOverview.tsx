import { useState, useEffect } from 'react';
import { ArrowDown, ArrowUp, Activity, Play } from 'lucide-react';
import { api, type SpeedTestResult } from '../../lib/api';
import { useWebSocket } from '../../hooks/useWebSocket';
import StatCard from '../dashboard/StatCard';
import { COLORS } from '../../lib/constants';

export default function SpeedOverview() {
  const [latest, setLatest] = useState<SpeedTestResult | null>(null);
  const [running, setRunning] = useState(false);
  const { on } = useWebSocket();

  useEffect(() => {
    api.getLatestSpeedTest().then(setLatest).catch(() => {});
  }, []);

  useEffect(() => {
    const unsub1 = on('speedtest:progress', (data) => {
      const d = data as { status: string };
      setRunning(d.status === 'running');
    });
    const unsub2 = on('speedtest:complete', (data) => {
      setLatest(data as SpeedTestResult);
      setRunning(false);
    });
    return () => { unsub1(); unsub2(); };
  }, [on]);

  const handleRun = async () => {
    setRunning(true);
    try {
      const result = await api.runSpeedTest();
      setLatest(result);
    } catch {
      // handled via websocket
    }
    setRunning(false);
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-nw-text">Dernier test</h2>
        <button
          onClick={handleRun}
          disabled={running}
          className="flex items-center gap-2 rounded-lg bg-nw-accent/15 px-4 py-2 text-xs font-medium text-nw-accent transition-colors hover:bg-nw-accent/25 disabled:opacity-50"
        >
          <Play size={14} />
          {running ? 'Test en cours...' : 'Lancer un test'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Download"
          value={latest ? latest.download_mbps.toFixed(1) : '—'}
          unit="Mbps"
          accentColor={COLORS.accent}
          icon={<ArrowDown size={18} />}
        />
        <StatCard
          label="Upload"
          value={latest ? latest.upload_mbps.toFixed(1) : '—'}
          unit="Mbps"
          accentColor={COLORS.blue}
          icon={<ArrowUp size={18} />}
        />
        <StatCard
          label="Ping"
          value={latest ? latest.ping_ms.toFixed(1) : '—'}
          unit="ms"
          accentColor={COLORS.violet}
          icon={<Activity size={18} />}
        />
        <StatCard
          label="Jitter"
          value={latest ? latest.jitter_ms.toFixed(1) : '—'}
          unit="ms"
          subtext={latest ? `Serveur: ${latest.server}` : ''}
          accentColor={COLORS.warning}
        />
      </div>

      {latest && (
        <p className="mt-3 text-xs text-nw-text-muted">
          Dernier test: {new Date(latest.timestamp).toLocaleString('fr-FR')}
        </p>
      )}
    </div>
  );
}
