import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './presentation/components/layout/AppLayout';
import DashboardPage from './presentation/pages/DashboardPage';
import WatchlistsPage from './presentation/pages/WatchlistsPage';
import InsightsPage from './presentation/pages/InsightsPage';
import OpportunitiesPage from './presentation/pages/OpportunitiesPage';
import SettingsPage from './presentation/pages/SettingsPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="watchlists" element={<WatchlistsPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="opportunities" element={<OpportunitiesPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
