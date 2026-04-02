import SecurityOverview from '../components/security/SecurityOverview';
import PortScanResults from '../components/security/PortScanResults';

export default function Security() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-bold text-nw-text">Sécurité</h1>
        <p className="text-sm text-nw-text-secondary">Analyse de sécurité du réseau</p>
      </div>

      <SecurityOverview />
      <PortScanResults />
    </div>
  );
}
