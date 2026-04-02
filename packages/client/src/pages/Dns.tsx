import DnsOverview from '../components/dns/DnsOverview';
import TopDomains from '../components/dns/TopDomains';
import QueryLog from '../components/dns/QueryLog';
import BlockList from '../components/dns/BlockList';

export default function Dns() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-bold text-nw-text">DNS</h1>
        <p className="text-sm text-nw-text-secondary">Statistiques et filtrage DNS</p>
      </div>

      <DnsOverview />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TopDomains />
        <BlockList />
      </div>

      <QueryLog />
    </div>
  );
}
