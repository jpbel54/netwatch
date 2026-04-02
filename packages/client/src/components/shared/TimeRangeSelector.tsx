import { clsx } from 'clsx';

interface TimeRangeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  options?: Array<{ label: string; value: string }>;
}

const DEFAULT_OPTIONS = [
  { label: '1h', value: '1' },
  { label: '24h', value: '24' },
  { label: '7j', value: '168' },
  { label: '30j', value: '720' },
];

export default function TimeRangeSelector({
  value,
  onChange,
  options = DEFAULT_OPTIONS,
}: TimeRangeSelectorProps) {
  return (
    <div className="flex rounded-lg border border-nw-border bg-nw-bg/50 p-0.5">
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={clsx(
            'rounded-md px-3 py-1 text-xs font-medium transition-all duration-150',
            value === opt.value
              ? 'bg-nw-accent/15 text-nw-accent'
              : 'text-nw-text-muted hover:text-nw-text-secondary',
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
