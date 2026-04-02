import { useState, useEffect, useCallback } from 'react';
import { api, type Device } from '../lib/api';
import { useWebSocket } from './useWebSocket';

export function useDevices() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const { on } = useWebSocket();

  const fetchDevices = useCallback(async () => {
    try {
      const data = await api.getDevices();
      setDevices(data);
    } catch (err) {
      console.error('Failed to fetch devices:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDevices();
  }, [fetchDevices]);

  useEffect(() => {
    return on('device:status', (data) => {
      setDevices(data as Device[]);
    });
  }, [on]);

  const onlineCount = devices.filter(d => d.is_online).length;
  const offlineCount = devices.filter(d => !d.is_online).length;

  return { devices, loading, onlineCount, offlineCount, refetch: fetchDevices };
}
