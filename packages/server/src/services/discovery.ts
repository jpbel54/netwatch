import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { getDb } from '../db/schema.js';
import { getConfig } from '../config.js';
import { lookupVendor } from '../utils/mac-vendor.js';
import type { Server as SocketServer } from 'socket.io';
import { createAlert } from './alerts.js';

const execAsync = promisify(exec);

export interface Device {
  id: number;
  mac: string;
  ip: string;
  hostname: string;
  vendor: string;
  device_name: string;
  device_type: string;
  os: string;
  first_seen: string;
  last_seen: string;
  is_online: number;
  is_known: number;
}

interface ArpEntry {
  ip: string;
  mac: string;
  hostname: string;
}

async function arpScan(subnet: string): Promise<ArpEntry[]> {
  const entries: ArpEntry[] = [];

  try {
    // Try nmap first (more reliable, gets hostnames)
    const { stdout } = await execAsync(`nmap -sn ${subnet} -oG -`, { timeout: 60000 });
    const lines = stdout.split('\n');
    for (const line of lines) {
      const hostMatch = line.match(/Host:\s+([\d.]+)\s+\(([^)]*)\)/);
      const macMatch = line.match(/MAC Address:\s+([0-9A-F:]+)/i);
      if (hostMatch) {
        const ip = hostMatch[1];
        const hostname = hostMatch[2] || '';
        // nmap -oG puts MAC on separate line, track by IP
        entries.push({ ip, mac: '', hostname });
      }
      if (macMatch && entries.length > 0) {
        entries[entries.length - 1].mac = macMatch[1].toUpperCase();
      }
    }
  } catch {
    // Fallback: parse ARP table
    try {
      const { stdout } = await execAsync('arp -a', { timeout: 10000 });
      const lines = stdout.split('\n');
      for (const line of lines) {
        const match = line.match(/([\d.]+)\s+.*?([\da-fA-F]{2}[:-][\da-fA-F]{2}[:-][\da-fA-F]{2}[:-][\da-fA-F]{2}[:-][\da-fA-F]{2}[:-][\da-fA-F]{2})/);
        if (match) {
          entries.push({
            ip: match[1],
            mac: match[2].replace(/-/g, ':').toUpperCase(),
            hostname: '',
          });
        }
      }
    } catch (e) {
      console.error('[discovery] ARP scan failed:', e);
    }
  }

  return entries;
}

function generateDemoDevices(): ArpEntry[] {
  return [
    { ip: '192.168.1.1', mac: 'AA:BB:CC:DD:EE:01', hostname: 'router.local' },
    { ip: '192.168.1.10', mac: 'AA:BB:CC:DD:EE:10', hostname: 'desktop-pc' },
    { ip: '192.168.1.11', mac: 'AA:BB:CC:DD:EE:11', hostname: 'macbook-pro' },
    { ip: '192.168.1.12', mac: 'AA:BB:CC:DD:EE:12', hostname: 'iphone-14' },
    { ip: '192.168.1.13', mac: 'AA:BB:CC:DD:EE:13', hostname: 'samsung-tv' },
    { ip: '192.168.1.14', mac: 'AA:BB:CC:DD:EE:14', hostname: 'nest-hub' },
    { ip: '192.168.1.15', mac: 'AA:BB:CC:DD:EE:15', hostname: 'ps5' },
    { ip: '192.168.1.20', mac: 'AA:BB:CC:DD:EE:20', hostname: 'nas-synology' },
    { ip: '192.168.1.21', mac: 'AA:BB:CC:DD:EE:21', hostname: 'pi-hole' },
    { ip: '192.168.1.22', mac: 'AA:BB:CC:DD:EE:22', hostname: 'security-cam' },
    { ip: '192.168.1.30', mac: 'AA:BB:CC:DD:EE:30', hostname: 'work-laptop' },
    { ip: '192.168.1.31', mac: 'AA:BB:CC:DD:EE:31', hostname: 'tablet-ipad' },
  ];
}

const demoDeviceTypes: Record<string, { type: string; name: string; vendor: string; os: string }> = {
  'router.local': { type: 'router', name: 'Routeur principal', vendor: 'ASUS', os: 'AsusWRT' },
  'desktop-pc': { type: 'desktop', name: 'PC Bureau', vendor: 'Custom Build', os: 'Windows 11' },
  'macbook-pro': { type: 'laptop', name: 'MacBook Pro', vendor: 'Apple', os: 'macOS Sonoma' },
  'iphone-14': { type: 'mobile', name: 'iPhone 14', vendor: 'Apple', os: 'iOS 17' },
  'samsung-tv': { type: 'tv', name: 'Samsung TV', vendor: 'Samsung', os: 'Tizen' },
  'nest-hub': { type: 'iot', name: 'Nest Hub', vendor: 'Google', os: 'Cast OS' },
  'ps5': { type: 'console', name: 'PlayStation 5', vendor: 'Sony', os: 'PS5 OS' },
  'nas-synology': { type: 'server', name: 'NAS Synology', vendor: 'Synology', os: 'DSM 7' },
  'pi-hole': { type: 'server', name: 'Pi-hole DNS', vendor: 'Raspberry Pi', os: 'Raspbian' },
  'security-cam': { type: 'iot', name: 'Caméra sécurité', vendor: 'Reolink', os: 'Embedded' },
  'work-laptop': { type: 'laptop', name: 'Laptop travail', vendor: 'Lenovo', os: 'Windows 11' },
  'tablet-ipad': { type: 'tablet', name: 'iPad Air', vendor: 'Apple', os: 'iPadOS 17' },
};

export async function runDiscovery(io: SocketServer): Promise<void> {
  const config = getConfig();
  const db = getDb();

  const entries = config.demo ? generateDemoDevices() : await arpScan(config.network.subnet);

  const now = new Date().toISOString();

  // Mark all devices as offline before scan
  db.prepare('UPDATE devices SET is_online = 0').run();

  const upsert = db.prepare(`
    INSERT INTO devices (mac, ip, hostname, vendor, device_name, device_type, os, first_seen, last_seen, is_online)
    VALUES (@mac, @ip, @hostname, @vendor, @device_name, @device_type, @os, @now, @now, 1)
    ON CONFLICT(mac) DO UPDATE SET
      ip = @ip,
      hostname = CASE WHEN @hostname != '' THEN @hostname ELSE devices.hostname END,
      last_seen = @now,
      is_online = 1
  `);

  const checkExisting = db.prepare('SELECT id, is_known FROM devices WHERE mac = ?');

  const insertMany = db.transaction(() => {
    for (const entry of entries) {
      if (!entry.mac) continue;

      const existing = checkExisting.get(entry.mac) as { id: number; is_known: number } | undefined;
      const vendor = lookupVendor(entry.mac);
      const demoInfo = demoDeviceTypes[entry.hostname] ?? {
        type: 'unknown',
        name: '',
        vendor,
        os: '',
      };

      upsert.run({
        mac: entry.mac,
        ip: entry.ip,
        hostname: entry.hostname,
        vendor: config.demo ? demoInfo.vendor : vendor,
        device_name: config.demo ? demoInfo.name : '',
        device_type: config.demo ? demoInfo.type : 'unknown',
        os: config.demo ? demoInfo.os : '',
        now,
      });

      if (!existing) {
        createAlert(
          'warning',
          `Nouvel appareil détecté: ${entry.hostname || entry.ip} (${entry.mac})`,
          null,
        );
      }
    }
  });

  insertMany();

  // Emit updated device list
  const devices = db.prepare('SELECT * FROM devices ORDER BY last_seen DESC').all();
  io.emit('device:status', devices);

  console.log(`[discovery] Found ${entries.length} devices`);
}

let discoveryInterval: ReturnType<typeof setInterval> | null = null;

export function startDiscoveryService(io: SocketServer): void {
  const config = getConfig();

  // Run immediately
  runDiscovery(io).catch(err => console.error('[discovery] Error:', err));

  // Schedule periodic scans
  discoveryInterval = setInterval(() => {
    runDiscovery(io).catch(err => console.error('[discovery] Error:', err));
  }, config.network.scan_interval * 1000);

  console.log(`[discovery] Service started (interval: ${config.network.scan_interval}s)`);
}

export function stopDiscoveryService(): void {
  if (discoveryInterval) {
    clearInterval(discoveryInterval);
    discoveryInterval = null;
  }
}
