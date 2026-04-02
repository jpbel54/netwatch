import { useState, useEffect } from 'react';
import { X, ArrowDown, ArrowUp } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { api, type Device, type BandwidthLog, type PortScan } from '../../lib/api';
import { DEVICE_ICONS, COLORS } from '../../lib/constants';
import StatusDot from '../shared/StatusDot';

interface DeviceDetailProps {
  device: Device;
  onClose: () => void;
}

export default function DeviceDetail({ device, onClose }: DeviceDetailProps) {
  const [bandwidth, setBandwidth] = useState<BandwidthLog[]>([]);
  const [ports, setPorts] = useState<PortScan[]>([]);

  useEffect(() => {
    api.getDeviceBandwidth(device.id, 24).then(setBandwidth).catch(() => {});
    api.getDevicePorts(device.id).then(setPorts).catch(() => {});
  }, [device.id]);

  const chartData = bandwidth.map(b => ({
    time: new Date(b.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
    download: b.download_mbps,
    upload: b.upload_mbps,
  }));

  const icon = DEVICE_ICONS[device.device_type] || DEVICE_ICONS.unknown;
  const isOnline = !!device.is_online;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative z-10 w-full max-w-2xl rounded-2xl border border-nw-border bg-nw-bg-alt p-6"
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
        >
          {/* Header */}
          <div className="mb-6 flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{icon}</span>
              <div>
                <h2 className="text-lg font-bold text-nw-text">
                  {device.device_name || device.hostname || 'Sans nom'}
                </h2>
                <div className="flex items-center gap-2">
                  <StatusDot online={isOnline} size="sm" />
                  <span className={`text-xs font-medium ${isOnline ? 'text-nw-accent' : 'text-nw-danger'}`}>
                    {isOnline ? 'En ligne' : 'Hors ligne'}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-nw-text-muted transition-colors hover:bg-white/5 hover:text-nw-text"
            >
              <X size={20} />
            </button>
          </div>

          {/* Info grid */}
          <div className="mb-6 grid grid-cols-2 gap-3">
            {[
              { label: 'Adresse IP', value: device.ip },
              { label: 'Adresse MAC', value: device.mac },
              { label: 'Fabricant', value: device.vendor || '—' },
              { label: 'Système', value: device.os || '—' },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-lg bg-nw-bg p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-nw-text-muted">
                  {label}
                </p>
                <p className="mt-1 font-mono text-sm text-nw-text">{value}</p>
              </div>
            ))}
          </div>

          {/* Bandwidth chart */}
          {chartData.length > 1 && (
            <div className="mb-6">
              <h3 className="mb-3 text-sm font-semibold text-nw-text">Bande passante (24h)</h3>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
                    <defs>
                      <linearGradient id="detailDown" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="detailUp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLORS.blue} stopOpacity={0.3} />
                        <stop offset="100%" stopColor={COLORS.blue} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="time" tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        background: COLORS.bg,
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 8,
                        fontSize: 12,
                        color: COLORS.text,
                      }}
                    />
                    <Area type="monotone" dataKey="download" stroke={COLORS.accent} strokeWidth={1.5} fill="url(#detailDown)" dot={false} name="Download" />
                    <Area type="monotone" dataKey="upload" stroke={COLORS.blue} strokeWidth={1.5} fill="url(#detailUp)" dot={false} name="Upload" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Open ports */}
          {ports.length > 0 && (
            <div>
              <h3 className="mb-3 text-sm font-semibold text-nw-text">Ports ouverts</h3>
              <div className="flex flex-wrap gap-2">
                {ports.map(p => (
                  <span
                    key={`${p.port}-${p.protocol}`}
                    className="rounded-md bg-nw-bg px-2.5 py-1 font-mono text-xs text-nw-text-secondary"
                  >
                    {p.port}/{p.protocol}
                    {p.service && <span className="ml-1 text-nw-text-muted">({p.service})</span>}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="mt-6 flex gap-4 border-t border-nw-border pt-4 text-[10px] text-nw-text-muted">
            <span>Première connexion: {new Date(device.first_seen).toLocaleString('fr-FR')}</span>
            <span>Dernière activité: {new Date(device.last_seen).toLocaleString('fr-FR')}</span>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
