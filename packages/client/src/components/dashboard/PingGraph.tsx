import { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { usePingMetrics } from '../../hooks/useMetrics';
import { COLORS } from '../../lib/constants';
import TimeRangeSelector from '../shared/TimeRangeSelector';

interface PingGraphProps {
  target?: string;
}

export default function PingGraph({ target = '8.8.8.8' }: PingGraphProps) {
  const { data, current } = usePingMetrics(target, 120);
  const [selectedTarget, setSelectedTarget] = useState(target);

  const targets = [
    { label: 'Gateway', value: '192.168.1.1' },
    { label: 'Google', value: '8.8.8.8' },
    { label: 'Cloudflare', value: '1.1.1.1' },
  ];

  const latencyColor = current !== null
    ? current < 20 ? COLORS.accent
    : current < 50 ? COLORS.warning
    : COLORS.danger
    : COLORS.textMuted;

  const chartData = data.map(d => ({
    time: new Date(d.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    latency: d.latency_ms ?? 0,
  }));

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-nw-text-muted">
            Latence
          </p>
          <div className="flex items-baseline gap-2">
            <span
              className="text-[32px] font-extrabold leading-none tracking-tight"
              style={{ color: latencyColor }}
            >
              {current !== null ? current.toFixed(1) : '—'}
            </span>
            <span className="text-sm font-medium text-nw-text-secondary">ms</span>
          </div>
        </div>
        <TimeRangeSelector
          value={selectedTarget}
          onChange={setSelectedTarget}
          options={targets}
        />
      </div>

      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="pingFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={latencyColor} stopOpacity={0.25} />
                <stop offset="100%" stopColor={latencyColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis
              dataKey="time"
              tick={{ fill: COLORS.textMuted, fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={{ fill: COLORS.textMuted, fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              unit="ms"
            />
            <Tooltip
              contentStyle={{
                background: COLORS.bgAlt,
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                fontSize: 12,
                color: COLORS.text,
              }}
            />
            <Area
              type="monotone"
              dataKey="latency"
              stroke={latencyColor}
              strokeWidth={2}
              fill="url(#pingFill)"
              dot={false}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
