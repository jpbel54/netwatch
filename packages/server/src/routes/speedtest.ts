import { Router } from 'express';
import { getLatestSpeedTest, getSpeedTestHistory, triggerSpeedTest } from '../services/speedtest.js';

const router = Router();

// Store io reference for trigger endpoint
let _io: import('socket.io').Server | null = null;
export function setSpeedtestRouteIo(io: import('socket.io').Server): void {
  _io = io;
}

router.get('/latest', (_req, res) => {
  const result = getLatestSpeedTest();
  if (!result) return res.json(null);
  res.json(result);
});

router.get('/history', (req, res) => {
  const days = parseInt(req.query.days as string) || 30;
  res.json(getSpeedTestHistory(days));
});

router.post('/run', async (_req, res) => {
  if (!_io) return res.status(500).json({ error: 'WebSocket not initialized' });
  const result = await triggerSpeedTest(_io);
  if (!result) return res.status(500).json({ error: 'Speed test failed' });
  res.json(result);
});

export default router;
