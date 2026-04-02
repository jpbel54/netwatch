import { useState } from 'react';
import { api } from '../../lib/api';

export default function BlockList() {
  const [domain, setDomain] = useState('');
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleAction = async (action: 'whitelist' | 'blacklist') => {
    if (!domain.trim()) return;
    try {
      if (action === 'whitelist') {
        await api.whitelist(domain.trim());
      } else {
        await api.blacklist(domain.trim());
      }
      setStatus('success');
      setDomain('');
      setTimeout(() => setStatus('idle'), 3000);
    } catch {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-semibold text-nw-text">Gestion des listes</h3>
      <div className="flex gap-2">
        <input
          type="text"
          value={domain}
          onChange={e => setDomain(e.target.value)}
          placeholder="domaine.com"
          className="flex-1 rounded-lg border border-nw-border bg-nw-bg px-3 py-2 font-mono text-sm text-nw-text placeholder:text-nw-text-muted focus:border-nw-accent/30 focus:outline-none"
        />
        <button
          onClick={() => handleAction('whitelist')}
          className="rounded-lg bg-nw-accent/15 px-4 py-2 text-xs font-medium text-nw-accent transition-colors hover:bg-nw-accent/25"
        >
          Whitelist
        </button>
        <button
          onClick={() => handleAction('blacklist')}
          className="rounded-lg bg-nw-danger/15 px-4 py-2 text-xs font-medium text-nw-danger transition-colors hover:bg-nw-danger/25"
        >
          Blacklist
        </button>
      </div>
      {status === 'success' && (
        <p className="mt-2 text-xs text-nw-accent">Domaine ajouté avec succès</p>
      )}
      {status === 'error' && (
        <p className="mt-2 text-xs text-nw-danger">Erreur — vérifiez la configuration DNS</p>
      )}
    </div>
  );
}
