import SpeedOverview from '../components/speed/SpeedOverview';
import SpeedChart from '../components/speed/SpeedChart';
import TopConsumers from '../components/speed/TopConsumers';

export default function Speed() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-bold text-nw-text">Débit</h1>
        <p className="text-sm text-nw-text-secondary">Speed tests et consommation réseau</p>
      </div>

      <SpeedOverview />
      <SpeedChart />
      <TopConsumers />
    </div>
  );
}
