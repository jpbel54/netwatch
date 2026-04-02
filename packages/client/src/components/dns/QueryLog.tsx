import { useState, useEffect } from 'react';
import { api, type DnsQuery } from '../../lib/api';
import { useWebSocket } from '../../hooks/useWebSocket';

export default function QueryLog() {
  const [queries, setQueries] = useState<DnsQuery[]>([]);
  const { on } = useWebSocket();

  useEffect(() => {
    api.getQueryLog(50).then(setQueries).catch(() => {});
  }, []);

  useEffect(() => {
    return on('dns:query', (raw) => {
      const query = raw as DnsQuery;
      setQueries(prev => [query, ...prev].slice(0, 100));
    });
  }, [on]);

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-nw-text">Log requêtes DNS</h3>
      <div className="max-h-96 overflow-y-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-nw-border text-[10px] font-semibold uppercase tracking-wider text-nw-text-muted">
              <th className="pb-2 pr-4">Heure</th>
              <th className="pb-2 pr-4">Domaine</th>
              <th className="pb-2 pr-4">Client</th>
              <th className="pb-2">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-nw-border/50">
            {queries.map((q, i) => (
              <tr key={q.id ?? i} className="text-xs">
                <td className="py-1.5 pr-4 font-mono text-nw-text-muted">
                  {new Date(q.timestamp).toLocaleTimeString('fr-FR')}
                </td>
                <td className={`py-1.5 pr-4 font-mono ${q.blocked ? 'text-nw-danger' : 'text-nw-text-secondary'}`}>
                  {q.blocked ? '⊘ ' : ''}{q.domain}
                </td>
                <td className="py-1.5 pr-4 font-mono text-nw-text-muted">{q.client_ip}</td>
                <td className="py-1.5">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                    q.blocked
                      ? 'bg-nw-danger/15 text-nw-danger'
                      : 'bg-nw-accent/15 text-nw-accent'
                  }`}>
                    {q.blocked ? 'Bloqué' : 'OK'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
