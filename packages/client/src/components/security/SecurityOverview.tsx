import { useState, useEffect } from 'react';
import { Shield, AlertTriangle } from 'lucide-react';
import { api, type SecurityScore } from '../../lib/api';
import { COLORS } from '../../lib/constants';

export default function SecurityOverview() {
  const [score, setScore] = useState<SecurityScore | null>(null);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    api.getSecurityScore().then(setScore).catch(() => {});
  }, []);

  const handleScan = async () => {
    setScanning(true);
    try {
      await api.runSecurityScan();
      const updated = await api.getSecurityScore();
      setScore(updated);
    } catch { /* ignore */ }
    setScanning(false);
  };

  const scoreColor = score
    ? score.score >= 80 ? COLORS.accent
    : score.score >= 50 ? COLORS.warning
    : COLORS.danger
    : COLORS.textMuted;

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-nw-text">Score de sécurité</h2>
        <button
          onClick={handleScan}
          disabled={scanning}
          className="flex items-center gap-2 rounded-lg bg-nw-accent/15 px-4 py-2 text-xs font-medium text-nw-accent transition-colors hover:bg-nw-accent/25 disabled:opacity-50"
        >
          <Shield size={14} />
          {scanning ? 'Scan en cours...' : 'Lancer un scan'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Score card */}
        <div className="card flex flex-col items-center justify-center p-8">
          <div
            className="mb-3 text-6xl font-extrabold tracking-tighter"
            style={{ color: scoreColor }}
          >
            {score ? score.score : '—'}
          </div>
          <p className="text-sm font-medium text-nw-text-secondary">/ 100</p>
          <p className="mt-2 text-xs text-nw-text-muted">
            {score
              ? score.score >= 80 ? 'Bon niveau de sécurité'
              : score.score >= 50 ? 'Améliorations recommandées'
              : 'Attention requise'
              : 'Non évalué'}
          </p>
        </div>

        {/* Summary */}
        <div className="card p-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-nw-text-muted">Résumé</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-nw-text-secondary">Ports ouverts</span>
              <span className="font-mono text-sm text-nw-text">{score?.summary.total_open_ports ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-nw-text-secondary">Ports dangereux</span>
              <span className="font-mono text-sm text-nw-danger">{score?.summary.dangerous_ports ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-nw-text-secondary">Appareils scannés</span>
              <span className="font-mono text-sm text-nw-text">{score?.summary.devices_scanned ?? '—'}</span>
            </div>
          </div>
        </div>

        {/* Issues */}
        <div className="card p-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-nw-text-muted">Problèmes détectés</h3>
          {score && score.issues.length > 0 ? (
            <div className="space-y-2">
              {score.issues.map((issue, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle size={14} className="mt-0.5 flex-shrink-0 text-nw-warning" />
                  <p className="text-xs text-nw-text-secondary">{issue}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-nw-text-muted">Aucun problème détecté</p>
          )}
        </div>
      </div>
    </div>
  );
}
