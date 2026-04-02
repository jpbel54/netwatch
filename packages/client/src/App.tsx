import { Routes, Route } from 'react-router-dom';
import Shell from './components/layout/Shell';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import Dns from './pages/Dns';
import Speed from './pages/Speed';
import Alerts from './pages/Alerts';
import Security from './pages/Security';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/devices" element={<Devices />} />
        <Route path="/dns" element={<Dns />} />
        <Route path="/speed" element={<Speed />} />
        <Route path="/alerts" element={<Alerts />} />
        <Route path="/security" element={<Security />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Shell>
  );
}
