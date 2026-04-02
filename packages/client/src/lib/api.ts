const BASE_URL = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API Error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  // Devices
  getDevices: () => request<Device[]>('/devices'),
  getDevice: (id: number) => request<Device>(`/devices/${id}`),
  updateDevice: (id: number, data: Partial<Device>) =>
    request<Device>(`/devices/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getDeviceBandwidth: (id: number, hours = 24) =>
    request<BandwidthLog[]>(`/devices/${id}/bandwidth?hours=${hours}`),
  getDevicePorts: (id: number) => request<PortScan[]>(`/devices/${id}/ports`),

  // Metrics
  getBandwidth: (hours = 24) => request<BandwidthSummary[]>(`/metrics/bandwidth?hours=${hours}`),
  getPing: (target?: string, limit = 60) =>
    request<unknown>(`/metrics/ping?${target ? `target=${target}&` : ''}limit=${limit}`),
  getPingHistory: (target: string, hours = 24) =>
    request<PingLog[]>(`/metrics/ping/history?target=${target}&hours=${hours}`),

  // DNS
  getDnsStats: () => request<DnsStats>('/dns/stats'),
  getTopDomains: (limit = 20) => request<TopDomain[]>(`/dns/top-domains?limit=${limit}`),
  getQueryLog: (limit = 100) => request<DnsQuery[]>(`/dns/query-log?limit=${limit}`),
  whitelist: (domain: string) =>
    request('/dns/whitelist', { method: 'POST', body: JSON.stringify({ domain }) }),
  blacklist: (domain: string) =>
    request('/dns/blacklist', { method: 'POST', body: JSON.stringify({ domain }) }),

  // Speedtest
  getLatestSpeedTest: () => request<SpeedTestResult | null>('/speedtest/latest'),
  getSpeedTestHistory: (days = 30) => request<SpeedTestResult[]>(`/speedtest/history?days=${days}`),
  runSpeedTest: () => request<SpeedTestResult>('/speedtest/run', { method: 'POST' }),

  // Alerts
  getAlerts: (params?: { type?: string; limit?: number; unread?: boolean }) => {
    const query = new URLSearchParams();
    if (params?.type) query.set('type', params.type);
    if (params?.limit) query.set('limit', String(params.limit));
    if (params?.unread) query.set('unread', 'true');
    return request<Alert[]>(`/alerts?${query}`);
  },
  markAlertRead: (id: number) =>
    request(`/alerts/${id}/read`, { method: 'PUT' }),
  getAlertRules: () => request<AlertRule[]>('/alerts/rules'),
  createAlertRule: (rule: Omit<AlertRule, 'id'>) =>
    request('/alerts/rules', { method: 'POST', body: JSON.stringify(rule) }),

  // Security
  getSecurityScore: () => request<SecurityScore>('/security/score'),
  getOpenPorts: () => request<PortScan[]>('/security/ports'),
  runSecurityScan: () => request('/security/scan', { method: 'POST' }),

  // Config
  getConfig: () => request<Record<string, unknown>>('/config'),
  updateConfig: (data: Record<string, unknown>) =>
    request('/config', { method: 'PUT', body: JSON.stringify(data) }),

  // Health
  health: () => request<{ status: string; uptime: number; demo: boolean }>('/health'),
};

// Types
export interface Device {
  id: number;
  mac: string;
  ip: string;
  hostname: string;
  vendor: string;
  device_name: string;
  device_type: string;
  os: string;
  first_seen: string;
  last_seen: string;
  is_online: number;
  is_known: number;
}

export interface BandwidthLog {
  id: number;
  device_id: number;
  timestamp: string;
  download_mbps: number;
  upload_mbps: number;
}

export interface BandwidthSummary {
  timestamp: string;
  total_download: number;
  total_upload: number;
}

export interface PingLog {
  id: number;
  target: string;
  timestamp: string;
  latency_ms: number | null;
  packet_loss: number;
}

export interface DnsStats {
  total_queries: number;
  blocked_queries: number;
  block_percentage: number;
}

export interface TopDomain {
  domain: string;
  count: number;
  blocked: boolean | number;
}

export interface DnsQuery {
  id?: number;
  timestamp: string;
  domain: string;
  client_ip: string;
  blocked: boolean | number;
  query_type: string;
}

export interface SpeedTestResult {
  id?: number;
  timestamp: string;
  download_mbps: number;
  upload_mbps: number;
  ping_ms: number;
  jitter_ms: number;
  server: string;
}

export interface Alert {
  id: number;
  timestamp: string;
  type: 'danger' | 'warning' | 'info';
  message: string;
  device_id: number | null;
  is_read: number;
  is_archived: number;
}

export interface AlertRule {
  id: number;
  name: string;
  condition_type: string;
  threshold: number;
  action: string;
  enabled: number;
}

export interface PortScan {
  id: number;
  device_id: number;
  timestamp: string;
  port: number;
  protocol: string;
  service: string;
  state: string;
  device_name?: string;
  ip?: string;
  mac?: string;
}

export interface SecurityScore {
  score: number;
  issues: string[];
  summary: {
    total_open_ports: number;
    dangerous_ports: number;
    devices_scanned: number;
  };
}
