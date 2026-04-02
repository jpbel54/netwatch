import { getDb } from '../db/schema.js';

export type AlertType = 'danger' | 'warning' | 'info';

export interface Alert {
  id: number;
  timestamp: string;
  type: AlertType;
  message: string;
  device_id: number | null;
  is_read: number;
  is_archived: number;
}

let _io: import('socket.io').Server | null = null;

export function setAlertIo(io: import('socket.io').Server): void {
  _io = io;
}

export function createAlert(
  type: AlertType,
  message: string,
  deviceId: number | null,
): Alert {
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO alerts (type, message, device_id) VALUES (?, ?, ?)'
  ).run(type, message, deviceId);

  const alert = db.prepare('SELECT * FROM alerts WHERE id = ?').get(result.lastInsertRowid) as Alert;

  if (_io) {
    _io.emit('alert:new', alert);
  }

  return alert;
}

export function getAlerts(options: {
  type?: AlertType;
  limit?: number;
  offset?: number;
  unreadOnly?: boolean;
} = {}): Alert[] {
  const db = getDb();
  const conditions: string[] = ['is_archived = 0'];
  const params: unknown[] = [];

  if (options.type) {
    conditions.push('type = ?');
    params.push(options.type);
  }
  if (options.unreadOnly) {
    conditions.push('is_read = 0');
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const limit = options.limit ?? 50;
  const offset = options.offset ?? 0;

  return db.prepare(
    `SELECT * FROM alerts ${where} ORDER BY timestamp DESC LIMIT ? OFFSET ?`
  ).all(...params, limit, offset) as Alert[];
}

export function markAlertRead(id: number): void {
  const db = getDb();
  db.prepare('UPDATE alerts SET is_read = 1 WHERE id = ?').run(id);
}

export function archiveAlert(id: number): void {
  const db = getDb();
  db.prepare('UPDATE alerts SET is_archived = 1 WHERE id = ?').run(id);
}

export function getAlertRules() {
  const db = getDb();
  return db.prepare('SELECT * FROM alert_rules ORDER BY id').all();
}

export function createAlertRule(rule: {
  name: string;
  condition_type: string;
  threshold: number;
  action: string;
}) {
  const db = getDb();
  const result = db.prepare(
    'INSERT INTO alert_rules (name, condition_type, threshold, action) VALUES (?, ?, ?, ?)'
  ).run(rule.name, rule.condition_type, rule.threshold, rule.action);
  return db.prepare('SELECT * FROM alert_rules WHERE id = ?').get(result.lastInsertRowid);
}

export function updateAlertRule(id: number, rule: {
  name?: string;
  condition_type?: string;
  threshold?: number;
  action?: string;
  enabled?: boolean;
}) {
  const db = getDb();
  const fields: string[] = [];
  const params: unknown[] = [];

  if (rule.name !== undefined) { fields.push('name = ?'); params.push(rule.name); }
  if (rule.condition_type !== undefined) { fields.push('condition_type = ?'); params.push(rule.condition_type); }
  if (rule.threshold !== undefined) { fields.push('threshold = ?'); params.push(rule.threshold); }
  if (rule.action !== undefined) { fields.push('action = ?'); params.push(rule.action); }
  if (rule.enabled !== undefined) { fields.push('enabled = ?'); params.push(rule.enabled ? 1 : 0); }

  if (fields.length === 0) return;

  params.push(id);
  db.prepare(`UPDATE alert_rules SET ${fields.join(', ')} WHERE id = ?`).run(...params);
  return db.prepare('SELECT * FROM alert_rules WHERE id = ?').get(id);
}
