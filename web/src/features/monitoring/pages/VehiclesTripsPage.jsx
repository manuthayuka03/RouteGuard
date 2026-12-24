import { Box, Tab, Tabs } from '@mui/material';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader';
import StatCard, { StatCardRow } from '../../../components/StatCard';
import { colors } from '../../../theme';
import useApi from '../useApi';
import Loading from '../components/Loading';
import VehiclesPanel from '../components/VehiclesPanel';
import TripsPanel from '../components/TripsPanel';

// Officer view of registered vehicles and authorised trips (read only).
// Vehicles and trips are created by the admin pages; this page only shows them.
export default function VehiclesTripsPage() {
  const [params, setParams] = useSearchParams();
  const { data, error } = useApi('/vehiclesTripsSummary');
  const live = useApi('/monitoringVehicles');
  if (!data || !live.data) return <Loading error={error || live.error} />;

  const trips = params.get('tab') === 'trips';
  const { vehicles: v, trips: t, options } = data;
  const orange = colors.warning.text;
  const cards = trips
    ? [['Scheduled Trips', t.scheduled, 'Trips scheduled for departure'], ['Ongoing Trips', t.ongoing, 'Trips currently in progress'],
      ['Pending Assignment', t.pendingAssignment, 'Awaiting vehicle or driver assignment', orange], ['Upcoming Trips', t.upcoming, 'Scheduled to depart within the next 24 hours']]
    : [['Total Vehicles', v.total, 'Registered transport vehicles'], ['Active Vehicles', v.active, 'Currently available or on a trip'],
      ['Active Trips', v.activeTrips, 'Transportation trips in progress'], ['Delayed Trips', v.delayedTrips, 'Active trips behind schedule', orange]];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <PageHeader description={trips
        ? 'Manage scheduled transportation trips, vehicle assignments and driver allocations.'
        : 'View registered transport vehicles, assigned drivers, and authorized transportation trips.'} />
      <StatCardRow>
        {cards.map(([label, value, note, color]) => <StatCard key={label} label={label} value={value} note={note} color={color} />)}
      </StatCardRow>
      <Tabs value={trips ? 'trips' : 'vehicles'} onChange={(_, tab) => setParams({ tab })} sx={{ mb: 2 }}>
        <Tab value="vehicles" label="Vehicles" />
        <Tab value="trips" label="Trips" />
      </Tabs>
      {trips
        ? <TripsPanel options={options} today={data.today} liveIds={new Set(live.data.map((x) => x.id))} />
        : <VehiclesPanel options={options} />}
    </Box>
  );
}
