import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { api } from '../lib/api';

export default function Settings() {
  const [config, setConfig] = useState<Record<string, unknown> | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getConfig().then(setConfig).catch(() => {});
  }, []);

  const updateField = (section: string, field: string, value: unknown) => {
    setConfig(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        [section]: {
          ...(prev[section] as Record<string, unknown>),
          [field]: value,
        },
      };
    });
  };

  const handleSave = async () => {
    if (!config) return;
    setSaving(true);
    try {
      await api.updateConfig(config);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch { /* ignore */ }
    setSaving(false);
  };

  if (!config) {
    return <div className="animate-pulse card h-96" />;
  }

  const network = config.network as Record<string, unknown>;
  const ping = config.ping as Record<string, unknown>;
  const dns = config.dns as Record<string, unknown>;
  const speedtest = config.speedtest as Record<string, unknown>;
  const alerts = config.alerts as Record<string, unknown>;
  const server = config.server as Record<string, unknown>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="mb-1 text-xl font-bold text-nw-text">Paramètres</h1>
          <p className="text-sm text-nw-text-secondary">Configuration de NetWatch</p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-nw-accent px-4 py-2 text-sm font-medium text-nw-bg transition-colors hover:bg-nw-accent/90 disabled:opacity-50"
        >
          <Save size={16} />
          {saved ? 'Sauvegardé !' : saving ? 'Sauvegarde...' : 'Sauvegarder'}
        </button>
      </div>

      {/* Network */}
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold text-nw-text">Réseau</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Sous-réseau</label>
            <input
              type="text"
              value={String(network.subnet || '')}
              onChange={e => updateField('network', 'subnet', e.target.value)}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 font-mono text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Gateway</label>
            <input
              type="text"
              value={String(network.gateway || '')}
              onChange={e => updateField('network', 'gateway', e.target.value)}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 font-mono text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Intervalle scan (sec)</label>
            <input
              type="number"
              value={Number(network.scan_interval || 300)}
              onChange={e => updateField('network', 'scan_interval', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* DNS */}
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold text-nw-text">DNS</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Fournisseur</label>
            <select
              value={String(dns.provider || 'none')}
              onChange={e => updateField('dns', 'provider', e.target.value)}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            >
              <option value="none">Aucun</option>
              <option value="pihole">Pi-hole</option>
              <option value="adguard">AdGuard Home</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">URL</label>
            <input
              type="text"
              value={String(dns.url || '')}
              onChange={e => updateField('dns', 'url', e.target.value)}
              placeholder="http://192.168.1.1:80"
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 font-mono text-sm text-nw-text placeholder:text-nw-text-muted focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Clé API</label>
            <input
              type="password"
              value={String(dns.api_key || '')}
              onChange={e => updateField('dns', 'api_key', e.target.value)}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Speed test */}
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold text-nw-text">Speed test</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Intervalle (sec)</label>
            <input
              type="number"
              value={Number(speedtest.interval || 14400)}
              onChange={e => updateField('speedtest', 'interval', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Débit attendu Down (Mbps)</label>
            <input
              type="number"
              value={Number(speedtest.expected_down || 500)}
              onChange={e => updateField('speedtest', 'expected_down', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Débit attendu Up (Mbps)</label>
            <input
              type="number"
              value={Number(speedtest.expected_up || 100)}
              onChange={e => updateField('speedtest', 'expected_up', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Alerts */}
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold text-nw-text">Seuils d'alerte</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Bande passante (% du lien)</label>
            <input
              type="number"
              value={Number(alerts.bandwidth_threshold || 80)}
              onChange={e => updateField('alerts', 'bandwidth_threshold', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Latence (ms)</label>
            <input
              type="number"
              value={Number(alerts.latency_threshold || 50)}
              onChange={e => updateField('alerts', 'latency_threshold', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Débit (% du FAI)</label>
            <input
              type="number"
              value={Number(alerts.speed_threshold || 70)}
              onChange={e => updateField('alerts', 'speed_threshold', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Server info */}
      <section className="card p-5">
        <h2 className="mb-4 text-sm font-semibold text-nw-text">Serveur</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Port</label>
            <input
              type="number"
              value={Number(server.port || 3000)}
              onChange={e => updateField('server', 'port', parseInt(e.target.value))}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-nw-text-muted">Host</label>
            <input
              type="text"
              value={String(server.host || '0.0.0.0')}
              onChange={e => updateField('server', 'host', e.target.value)}
              className="w-full rounded-lg border border-nw-border bg-nw-bg px-3 py-2 font-mono text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
