import AlertCentre from './pages/AlertCentre';
import IncidentManagement from './pages/IncidentManagement';
import AlertDetails from './pages/AlertDetails';
import ReviewAlert from './pages/ReviewAlert';
import IncidentDetails from './pages/IncidentDetails';
import ManageIncident from './pages/ManageIncident';
import TripHistory from './pages/TripHistory';
import TripReport from './pages/TripReport';

// Member 4's pages (officer portal).
export const complianceRoutes = [
  {
    path: '/officer/alert-centre',
    element: <AlertCentre />,
  },
    {
    path: '/officer/alert-centre/:alertId',
    element: <AlertDetails />,
  },
    {
    path: '/officer/alert-centre/:alertId/review',
    element: <ReviewAlert />,
  },

    {
  path: '/officer/incidents',
  element: <IncidentManagement />,
  },
  {
    path: '/officer/incidents/:incidentId',
    element: <IncidentDetails />,
  },
  {
    path: '/officer/incidents/:incidentId/manage',
    element: <ManageIncident />,
  },
    {
    path: '/officer/reports',
    element: <TripHistory />,
  },
  {
    path: '/officer/reports/:tripId',
    element: <TripReport />,
  },
];