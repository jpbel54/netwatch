export const DEVICE_ICONS: Record<string, string> = {
  router: '📡',
  desktop: '🖥️',
  laptop: '💻',
  mobile: '📱',
  tablet: '📲',
  tv: '📺',
  console: '🎮',
  server: '🗄️',
  iot: '🔌',
  printer: '🖨️',
  camera: '📷',
  unknown: '❓',
};

export const DEVICE_TYPE_LABELS: Record<string, string> = {
  router: 'Routeur',
  desktop: 'Bureau',
  laptop: 'Laptop',
  mobile: 'Mobile',
  tablet: 'Tablette',
  tv: 'TV',
  console: 'Console',
  server: 'Serveur',
  iot: 'IoT',
  printer: 'Imprimante',
  camera: 'Caméra',
  unknown: 'Inconnu',
};

export const COLORS = {
  accent: '#00e5a0',
  blue: '#3b82f6',
  violet: '#8b5cf6',
  warning: '#f59e0b',
  danger: '#e74c3c',
  text: '#e0e8f0',
  textSecondary: '#6b8090',
  textMuted: '#4a6878',
  bg: '#060e18',
  bgAlt: '#0a1628',
  surface: 'rgba(10,18,28,0.7)',
} as const;

export const ALERT_COLORS: Record<string, string> = {
  danger: '#e74c3c',
  warning: '#f59e0b',
  info: '#3b82f6',
};

export const ALERT_ICONS: Record<string, string> = {
  danger: '🚨',
  warning: '⚠️',
  info: 'ℹ️',
};
