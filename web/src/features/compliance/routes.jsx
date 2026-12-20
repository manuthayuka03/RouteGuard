import PlaceholderPage from '../../components/PlaceholderPage';
import AlertCentre from './pages/AlertCentre';
import IncidentManagement from './pages/IncidentManagement';
import AlertDetails from './pages/AlertDetails';
import ReviewAlert from './pages/ReviewAlert';
import IncidentDetails from './pages/IncidentDetails';
import ManageIncident from './pages/ManageIncident';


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
    element: <PlaceholderPage title="Trip History & Reports" owner="Member 4" />,
  },
];