import { useState, useEffect, useCallback } from 'react';
import { api, type PingLog } from '../lib/api';
import { useWebSocket } from './useWebSocket';

export function usePingMetrics(target: string = '8.8.8.8', maxPoints: number = 60) {
  const [data, setData] = useState<PingLog[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const { on } = useWebSocket();

  const fetchInitial = useCallback(async () => {
    try {
      const logs = await api.getPingHistory(target, 1) as PingLog[];
      setData(logs.slice(-maxPoints));
      if (logs.length > 0) {
        setCurrent(logs[logs.length - 1].latency_ms);
      }
    } catch (err) {
      console.error('Failed to fetch ping data:', err);
    }
  }, [target, maxPoints]);

  useEffect(() => {
    fetchInitial();
  }, [fetchInitial]);

  useEffect(() => {
    return on('ping:update', (raw) => {
      const update = raw as { target: string; latency_ms: number | null; timestamp: string };
      if (update.target !== target) return;

      setCurrent(update.latency_ms);
      setData(prev => {
        const next = [...prev, {
          id: 0,
          target: update.target,
          timestamp: update.timestamp,
          latency_ms: update.latency_ms,
          packet_loss: update.latency_ms === null ? 100 : 0,
        }];
        return next.slice(-maxPoints);
      });
    });
  }, [on, target, maxPoints]);

  return { data, current };
}

export function useBandwidthMetrics() {
  const [data, setData] = useState<Array<{ device_id: number; download_mbps: number; upload_mbps: number }>>([]);
  const { on } = useWebSocket();

  useEffect(() => {
    return on('device:bandwidth', (raw) => {
      setData(raw as typeof data);
    });
  }, [on]);

  const totalDown = data.reduce((sum, d) => sum + d.download_mbps, 0);
  const totalUp = data.reduce((sum, d) => sum + d.upload_mbps, 0);

  return { data, totalDown, totalUp };
}
