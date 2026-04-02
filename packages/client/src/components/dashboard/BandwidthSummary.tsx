import { useBandwidthMetrics } from '../../hooks/useMetrics';
import { ArrowDown, ArrowUp } from 'lucide-react';

export default function BandwidthSummary() {
  const { totalDown, totalUp } = useBandwidthMetrics();

  return (
    <div className="card p-5">
      <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-nw-text-muted">
        Bande passante
      </p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center gap-1.5 text-nw-accent">
            <ArrowDown size={14} />
            <span className="text-xs font-medium">Download</span>
          </div>
          <p className="mt-1 text-2xl font-extrabold tracking-tight text-nw-accent">
            {totalDown.toFixed(1)}
            <span className="ml-1 text-sm font-medium text-nw-text-secondary">Mbps</span>
          </p>
        </div>
        <div>
          <div className="flex items-center gap-1.5 text-nw-blue">
            <ArrowUp size={14} />
            <span className="text-xs font-medium">Upload</span>
          </div>
          <p className="mt-1 text-2xl font-extrabold tracking-tight text-nw-blue">
            {totalUp.toFixed(1)}
            <span className="ml-1 text-sm font-medium text-nw-text-secondary">Mbps</span>
          </p>
        </div>
      </div>
    </div>
  );
}
