import { useState, useEffect } from 'react';
import { api, type PortScan } from '../../lib/api';

const DANGEROUS_PORTS = [21, 23, 25, 135, 137, 138, 139, 445, 1433, 3306, 3389, 5900, 8080, 8443];

export default function PortScanResults() {
  const [ports, setPorts] = useState<PortScan[]>([]);

  useEffect(() => {
    api.getOpenPorts().then(setPorts).catch(() => {});
  }, []);

  if (ports.length === 0) {
    return (
      <div className="card p-5">
        <h3 className="mb-4 text-sm font-semibold text-nw-text">Ports ouverts</h3>
        <p className="text-sm text-nw-text-muted">Aucun port ouvert détecté. Lancez un scan de sécurité.</p>
      </div>
    );
  }

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-nw-text">Ports ouverts sur le réseau</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-nw-border text-[10px] font-semibold uppercase tracking-wider text-nw-text-muted">
              <th className="pb-2 pr-4">Appareil</th>
              <th className="pb-2 pr-4">IP</th>
              <th className="pb-2 pr-4">Port</th>
              <th className="pb-2 pr-4">Service</th>
              <th className="pb-2">Risque</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-nw-border/50">
            {ports.map((p, i) => {
              const isDangerous = DANGEROUS_PORTS.includes(p.port);
              return (
                <tr key={i} className="text-xs">
                  <td className="py-2 pr-4 text-nw-text">
                    {p.device_name || '—'}
                  </td>
                  <td className="py-2 pr-4 font-mono text-nw-text-muted">{p.ip}</td>
                  <td className="py-2 pr-4 font-mono text-nw-text-secondary">
                    {p.port}/{p.protocol}
                  </td>
                  <td className="py-2 pr-4 text-nw-text-secondary">{p.service || '—'}</td>
                  <td className="py-2">
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      isDangerous
                        ? 'bg-nw-danger/15 text-nw-danger'
                        : 'bg-nw-accent/15 text-nw-accent'
                    }`}>
                      {isDangerous ? 'Élevé' : 'Faible'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
