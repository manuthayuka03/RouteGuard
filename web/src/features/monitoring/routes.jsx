import PlaceholderPage from '../../components/PlaceholderPage';
import DashboardPage from './pages/DashboardPage';
import LiveMonitoringPage from './pages/LiveMonitoringPage';
import VehicleDetailsPage from './pages/VehicleDetailsPage';
import HistoryPage from './pages/HistoryPage';

// Member 3's pages (officer portal).
export const monitoringRoutes = [
  { path: '/officer/dashboard', element: <DashboardPage /> },
  { path: '/officer/live-monitoring', element: <LiveMonitoringPage /> },
  { path: '/officer/live-monitoring/fleet', element: <LiveMonitoringPage fullScreen /> },
  { path: '/officer/live-monitoring/vehicles/:vehicleId', element: <VehicleDetailsPage /> },
  { path: '/officer/live-monitoring/history', element: <HistoryPage /> },
  {
    path: '/officer/vehicles-trips',
    element: <PlaceholderPage title="Vehicle & Trip Details" owner="Member 3" />,
  },
];