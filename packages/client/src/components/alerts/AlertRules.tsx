import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { api, type AlertRule } from '../../lib/api';

export default function AlertRules() {
  const [rules, setRules] = useState<AlertRule[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', condition_type: 'latency_high', threshold: 50, action: 'notify' });

  useEffect(() => {
    api.getAlertRules().then(setRules).catch(() => {});
  }, []);

  const handleCreate = async () => {
    try {
      await api.createAlertRule(form as Omit<AlertRule, 'id'>);
      const updated = await api.getAlertRules();
      setRules(updated);
      setShowForm(false);
      setForm({ name: '', condition_type: 'latency_high', threshold: 50, action: 'notify' });
    } catch { /* ignore */ }
  };

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-nw-text">Règles d'alertes</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-1 rounded-lg bg-nw-accent/15 px-3 py-1.5 text-xs font-medium text-nw-accent transition-colors hover:bg-nw-accent/25"
        >
          <Plus size={14} />
          Nouvelle règle
        </button>
      </div>

      {showForm && (
        <div className="mb-4 space-y-3 rounded-lg border border-nw-border bg-nw-bg p-4">
          <input
            type="text"
            placeholder="Nom de la règle"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-lg border border-nw-border bg-nw-surface px-3 py-2 text-sm text-nw-text placeholder:text-nw-text-muted focus:border-nw-accent/30 focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={form.condition_type}
              onChange={e => setForm({ ...form, condition_type: e.target.value })}
              className="rounded-lg border border-nw-border bg-nw-surface px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            >
              <option value="latency_high">Latence élevée</option>
              <option value="bandwidth_high">Bande passante élevée</option>
              <option value="device_new">Nouvel appareil</option>
              <option value="device_offline">Appareil hors ligne</option>
              <option value="speed_low">Débit faible</option>
            </select>
            <input
              type="number"
              placeholder="Seuil"
              value={form.threshold}
              onChange={e => setForm({ ...form, threshold: parseFloat(e.target.value) })}
              className="rounded-lg border border-nw-border bg-nw-surface px-3 py-2 text-sm text-nw-text focus:border-nw-accent/30 focus:outline-none"
            />
          </div>
          <button
            onClick={handleCreate}
            className="rounded-lg bg-nw-accent px-4 py-2 text-sm font-medium text-nw-bg transition-colors hover:bg-nw-accent/90"
          >
            Créer
          </button>
        </div>
      )}

      {rules.length === 0 ? (
        <p className="text-sm text-nw-text-muted">Aucune règle configurée.</p>
      ) : (
        <div className="space-y-2">
          {rules.map(rule => (
            <div key={rule.id} className="flex items-center justify-between rounded-lg bg-nw-bg p-3">
              <div>
                <p className="text-sm font-medium text-nw-text">{rule.name}</p>
                <p className="text-xs text-nw-text-muted">
                  {rule.condition_type} &gt; {rule.threshold}
                </p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                rule.enabled ? 'bg-nw-accent/15 text-nw-accent' : 'bg-white/5 text-nw-text-muted'
              }`}>
                {rule.enabled ? 'Actif' : 'Inactif'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
