import { type Alert } from '../../lib/api';
import { ALERT_COLORS, ALERT_ICONS } from '../../lib/constants';

interface AlertCardProps {
  alert: Alert;
  onMarkRead: (id: number) => void;
}

export default function AlertCard({ alert, onMarkRead }: AlertCardProps) {
  const icon = ALERT_ICONS[alert.type] || 'ℹ️';
  const color = ALERT_COLORS[alert.type] || '#3b82f6';

  return (
    <div
      className={`card flex items-start gap-3 p-4 transition-all duration-200 ${
        !alert.is_read ? 'border-l-2' : ''
      }`}
      style={{ borderLeftColor: !alert.is_read ? color : undefined }}
    >
      <div
        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-sm"
        style={{ backgroundColor: `${color}15` }}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-nw-text">{alert.message}</p>
        <p className="mt-1 font-mono text-[10px] text-nw-text-muted">
          {new Date(alert.timestamp).toLocaleString('fr-FR')}
        </p>
      </div>
      {!alert.is_read && (
        <button
          onClick={() => onMarkRead(alert.id)}
          className="flex-shrink-0 rounded-md px-2 py-1 text-[10px] font-medium text-nw-text-muted transition-colors hover:bg-white/5 hover:text-nw-text"
        >
          Marquer lu
        </button>
      )}
    </div>
  );
}
