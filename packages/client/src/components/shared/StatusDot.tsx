import { clsx } from 'clsx';

interface StatusDotProps {
  online: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizes = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
  lg: 'h-3 w-3',
};

export default function StatusDot({ online, size = 'md', className }: StatusDotProps) {
  return (
    <span
      className={clsx(
        'inline-block rounded-full',
        sizes[size],
        online ? 'status-dot-online' : 'status-dot-offline',
        className,
      )}
    />
  );
}
