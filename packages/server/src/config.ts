import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';

export interface NetWatchConfig {
  network: {
    subnet: string;
    gateway: string;
    scan_interval: number;
  };
  ping: {
    targets: string[];
    interval: number;
  };
  dns: {
    provider: 'pihole' | 'adguard' | 'none';
    url: string;
    api_key: string;
  };
  speedtest: {
    interval: number;
    expected_down: number;
    expected_up: number;
  };
  alerts: {
    bandwidth_threshold: number;
    latency_threshold: number;
    speed_threshold: number;
  };
  notifications: {
    browser: boolean;
    telegram: {
      enabled: boolean;
      bot_token: string;
      chat_id: string;
    };
    webhook: {
      enabled: boolean;
      url: string;
    };
  };
  server: {
    port: number;
    host: string;
  };
  demo: boolean;
}

const defaults: NetWatchConfig = {
  network: {
    subnet: '192.168.1.0/24',
    gateway: '192.168.1.1',
    scan_interval: 300,
  },
  ping: {
    targets: ['192.168.1.1', '8.8.8.8', '1.1.1.1'],
    interval: 1,
  },
  dns: {
    provider: 'none',
    url: '',
    api_key: '',
  },
  speedtest: {
    interval: 14400,
    expected_down: 500,
    expected_up: 100,
  },
  alerts: {
    bandwidth_threshold: 80,
    latency_threshold: 50,
    speed_threshold: 70,
  },
  notifications: {
    browser: true,
    telegram: { enabled: false, bot_token: '', chat_id: '' },
    webhook: { enabled: false, url: '' },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  demo: false,
};

function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target };
  for (const key of Object.keys(source) as (keyof T)[]) {
    const val = source[key];
    if (val && typeof val === 'object' && !Array.isArray(val)) {
      result[key] = deepMerge(
        (target[key] ?? {}) as Record<string, unknown>,
        val as Record<string, unknown>,
      ) as T[keyof T];
    } else if (val !== undefined) {
      result[key] = val as T[keyof T];
    }
  }
  return result;
}

export function loadConfig(): NetWatchConfig {
  const isDemo = process.argv.includes('--demo');

  const configPaths = [
    path.resolve(process.cwd(), 'config.yaml'),
    path.resolve(process.cwd(), 'config.yml'),
    '/etc/netwatch/config.yaml',
  ];

  let fileConfig: Partial<NetWatchConfig> = {};
  for (const p of configPaths) {
    if (fs.existsSync(p)) {
      const raw = fs.readFileSync(p, 'utf-8');
      fileConfig = parseYaml(raw) as Partial<NetWatchConfig>;
      console.log(`[config] Loaded from ${p}`);
      break;
    }
  }

  const envOverrides: Partial<NetWatchConfig> = {};
  if (process.env.NETWATCH_PORT) {
    envOverrides.server = { ...defaults.server, port: parseInt(process.env.NETWATCH_PORT, 10) };
  }
  if (process.env.NETWATCH_SUBNET) {
    envOverrides.network = { ...defaults.network, subnet: process.env.NETWATCH_SUBNET };
  }
  if (process.env.NETWATCH_GATEWAY) {
    envOverrides.network = {
      ...(envOverrides.network ?? defaults.network),
      gateway: process.env.NETWATCH_GATEWAY,
    };
  }

  const merged = deepMerge(deepMerge(defaults, fileConfig), envOverrides);
  merged.demo = isDemo || merged.demo;

  return merged;
}

let _config: NetWatchConfig | null = null;

export function getConfig(): NetWatchConfig {
  if (!_config) {
    _config = loadConfig();
  }
  return _config;
}

export function updateConfig(partial: Partial<NetWatchConfig>): NetWatchConfig {
  _config = deepMerge(getConfig(), partial);
  return _config;
}
