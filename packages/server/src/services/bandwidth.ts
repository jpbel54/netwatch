import { getDb } from '../db/schema.js';
import { getConfig } from '../config.js';
import type { Server as SocketServer } from 'socket.io';
import type { Device } from './discovery.js';

function generateDemoBandwidth(device: Device): {
  device_id: number;
  download_mbps: number;
  upload_mbps: number;
} {
  const baseRates: Record<string, { down: number; up: number }> = {
    desktop: { down: 85, up: 25 },
    laptop: { down: 60, up: 15 },
    mobile: { down: 30, up: 8 },
    tv: { down: 25, up: 1 },
    console: { down: 45, up: 10 },
    server: { down: 15, up: 35 },
    iot: { down: 2, up: 0.5 },
    router: { down: 0, up: 0 },
    tablet: { down: 35, up: 8 },
  };

  const base = baseRates[device.device_type] ?? { down: 10, up: 3 };
  const variation = () => (Math.random() - 0.3) * 0.6;

  return {
    device_id: device.id,
    download_mbps: Math.max(0, Math.round((base.down + base.down * variation()) * 100) / 100),
    upload_mbps: Math.max(0, Math.round((base.up + base.up * variation()) * 100) / 100),
  };
}

let bandwidthInterval: ReturnType<typeof setInterval> | null = null;

export function startBandwidthService(io: SocketServer): void {
  const config = getConfig();
  const db = getDb();

  const insertBandwidth = db.prepare(
    'INSERT INTO bandwidth_logs (device_id, timestamp, download_mbps, upload_mbps) VALUES (?, datetime(\'now\'), ?, ?)'
  );

  // Update bandwidth every 30 seconds
  bandwidthInterval = setInterval(() => {
    const devices = db.prepare('SELECT * FROM devices WHERE is_online = 1').all() as Device[];

    const updates: Array<{ device_id: number; download_mbps: number; upload_mbps: number }> = [];

    const insertAll = db.transaction(() => {
      for (const device of devices) {
        if (device.device_type === 'router') continue;

        const data = config.demo
          ? generateDemoBandwidth(device)
          : { device_id: device.id, download_mbps: 0, upload_mbps: 0 }; // Real implementation would use SNMP/nftables

        insertBandwidth.run(data.device_id, data.download_mbps, data.upload_mbps);
        updates.push(data);
      }
    });

    insertAll();

    io.emit('device:bandwidth', updates);

    // Cleanup old logs (keep 30 days)
    db.prepare("DELETE FROM bandwidth_logs WHERE timestamp < datetime('now', '-30 days')").run();
  }, 30000);

  console.log('[bandwidth] Service started (interval: 30s)');
}

export function stopBandwidthService(): void {
  if (bandwidthInterval) {
    clearInterval(bandwidthInterval);
    bandwidthInterval = null;
  }
}
