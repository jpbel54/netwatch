import { Router } from 'express';
import {
  getAlerts,
  markAlertRead,
  archiveAlert,
  getAlertRules,
  createAlertRule,
  updateAlertRule,
  type AlertType,
} from '../services/alerts.js';

const router = Router();

router.get('/', (req, res) => {
  const type = req.query.type as AlertType | undefined;
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;
  const unreadOnly = req.query.unread === 'true';

  const alerts = getAlerts({ type, limit, offset, unreadOnly });
  res.json(alerts);
});

router.put('/:id/read', (req, res) => {
  markAlertRead(parseInt(req.params.id, 10));
  res.json({ success: true });
});

router.put('/:id/archive', (req, res) => {
  archiveAlert(parseInt(req.params.id, 10));
  res.json({ success: true });
});

router.get('/rules', (_req, res) => {
  res.json(getAlertRules());
});

router.post('/rules', (req, res) => {
  const rule = createAlertRule(req.body);
  res.status(201).json(rule);
});

router.put('/rules/:id', (req, res) => {
  const rule = updateAlertRule(parseInt(req.params.id, 10), req.body);
  res.json(rule);
});

export default router;
