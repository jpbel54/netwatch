import { type ReactNode } from 'react';
import MiniGraph from '../shared/MiniGraph';

interface StatCardProps {
  label: string;
  value: string | number;
  unit?: string;
  subtext?: string;
  accentColor?: string;
  sparklineData?: Array<{ value: number }>;
  icon?: ReactNode;
}

export default function StatCard({
  label,
  value,
  unit,
  subtext,
  accentColor = '#00e5a0',
  sparklineData,
  icon,
}: StatCardProps) {
  return (
    <div
      className="stat-card card-hover"
      style={{ '--accent-color': accentColor } as React.CSSProperties}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-nw-text-muted">
            {label}
          </p>
          <div className="flex items-baseline gap-1">
            <span
              className="text-[28px] font-extrabold leading-none tracking-tight"
              style={{ color: accentColor }}
            >
              {value}
            </span>
            {unit && (
              <span className="text-sm font-medium text-nw-text-secondary">{unit}</span>
            )}
          </div>
          {subtext && (
            <p className="mt-1 text-xs text-nw-text-muted">{subtext}</p>
          )}
        </div>
        {icon && (
          <div className="text-nw-text-muted">{icon}</div>
        )}
      </div>
      {sparklineData && sparklineData.length > 1 && (
        <div className="mt-3 -mx-1">
          <MiniGraph data={sparklineData} color={accentColor} height={36} />
        </div>
      )}
    </div>
  );
}
