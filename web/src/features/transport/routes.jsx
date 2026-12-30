import DriversPage from './pages/DriversPage';
import DriverDetailsPage from './pages/DriverDetailsPage';
import DriverFormPage from './pages/DriverFormPage';
import VehiclesPage from './pages/VehiclesPage';
import VehicleDetailsPage from './pages/VehicleDetailsPage';
import VehicleFormPage from './pages/VehicleFormPage';
import RoutesPage from './pages/RoutesPage';
import RouteDetailsPage from './pages/RouteDetailsPage';
import RouteFormPage from './pages/RouteFormPage';
import TripAuthorizationsPage from './pages/TripAuthorizationsPage';
import TripOverviewPage from './pages/TripOverviewPage';
import TripAssignResourcesPage from './pages/TripAssignResourcesPage';
import TripConfirmationPage from './pages/TripConfirmationPage';

// Member 2's pages. These appear in the admin sidebar.
export const transportRoutes = [
  { path: '/admin/drivers', element: <DriversPage /> },
  { path: '/admin/drivers/new', element: <DriverFormPage /> },
  { path: '/admin/drivers/:driverId', element: <DriverDetailsPage /> },
  { path: '/admin/drivers/:driverId/edit', element: <DriverFormPage /> },

  { path: '/admin/vehicles', element: <VehiclesPage /> },
  { path: '/admin/vehicles/new', element: <VehicleFormPage /> },
  { path: '/admin/vehicles/:vehicleId', element: <VehicleDetailsPage /> },
  { path: '/admin/vehicles/:vehicleId/edit', element: <VehicleFormPage /> },

  { path: '/admin/routes', element: <RoutesPage /> },
  { path: '/admin/routes/new', element: <RouteFormPage /> },
  { path: '/admin/routes/:routeId', element: <RouteDetailsPage /> },
  { path: '/admin/routes/:routeId/edit', element: <RouteFormPage /> },

  { path: '/admin/trips-authorization', element: <TripAuthorizationsPage /> },
  { path: '/admin/trips-authorization/:authorizationId', element: <TripOverviewPage /> },
  { path: '/admin/trips-authorization/:authorizationId/assign', element: <TripAssignResourcesPage /> },
  { path: '/admin/trips-authorization/:authorizationId/confirm', element: <TripConfirmationPage /> },
];
