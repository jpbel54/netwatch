import { useState, useEffect } from 'react';
import { api, type TopDomain } from '../../lib/api';
import { COLORS } from '../../lib/constants';

export default function TopDomains() {
  const [domains, setDomains] = useState<TopDomain[]>([]);

  useEffect(() => {
    api.getTopDomains(15).then(setDomains).catch(() => {});
  }, []);

  if (domains.length === 0) return null;

  const maxCount = Math.max(...domains.map(d => d.count));

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-nw-text">Top domaines</h3>
      <div className="space-y-2">
        {domains.map((d, i) => {
          const isBlocked = !!d.blocked;
          const width = (d.count / maxCount) * 100;

          return (
            <div key={i} className="group flex items-center gap-3">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className={`font-mono text-xs ${isBlocked ? 'text-nw-danger' : 'text-nw-text-secondary'}`}>
                    {isBlocked && <span className="mr-1">⊘</span>}
                    {d.domain}
                  </span>
                  <span className="font-mono text-xs text-nw-text-muted">{d.count}</span>
                </div>
                <div className="h-1 rounded-full bg-nw-bg overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${width}%`,
                      backgroundColor: isBlocked ? COLORS.danger : COLORS.blue,
                      opacity: isBlocked ? 0.7 : 0.5,
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
