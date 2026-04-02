import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { getDb } from '../db/schema.js';
import { getConfig } from '../config.js';
import { createAlert } from './alerts.js';
import type { Server as SocketServer } from 'socket.io';

const execAsync = promisify(exec);

export interface SpeedTestResult {
  id?: number;
  timestamp: string;
  download_mbps: number;
  upload_mbps: number;
  ping_ms: number;
  jitter_ms: number;
  server: string;
}

async function runSpeedTest(): Promise<SpeedTestResult | null> {
  try {
    const { stdout } = await execAsync('speedtest-cli --json', { timeout: 120000 });
    const data = JSON.parse(stdout) as {
      download: number;
      upload: number;
      ping: number;
      server: { sponsor: string; name: string };
    };
    return {
      timestamp: new Date().toISOString(),
      download_mbps: Math.round((data.download / 1_000_000) * 100) / 100,
      upload_mbps: Math.round((data.upload / 1_000_000) * 100) / 100,
      ping_ms: Math.round(data.ping * 100) / 100,
      jitter_ms: 0,
      server: `${data.server.sponsor} (${data.server.name})`,
    };
  } catch (err) {
    console.error('[speedtest] Failed:', err);
    return null;
  }
}

function generateDemoSpeedTest(): SpeedTestResult {
  const config = getConfig();
  const downBase = config.speedtest.expected_down;
  const upBase = config.speedtest.expected_up;
  const variation = () => (Math.random() - 0.5) * 0.15;

  return {
    timestamp: new Date().toISOString(),
    download_mbps: Math.round((downBase + downBase * variation()) * 100) / 100,
    upload_mbps: Math.round((upBase + upBase * variation()) * 100) / 100,
    ping_ms: Math.round((8 + Math.random() * 10) * 100) / 100,
    jitter_ms: Math.round(Math.random() * 5 * 100) / 100,
    server: 'Demo Server (Local)',
  };
}

let speedtestInterval: ReturnType<typeof setInterval> | null = null;

export function startSpeedtestService(io: SocketServer): void {
  const config = getConfig();
  const db = getDb();

  const insert = db.prepare(`
    INSERT INTO speedtest_results (timestamp, download_mbps, upload_mbps, ping_ms, jitter_ms, server)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const runAndStore = async () => {
    io.emit('speedtest:progress', { status: 'running' });

    const result = config.demo ? generateDemoSpeedTest() : await runSpeedTest();
    if (!result) {
      io.emit('speedtest:progress', { status: 'error' });
      return;
    }

    insert.run(result.timestamp, result.download_mbps, result.upload_mbps, result.ping_ms, result.jitter_ms, result.server);
    io.emit('speedtest:complete', result);

    // Check thresholds
    const downPct = (result.download_mbps / config.speedtest.expected_down) * 100;
    if (downPct < config.alerts.speed_threshold) {
      createAlert(
        'warning',
        `Débit descendant faible: ${result.download_mbps} Mbps (${Math.round(downPct)}% du débit annoncé)`,
        null,
      );
    }

    console.log(`[speedtest] Download: ${result.download_mbps} Mbps, Upload: ${result.upload_mbps} Mbps`);
  };

  // Run first test after 10 seconds (let other services start first)
  setTimeout(() => {
    runAndStore().catch(err => console.error('[speedtest] Error:', err));
  }, 10000);

  // Schedule periodic tests
  speedtestInterval = setInterval(() => {
    runAndStore().catch(err => console.error('[speedtest] Error:', err));
  }, config.speedtest.interval * 1000);

  console.log(`[speedtest] Service started (interval: ${config.speedtest.interval}s)`);
}

export function stopSpeedtestService(): void {
  if (speedtestInterval) {
    clearInterval(speedtestInterval);
    speedtestInterval = null;
  }
}

export async function triggerSpeedTest(io: SocketServer): Promise<SpeedTestResult | null> {
  const config = getConfig();
  const db = getDb();

  io.emit('speedtest:progress', { status: 'running' });

  const result = config.demo ? generateDemoSpeedTest() : await runSpeedTest();
  if (!result) {
    io.emit('speedtest:progress', { status: 'error' });
    return null;
  }

  const insert = db.prepare(`
    INSERT INTO speedtest_results (timestamp, download_mbps, upload_mbps, ping_ms, jitter_ms, server)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  insert.run(result.timestamp, result.download_mbps, result.upload_mbps, result.ping_ms, result.jitter_ms, result.server);

  io.emit('speedtest:complete', result);
  return result;
}

export function getLatestSpeedTest(): SpeedTestResult | undefined {
  const db = getDb();
  return db.prepare('SELECT * FROM speedtest_results ORDER BY timestamp DESC LIMIT 1').get() as SpeedTestResult | undefined;
}

export function getSpeedTestHistory(days: number = 30): SpeedTestResult[] {
  const db = getDb();
  return db.prepare(
    `SELECT * FROM speedtest_results WHERE timestamp > datetime('now', '-${days} days') ORDER BY timestamp ASC`
  ).all() as SpeedTestResult[];
}
