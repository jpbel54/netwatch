import { Router } from 'express';
import { getDnsStats, getTopDomains, getQueryLog } from '../services/dns.js';
import { getConfig } from '../config.js';

const router = Router();

router.get('/stats', (_req, res) => {
  const stats = getDnsStats();
  res.json(stats);
});

router.get('/top-domains', (req, res) => {
  const limit = parseInt(req.query.limit as string) || 20;
  res.json(getTopDomains(limit));
});

router.get('/query-log', (req, res) => {
  const limit = parseInt(req.query.limit as string) || 100;
  res.json(getQueryLog(limit));
});

router.post('/whitelist', async (req, res) => {
  const config = getConfig();
  const { domain } = req.body as { domain: string };

  if (config.dns.provider === 'none') {
    return res.status(400).json({ error: 'No DNS provider configured' });
  }

  try {
    if (config.dns.provider === 'pihole') {
      await fetch(`${config.dns.url}/admin/api.php?list=white&add=${domain}&auth=${config.dns.api_key}`);
    } else if (config.dns.provider === 'adguard') {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (config.dns.api_key) headers['Authorization'] = `Basic ${config.dns.api_key}`;
      await fetch(`${config.dns.url}/control/filtering/unblock_url`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ url: domain }),
      });
    }
    res.json({ success: true, domain });
  } catch (err) {
    res.status(500).json({ error: 'Failed to whitelist domain' });
  }
});

router.post('/blacklist', async (req, res) => {
  const config = getConfig();
  const { domain } = req.body as { domain: string };

  if (config.dns.provider === 'none') {
    return res.status(400).json({ error: 'No DNS provider configured' });
  }

  try {
    if (config.dns.provider === 'pihole') {
      await fetch(`${config.dns.url}/admin/api.php?list=black&add=${domain}&auth=${config.dns.api_key}`);
    } else if (config.dns.provider === 'adguard') {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (config.dns.api_key) headers['Authorization'] = `Basic ${config.dns.api_key}`;
      await fetch(`${config.dns.url}/control/filtering/block_url`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ url: domain }),
      });
    }
    res.json({ success: true, domain });
  } catch (err) {
    res.status(500).json({ error: 'Failed to blacklist domain' });
  }
});

export default router;
