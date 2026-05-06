import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './presentation/components/layout/AppLayout';
import DashboardPage from './presentation/pages/DashboardPage';
import WatchlistsPage from './presentation/pages/WatchlistsPage';
import InsightsPage from './presentation/pages/InsightsPage';
import OpportunitiesPage from './presentation/pages/OpportunitiesPage';
import SettingsPage from './presentation/pages/SettingsPage';
import AgentsPage from './presentation/pages/AgentsPage';
import AgentSessionPage from './presentation/pages/AgentSessionPage';
import FeedPage from './presentation/pages/FeedPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="watchlists" element={<WatchlistsPage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="opportunities" element={<OpportunitiesPage />} />
        <Route path="agents" element={<AgentsPage />} />
        <Route path="agents/:sessionId" element={<AgentSessionPage />} />
        <Route path="feed" element={<FeedPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
