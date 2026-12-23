import { Box, Button, Paper, Typography } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import useLiveVehicles from '../useLiveVehicles';
import Loading from '../components/Loading';
import MapView from '../components/MapView';
import VehicleList from '../components/VehicleList';
import Facts from '../components/Facts';
import { clock, movementOf } from '../format';

// fullScreen = the "Full-Screen Live Fleet Monitoring" design.
export default function LiveMonitoringPage({ fullScreen = false }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { vehicles: data, error, simulated } = useLiveVehicles();
  if (!data) return <Loading error={error} />;
  const v = data.find((x) => x.id === params.get('vehicle')) ?? data[0];
  const base = '/officer/live-monitoring';
  const online = data.filter((x) => x.gps === 'Online').length;

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, mb: 2 }}>
        <Typography variant="body2" color="text.secondary">
        {simulated ? 'Simulated live feed' : 'Live feed'} · {data.length} vehicles · {online} with GPS · {data.length - online} last known
        </Typography>
        <Button variant="contained" onClick={() => navigate(`${fullScreen ? base : `${base}/fleet`}?vehicle=${v.id}`)}>
          {fullScreen ? '← Back to Overview' : 'Full-screen view'}
        </Button>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '280px minmax(0, 1fr)' }, gap: 2, alignItems: 'start' }}>
        <VehicleList vehicles={data} selectedId={v.id} onSelect={(id) => setParams({ vehicle: id }, { replace: true })} />
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Typography sx={{ fontWeight: 700, mb: 1 }}>Vehicle Tracking · {v.registrationNumber}</Typography>
          <MapView planned={v.plannedRoute} actual={v.actualRoute} current={[v.lat, v.lng]} />
        </Paper>
      </Box>
      <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
        <Typography sx={{ fontWeight: 700, mb: 1.5 }}>Selected Vehicle Details</Typography>
        <Facts items={[
          ['Vehicle', v.registrationNumber], ['Trip', `${v.origin} - ${v.destination}`], ['Start Time', clock(v.startTime)], ['Driver', v.driverName],
          ['Distance Remaining', `${v.distanceRemainingKm} km`], ['Expected Arrival', clock(v.expectedArrival)],
          ['Status', `${v.status} - ${movementOf(v)}`], ['Route Compliance', v.compliance], ['Last update', clock(v.recordedAt)],
        ]} />
        <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2, mt: 3, flexWrap: 'wrap' }}>
          <Button variant="outlined" onClick={() => navigate(`${base}/vehicles/${v.id}`)}>View Details</Button>
          <Button variant="contained" onClick={() => navigate(`${base}/history?vehicle=${v.id}`)}>▷ Tracking History and Playback</Button>
        </Box>
      </Paper>
    </>
  );
}