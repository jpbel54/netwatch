import AlertsFeed from '../components/alerts/AlertsFeed';
import AlertRules from '../components/alerts/AlertRules';

export default function Alerts() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-1 text-xl font-bold text-nw-text">Alertes</h1>
        <p className="text-sm text-nw-text-secondary">Notifications et règles d'alerte</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AlertsFeed />
        </div>
        <AlertRules />
      </div>
    </div>
  );
}
