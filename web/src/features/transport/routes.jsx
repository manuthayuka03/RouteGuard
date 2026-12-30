import PlaceholderPage from '../../components/PlaceholderPage';
import DriversPage from './pages/DriversPage';
import DriverDetailsPage from './pages/DriverDetailsPage';
import DriverFormPage from './pages/DriverFormPage';

// Member 2's pages. These appear in the admin sidebar.
export const transportRoutes = [
  { path: '/admin/drivers', element: <DriversPage /> },
  { path: '/admin/drivers/new', element: <DriverFormPage /> },
  { path: '/admin/drivers/:driverId', element: <DriverDetailsPage /> },
  { path: '/admin/drivers/:driverId/edit', element: <DriverFormPage /> },

  {
    path: '/admin/vehicles',
    element: <PlaceholderPage title="Vehicles" owner="Member 2" />,
  },
  {
    path: '/admin/routes',
    element: <PlaceholderPage title="Routes" owner="Member 2" />,
  },
  {
    path: '/admin/trips-authorization',
    element: <PlaceholderPage title="Trip Authorization" owner="Member 2" />,
  },
];
