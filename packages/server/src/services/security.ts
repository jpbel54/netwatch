import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { getDb } from '../db/schema.js';
import { getConfig } from '../config.js';
import { createAlert } from './alerts.js';
import type { Server as SocketServer } from 'socket.io';
import type { Device } from './discovery.js';

const execAsync = promisify(exec);

const DANGEROUS_PORTS = [21, 23, 25, 135, 137, 138, 139, 445, 1433, 3306, 3389, 5900, 8080, 8443];

interface PortResult {
  port: number;
  protocol: string;
  service: string;
  state: string;
}

async function scanPorts(ip: string): Promise<PortResult[]> {
  try {
    const { stdout } = await execAsync(
      `nmap -sT --top-ports 100 -oG - ${ip}`,
      { timeout: 120000 },
    );
    const ports: PortResult[] = [];
    const portMatch = stdout.match(/Ports:\s+(.+)/);
    if (portMatch) {
      const entries = portMatch[1].split(',');
      for (const entry of entries) {
        const parts = entry.trim().split('/');
        if (parts.length >= 5 && parts[1] === 'open') {
          ports.push({
            port: parseInt(parts[0], 10),
            protocol: parts[2] || 'tcp',
            service: parts[4] || '',
            state: parts[1],
          });
        }
      }
    }
    return ports;
  } catch {
    return [];
  }
}

function generateDemoPorts(device: Device): PortResult[] {
  const portsByType: Record<string, PortResult[]> = {
    router: [
      { port: 80, protocol: 'tcp', service: 'http', state: 'open' },
      { port: 443, protocol: 'tcp', service: 'https', state: 'open' },
      { port: 53, protocol: 'tcp', service: 'dns', state: 'open' },
    ],
    server: [
      { port: 22, protocol: 'tcp', service: 'ssh', state: 'open' },
      { port: 443, protocol: 'tcp', service: 'https', state: 'open' },
      { port: 5000, protocol: 'tcp', service: 'http', state: 'open' },
    ],
    desktop: [
      { port: 3389, protocol: 'tcp', service: 'ms-wbt-server', state: 'open' },
    ],
    iot: [
      { port: 80, protocol: 'tcp', service: 'http', state: 'open' },
      { port: 23, protocol: 'tcp', service: 'telnet', state: 'open' },
    ],
  };

  return portsByType[device.device_type] ?? [];
}

export function calculateSecurityScore(): {
  score: number;
  issues: string[];
  summary: { total_open_ports: number; dangerous_ports: number; devices_scanned: number };
} {
  const db = getDb();

  const latestScans = db.prepare(`
    SELECT ps.*, d.device_name, d.ip
    FROM port_scans ps
    JOIN devices d ON ps.device_id = d.id
    WHERE ps.timestamp = (
      SELECT MAX(timestamp) FROM port_scans WHERE device_id = ps.device_id
    )
  `).all() as Array<PortResult & { device_name: string; ip: string }>;

  const totalPorts = latestScans.length;
  const dangerousPorts = latestScans.filter(s => DANGEROUS_PORTS.includes(s.port));
  const devicesScanned = new Set(latestScans.map((s: Record<string, unknown>) => (s as Record<string, unknown>)['device_id'])).size;

  const issues: string[] = [];
  let score = 100;

  // Deduct for dangerous ports
  for (const dp of dangerousPorts) {
    score -= 10;
    issues.push(`Port ${dp.port} (${dp.service}) ouvert sur ${dp.device_name || dp.ip}`);
  }

  // Deduct for too many open ports
  if (totalPorts > 20) {
    score -= 5;
    issues.push(`${totalPorts} ports ouverts au total sur le réseau`);
  }

  return {
    score: Math.max(0, score),
    issues,
    summary: {
      total_open_ports: totalPorts,
      dangerous_ports: dangerousPorts.length,
      devices_scanned: devicesScanned,
    },
  };
}

export async function runSecurityScan(io: SocketServer): Promise<void> {
  const config = getConfig();
  const db = getDb();

  const devices = db.prepare('SELECT * FROM devices WHERE is_online = 1').all() as Device[];
  const timestamp = new Date().toISOString();

  const insert = db.prepare(
    'INSERT INTO port_scans (device_id, timestamp, port, protocol, service, state) VALUES (?, ?, ?, ?, ?, ?)'
  );

  const insertAll = db.transaction(() => {
    for (const device of devices) {
      const ports = config.demo
        ? generateDemoPorts(device)
        : []; // Real scan happens async below

      for (const p of ports) {
        insert.run(device.id, timestamp, p.port, p.protocol, p.service, p.state);

        if (DANGEROUS_PORTS.includes(p.port)) {
          createAlert(
            'danger',
            `Port dangereux ${p.port} (${p.service}) ouvert sur ${device.device_name || device.ip}`,
            device.id,
          );
        }
      }
    }
  });

  if (config.demo) {
    insertAll();
  } else {
    // For real scanning, do it sequentially to avoid overwhelming the network
    for (const device of devices) {
      const ports = await scanPorts(device.ip);
      for (const p of ports) {
        insert.run(device.id, timestamp, p.port, p.protocol, p.service, p.state);
        if (DANGEROUS_PORTS.includes(p.port)) {
          createAlert(
            'danger',
            `Port dangereux ${p.port} (${p.service}) ouvert sur ${device.device_name || device.ip}`,
            device.id,
          );
        }
      }
    }
  }

  const score = calculateSecurityScore();
  io.emit('security:update', score);

  console.log(`[security] Scan complete. Score: ${score.score}/100`);
}

let securityInterval: ReturnType<typeof setInterval> | null = null;

export function startSecurityService(io: SocketServer): void {
  // Run initial scan after 30 seconds
  setTimeout(() => {
    runSecurityScan(io).catch(err => console.error('[security] Error:', err));
  }, 30000);

  // Schedule periodic scans (every hour)
  securityInterval = setInterval(() => {
    runSecurityScan(io).catch(err => console.error('[security] Error:', err));
  }, 3600000);

  console.log('[security] Service started (interval: 1h)');
}

export function stopSecurityService(): void {
  if (securityInterval) {
    clearInterval(securityInterval);
    securityInterval = null;
  }
}

export function getOpenPorts() {
  const db = getDb();
  return db.prepare(`
    SELECT ps.*, d.device_name, d.ip, d.mac
    FROM port_scans ps
    JOIN devices d ON ps.device_id = d.id
    WHERE ps.timestamp = (
      SELECT MAX(timestamp) FROM port_scans WHERE device_id = ps.device_id
    )
    ORDER BY ps.port
  `).all();
}
