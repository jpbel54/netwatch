import { Router } from 'express';
import { getDb } from '../db/schema.js';

const router = Router();

router.get('/bandwidth', (req, res) => {
  const db = getDb();
  const hours = parseInt(req.query.hours as string) || 24;
  const logs = db.prepare(`
    SELECT bl.timestamp,
           SUM(bl.download_mbps) as total_download,
           SUM(bl.upload_mbps) as total_upload
    FROM bandwidth_logs bl
    WHERE bl.timestamp > datetime('now', '-${hours} hours')
    GROUP BY bl.timestamp
    ORDER BY bl.timestamp ASC
  `).all();
  res.json(logs);
});

router.get('/ping', (req, res) => {
  const db = getDb();
  const limit = parseInt(req.query.limit as string) || 60;
  const target = req.query.target as string;

  if (target) {
    const logs = db.prepare(
      'SELECT * FROM ping_logs WHERE target = ? ORDER BY timestamp DESC LIMIT ?'
    ).all(target, limit);
    res.json(logs.reverse());
  } else {
    // Return latest for each target
    const targets = db.prepare(
      'SELECT DISTINCT target FROM ping_logs'
    ).all() as Array<{ target: string }>;

    const result: Record<string, unknown[]> = {};
    for (const { target: t } of targets) {
      result[t] = db.prepare(
        'SELECT * FROM ping_logs WHERE target = ? ORDER BY timestamp DESC LIMIT ?'
      ).all(t, limit).reverse();
    }
    res.json(result);
  }
});

router.get('/ping/history', (req, res) => {
  const db = getDb();
  const hours = parseInt(req.query.hours as string) || 24;
  const target = req.query.target as string || '8.8.8.8';

  const logs = db.prepare(`
    SELECT * FROM ping_logs
    WHERE target = ? AND timestamp > datetime('now', '-${hours} hours')
    ORDER BY timestamp ASC
  `).all(target);
  res.json(logs);
});

export default router;
