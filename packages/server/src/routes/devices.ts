import { Router } from 'express';
import { getDb } from '../db/schema.js';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const devices = db.prepare('SELECT * FROM devices ORDER BY is_online DESC, last_seen DESC').all();
  res.json(devices);
});

router.get('/:id', (req, res) => {
  const db = getDb();
  const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
  if (!device) return res.status(404).json({ error: 'Device not found' });
  res.json(device);
});

router.put('/:id', (req, res) => {
  const db = getDb();
  const { device_name, device_type, is_known } = req.body as {
    device_name?: string;
    device_type?: string;
    is_known?: boolean;
  };

  const fields: string[] = [];
  const params: unknown[] = [];

  if (device_name !== undefined) { fields.push('device_name = ?'); params.push(device_name); }
  if (device_type !== undefined) { fields.push('device_type = ?'); params.push(device_type); }
  if (is_known !== undefined) { fields.push('is_known = ?'); params.push(is_known ? 1 : 0); }

  if (fields.length === 0) return res.status(400).json({ error: 'No fields to update' });

  params.push(req.params.id);
  db.prepare(`UPDATE devices SET ${fields.join(', ')} WHERE id = ?`).run(...params);

  const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
  res.json(device);
});

router.get('/:id/bandwidth', (req, res) => {
  const db = getDb();
  const hours = parseInt(req.query.hours as string) || 24;
  const logs = db.prepare(
    `SELECT * FROM bandwidth_logs WHERE device_id = ? AND timestamp > datetime('now', '-${hours} hours') ORDER BY timestamp ASC`
  ).all(req.params.id);
  res.json(logs);
});

router.get('/:id/ports', (req, res) => {
  const db = getDb();
  const ports = db.prepare(`
    SELECT * FROM port_scans
    WHERE device_id = ? AND timestamp = (
      SELECT MAX(timestamp) FROM port_scans WHERE device_id = ?
    )
    ORDER BY port
  `).all(req.params.id, req.params.id);
  res.json(ports);
});

export default router;
