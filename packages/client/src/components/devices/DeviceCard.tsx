import { type Device } from '../../lib/api';
import { DEVICE_ICONS, DEVICE_TYPE_LABELS } from '../../lib/constants';
import StatusDot from '../shared/StatusDot';

interface DeviceCardProps {
  device: Device;
  onClick: (device: Device) => void;
}

export default function DeviceCard({ device, onClick }: DeviceCardProps) {
  const isOnline = !!device.is_online;
  const icon = DEVICE_ICONS[device.device_type] || DEVICE_ICONS.unknown;
  const typeLabel = DEVICE_TYPE_LABELS[device.device_type] || 'Inconnu';

  return (
    <button
      onClick={() => onClick(device)}
      className="card card-hover w-full p-4 text-left transition-all duration-200 hover:border-nw-accent/20"
      style={{
        borderColor: isOnline ? undefined : 'rgba(255,255,255,0.03)',
      }}
    >
      <div className="flex items-start justify-between">
        <span className="text-2xl">{icon}</span>
        <StatusDot online={isOnline} />
      </div>

      <div className="mt-3">
        <h3 className="truncate text-sm font-semibold text-nw-text">
          {device.device_name || device.hostname || 'Sans nom'}
        </h3>
        <p className="mt-0.5 font-mono text-xs text-nw-text-muted">{device.ip}</p>
      </div>

      <div className="mt-2 flex items-center justify-between">
        <span className="text-[10px] font-medium uppercase tracking-wider text-nw-text-muted">
          {typeLabel}
        </span>
        {device.vendor && (
          <span className="text-[10px] text-nw-text-muted">{device.vendor}</span>
        )}
      </div>
    </button>
  );
}
