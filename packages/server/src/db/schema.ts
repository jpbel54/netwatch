import Database from 'better-sqlite3';
import path from 'node:path';

const DB_PATH = process.env.NETWATCH_DB_PATH || path.resolve(process.cwd(), 'netwatch.db');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(DB_PATH);
    _db.pragma('journal_mode = WAL');
    _db.pragma('foreign_keys = ON');
  }
  return _db;
}

export function closeDb(): void {
  if (_db) {
    _db.close();
    _db = null;
  }
}

export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mac TEXT UNIQUE NOT NULL,
    ip TEXT NOT NULL,
    hostname TEXT DEFAULT '',
    vendor TEXT DEFAULT '',
    device_name TEXT DEFAULT '',
    device_type TEXT DEFAULT 'unknown',
    os TEXT DEFAULT '',
    first_seen TEXT NOT NULL DEFAULT (datetime('now')),
    last_seen TEXT NOT NULL DEFAULT (datetime('now')),
    is_online INTEGER NOT NULL DEFAULT 1,
    is_known INTEGER NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_devices_mac ON devices(mac);
  CREATE INDEX IF NOT EXISTS idx_devices_ip ON devices(ip);
  CREATE INDEX IF NOT EXISTS idx_devices_is_online ON devices(is_online);

  CREATE TABLE IF NOT EXISTS bandwidth_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id INTEGER NOT NULL,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    download_mbps REAL NOT NULL DEFAULT 0,
    upload_mbps REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_bandwidth_device ON bandwidth_logs(device_id, timestamp);

  CREATE TABLE IF NOT EXISTS ping_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target TEXT NOT NULL,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    latency_ms REAL,
    packet_loss REAL NOT NULL DEFAULT 0
  );

  CREATE INDEX IF NOT EXISTS idx_ping_target ON ping_logs(target, timestamp);

  CREATE TABLE IF NOT EXISTS dns_queries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    domain TEXT NOT NULL,
    client_ip TEXT NOT NULL DEFAULT '',
    blocked INTEGER NOT NULL DEFAULT 0,
    query_type TEXT NOT NULL DEFAULT 'A'
  );

  CREATE INDEX IF NOT EXISTS idx_dns_timestamp ON dns_queries(timestamp);
  CREATE INDEX IF NOT EXISTS idx_dns_domain ON dns_queries(domain);

  CREATE TABLE IF NOT EXISTS speedtest_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    download_mbps REAL NOT NULL,
    upload_mbps REAL NOT NULL,
    ping_ms REAL NOT NULL,
    jitter_ms REAL NOT NULL DEFAULT 0,
    server TEXT DEFAULT ''
  );

  CREATE INDEX IF NOT EXISTS idx_speedtest_timestamp ON speedtest_results(timestamp);

  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    type TEXT NOT NULL CHECK(type IN ('danger', 'warning', 'info')),
    message TEXT NOT NULL,
    device_id INTEGER,
    is_read INTEGER NOT NULL DEFAULT 0,
    is_archived INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_alerts_timestamp ON alerts(timestamp);
  CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(type);
  CREATE INDEX IF NOT EXISTS idx_alerts_unread ON alerts(is_read, is_archived);

  CREATE TABLE IF NOT EXISTS port_scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id INTEGER NOT NULL,
    timestamp TEXT NOT NULL DEFAULT (datetime('now')),
    port INTEGER NOT NULL,
    protocol TEXT NOT NULL DEFAULT 'tcp',
    service TEXT DEFAULT '',
    state TEXT NOT NULL DEFAULT 'open',
    FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_port_scans_device ON port_scans(device_id, timestamp);

  CREATE TABLE IF NOT EXISTS alert_rules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    condition_type TEXT NOT NULL,
    threshold REAL NOT NULL,
    action TEXT NOT NULL DEFAULT 'notify',
    enabled INTEGER NOT NULL DEFAULT 1
  );
`;
