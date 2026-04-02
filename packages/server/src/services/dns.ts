import { getDb } from '../db/schema.js';
import { getConfig } from '../config.js';
import type { Server as SocketServer } from 'socket.io';

interface DnsStats {
  total_queries: number;
  blocked_queries: number;
  block_percentage: number;
}

interface DnsQuery {
  timestamp: string;
  domain: string;
  client_ip: string;
  blocked: boolean;
  query_type: string;
}

async function fetchPiholeStats(url: string, apiKey: string): Promise<DnsStats | null> {
  try {
    const res = await fetch(`${url}/admin/api.php?summaryRaw&auth=${apiKey}`);
    const data = await res.json() as Record<string, number>;
    return {
      total_queries: data.dns_queries_today ?? 0,
      blocked_queries: data.ads_blocked_today ?? 0,
      block_percentage: data.ads_percentage_today ?? 0,
    };
  } catch {
    return null;
  }
}

async function fetchAdguardStats(url: string, apiKey: string): Promise<DnsStats | null> {
  try {
    const headers: Record<string, string> = {};
    if (apiKey) headers['Authorization'] = `Basic ${apiKey}`;
    const res = await fetch(`${url}/control/stats`, { headers });
    const data = await res.json() as Record<string, number>;
    const total = data.num_dns_queries ?? 0;
    const blocked = data.num_blocked_filtering ?? 0;
    return {
      total_queries: total,
      blocked_queries: blocked,
      block_percentage: total > 0 ? (blocked / total) * 100 : 0,
    };
  } catch {
    return null;
  }
}

async function fetchPiholeQueryLog(url: string, apiKey: string): Promise<DnsQuery[]> {
  try {
    const res = await fetch(`${url}/admin/api.php?getAllQueries=100&auth=${apiKey}`);
    const data = await res.json() as { data: string[][] };
    return (data.data ?? []).map(row => ({
      timestamp: new Date(parseInt(row[0]) * 1000).toISOString(),
      domain: row[2],
      client_ip: row[3],
      blocked: row[4] !== '1' && row[4] !== '2',
      query_type: row[1],
    }));
  } catch {
    return [];
  }
}

const demoTopDomains = [
  { domain: 'google.com', count: 342, blocked: false },
  { domain: 'youtube.com', count: 287, blocked: false },
  { domain: 'facebook.com', count: 156, blocked: false },
  { domain: 'doubleclick.net', count: 134, blocked: true },
  { domain: 'googleapis.com', count: 128, blocked: false },
  { domain: 'amazon.com', count: 98, blocked: false },
  { domain: 'tracking.analytics.com', count: 87, blocked: true },
  { domain: 'ads.facebook.com', count: 76, blocked: true },
  { domain: 'netflix.com', count: 65, blocked: false },
  { domain: 'telemetry.microsoft.com', count: 52, blocked: true },
  { domain: 'github.com', count: 45, blocked: false },
  { domain: 'ad-delivery.net', count: 41, blocked: true },
];

function generateDemoQuery(): DnsQuery {
  const entry = demoTopDomains[Math.floor(Math.random() * demoTopDomains.length)];
  const clients = ['192.168.1.10', '192.168.1.11', '192.168.1.12', '192.168.1.13', '192.168.1.15'];
  return {
    timestamp: new Date().toISOString(),
    domain: entry.domain,
    client_ip: clients[Math.floor(Math.random() * clients.length)],
    blocked: entry.blocked,
    query_type: 'A',
  };
}

let dnsInterval: ReturnType<typeof setInterval> | null = null;

export function startDnsService(io: SocketServer): void {
  const config = getConfig();
  const db = getDb();

  if (config.dns.provider === 'none' && !config.demo) {
    console.log('[dns] No DNS provider configured, skipping');
    return;
  }

  const insertQuery = db.prepare(
    'INSERT INTO dns_queries (timestamp, domain, client_ip, blocked, query_type) VALUES (?, ?, ?, ?, ?)'
  );

  // Poll DNS stats every 10 seconds
  dnsInterval = setInterval(async () => {
    if (config.demo) {
      // Generate a few demo queries
      const count = Math.floor(Math.random() * 4) + 1;
      for (let i = 0; i < count; i++) {
        const query = generateDemoQuery();
        insertQuery.run(query.timestamp, query.domain, query.client_ip, query.blocked ? 1 : 0, query.query_type);
        io.emit('dns:query', query);
      }
    } else if (config.dns.provider === 'pihole') {
      const stats = await fetchPiholeStats(config.dns.url, config.dns.api_key);
      if (stats) io.emit('dns:stats', stats);
    } else if (config.dns.provider === 'adguard') {
      const stats = await fetchAdguardStats(config.dns.url, config.dns.api_key);
      if (stats) io.emit('dns:stats', stats);
    }
  }, 10000);

  // Cleanup old logs (keep 7 days)
  setInterval(() => {
    db.prepare("DELETE FROM dns_queries WHERE timestamp < datetime('now', '-7 days')").run();
  }, 3600000);

  console.log(`[dns] Service started (provider: ${config.demo ? 'demo' : config.dns.provider})`);
}

export function stopDnsService(): void {
  if (dnsInterval) {
    clearInterval(dnsInterval);
    dnsInterval = null;
  }
}

export function getDnsStats(): DnsStats {
  const config = getConfig();
  const db = getDb();

  if (config.demo) {
    return {
      total_queries: 12847,
      blocked_queries: 3421,
      block_percentage: 26.6,
    };
  }

  const total = (db.prepare('SELECT COUNT(*) as count FROM dns_queries').get() as { count: number }).count;
  const blocked = (db.prepare('SELECT COUNT(*) as count FROM dns_queries WHERE blocked = 1').get() as { count: number }).count;

  return {
    total_queries: total,
    blocked_queries: blocked,
    block_percentage: total > 0 ? Math.round((blocked / total) * 1000) / 10 : 0,
  };
}

export function getTopDomains(limit: number = 20) {
  const config = getConfig();
  if (config.demo) return demoTopDomains;

  const db = getDb();
  return db.prepare(`
    SELECT domain, COUNT(*) as count, MAX(blocked) as blocked
    FROM dns_queries
    GROUP BY domain
    ORDER BY count DESC
    LIMIT ?
  `).all(limit);
}

export function getQueryLog(limit: number = 100) {
  const db = getDb();
  return db.prepare(
    'SELECT * FROM dns_queries ORDER BY timestamp DESC LIMIT ?'
  ).all(limit);
}

export { fetchPiholeStats, fetchAdguardStats, fetchPiholeQueryLog };
