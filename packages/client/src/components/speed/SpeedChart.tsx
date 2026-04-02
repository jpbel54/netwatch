import { useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { api, type SpeedTestResult } from '../../lib/api';
import { COLORS } from '../../lib/constants';
import TimeRangeSelector from '../shared/TimeRangeSelector';

export default function SpeedChart() {
  const [history, setHistory] = useState<SpeedTestResult[]>([]);
  const [range, setRange] = useState('7');

  useEffect(() => {
    api.getSpeedTestHistory(parseInt(range)).then(setHistory).catch(() => {});
  }, [range]);

  const chartData = history.map(h => ({
    time: new Date(h.timestamp).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }),
    download: h.download_mbps,
    upload: h.upload_mbps,
    ping: h.ping_ms,
  }));

  return (
    <div className="card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-nw-text">Historique des tests</h3>
        <TimeRangeSelector
          value={range}
          onChange={setRange}
          options={[
            { label: '24h', value: '1' },
            { label: '7j', value: '7' },
            { label: '30j', value: '30' },
          ]}
        />
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
            <defs>
              <linearGradient id="speedDown" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.accent} stopOpacity={0.3} />
                <stop offset="100%" stopColor={COLORS.accent} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="speedUp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.blue} stopOpacity={0.3} />
                <stop offset="100%" stopColor={COLORS.blue} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="time" tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} />
            <YAxis tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickLine={false} axisLine={false} unit=" Mbps" />
            <Tooltip
              contentStyle={{
                background: COLORS.bgAlt,
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 8,
                fontSize: 12,
                color: COLORS.text,
              }}
            />
            <Legend
              iconType="line"
              wrapperStyle={{ fontSize: 11, color: COLORS.textSecondary }}
            />
            <Area type="monotone" dataKey="download" stroke={COLORS.accent} strokeWidth={2} fill="url(#speedDown)" dot={{ r: 3, fill: COLORS.accent }} name="Download" />
            <Area type="monotone" dataKey="upload" stroke={COLORS.blue} strokeWidth={2} fill="url(#speedUp)" dot={{ r: 3, fill: COLORS.blue }} name="Upload" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
