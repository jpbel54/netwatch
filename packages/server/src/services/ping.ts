import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { getDb } from '../db/schema.js';
import { getConfig } from '../config.js';
import type { Server as SocketServer } from 'socket.io';

const execAsync = promisify(exec);

interface PingResult {
  target: string;
  latency_ms: number | null;
  packet_loss: number;
  timestamp: string;
}

async function pingHost(target: string): Promise<PingResult> {
  const timestamp = new Date().toISOString();
  try {
    const isWindows = process.platform === 'win32';
    const cmd = isWindows
      ? `ping -n 1 -w 2000 ${target}`
      : `ping -c 1 -W 2 ${target}`;

    const { stdout } = await execAsync(cmd, { timeout: 5000 });

    let latency: number | null = null;
    // Parse latency from output
    const timeMatch = stdout.match(/time[=<](\d+\.?\d*)\s*ms/i);
    if (timeMatch) {
      latency = parseFloat(timeMatch[1]);
    }

    // Parse packet loss
    let loss = 0;
    const lossMatch = stdout.match(/(\d+)%\s*(packet\s+)?loss/i);
    if (lossMatch) {
      loss = parseInt(lossMatch[1], 10);
    }

    return { target, latency_ms: latency, packet_loss: loss, timestamp };
  } catch {
    return { target, latency_ms: null, packet_loss: 100, timestamp };
  }
}

function generateDemoPing(target: string): PingResult {
  const baseLatency: Record<string, number> = {
    '192.168.1.1': 1,
    '8.8.8.8': 12,
    '1.1.1.1': 8,
  };
  const base = baseLatency[target] ?? 15;
  const jitter = (Math.random() - 0.5) * 6;
  // Occasionally spike
  const spike = Math.random() > 0.95 ? Math.random() * 80 : 0;
  const latency = Math.max(0.5, base + jitter + spike);

  return {
    target,
    latency_ms: Math.round(latency * 100) / 100,
    packet_loss: Math.random() > 0.98 ? 100 : 0,
    timestamp: new Date().toISOString(),
  };
}

let pingIntervals: ReturnType<typeof setInterval>[] = [];

export function startPingService(io: SocketServer): void {
  const config = getConfig();
  const db = getDb();

  const insertPing = db.prepare(
    'INSERT INTO ping_logs (target, timestamp, latency_ms, packet_loss) VALUES (?, ?, ?, ?)'
  );

  for (const target of config.ping.targets) {
    const interval = setInterval(async () => {
      const result = config.demo
        ? generateDemoPing(target)
        : await pingHost(target);

      insertPing.run(result.target, result.timestamp, result.latency_ms, result.packet_loss);

      io.emit('ping:update', result);

      // Cleanup old logs (keep 7 days)
      db.prepare(
        "DELETE FROM ping_logs WHERE target = ? AND timestamp < datetime('now', '-7 days')"
      ).run(target);
    }, config.ping.interval * 1000);

    pingIntervals.push(interval);
  }

  console.log(`[ping] Service started (${config.ping.targets.length} targets, interval: ${config.ping.interval}s)`);
}

export function stopPingService(): void {
  for (const interval of pingIntervals) {
    clearInterval(interval);
  }
  pingIntervals = [];
}
