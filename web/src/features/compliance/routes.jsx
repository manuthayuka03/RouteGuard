import PlaceholderPage from '../../components/PlaceholderPage';
import AlertCentre from './pages/AlertCentre';
import IncidentManagement from './pages/IncidentManagement';
import AlertDetails from './pages/AlertDetails';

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
  path: '/officer/incidents',
  element: <IncidentManagement />,
  },
  {
    path: '/officer/reports',
    element: <PlaceholderPage title="Trip History & Reports" owner="Member 4" />,
  },
];