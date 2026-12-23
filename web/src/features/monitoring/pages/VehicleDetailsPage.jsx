import { Box, Button, LinearProgress, Paper, Typography } from '@mui/material';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import useLiveVehicles from '../useLiveVehicles';
import Loading from '../components/Loading';
import MapView from '../components/MapView';
import Facts from '../components/Facts';
import { clock, movementOf, toneOf } from '../format';

const Card = ({ title, children }) => (
  <Paper variant="outlined" sx={{ p: 2 }}>
    <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{title}</Typography>
    {children}
  </Paper>
);

export default function VehicleDetailsPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { vehicles: data, error } = useLiveVehicles();
    if (!data) return <Loading error={error} />;

  const v = data.find((x) => x.id === vehicleId);
  const back = () => navigate(`/officer/live-monitoring?vehicle=${vehicleId}`);
  if (!v) return <PageHeader description="Vehicle not found."><Button onClick={back}>Back to Live Monitoring</Button></PageHeader>;

  const updates = [...v.actualRoute].reverse().slice(0, 5).map(([lat, lng], i) => ({ id: i, lat, lng }));

  return (
    <>
      <PageHeader description={`Live Monitoring / ${v.registrationNumber}`}>
        <Button onClick={back}>← Back to Live Monitoring</Button>
        <Button variant="contained" onClick={() => navigate(`/officer/live-monitoring/history?vehicle=${v.id}`)}>Tracking History</Button>
      </PageHeader>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <Card title="Vehicle and driver">
          <Facts items={[['Registration', v.registrationNumber], ['Type', v.type], ['Tracker', v.trackerId], ['Assigned driver', v.driverName],
            ['GPS status', <StatusBadge key="g" status={v.gps} tone={v.gps === 'Online' ? 'success' : 'neutral'} />],
            ['Movement', <StatusBadge key="m" status={movementOf(v)} tone={toneOf[movementOf(v)]} />]]} />
        </Card>
        <Card title="Current trip">
          <Facts items={[['Trip ID', v.tripId], ['Route', `${v.origin} - ${v.destination}`], ['Started', clock(v.startTime)], ['Expected arrival', clock(v.expectedArrival)],
            ['Trip status', <StatusBadge key="s" status={v.status} />], ['Speed', v.gps === 'Online' ? `${v.speedKmh} km/h` : 'Not available'],
            [v.gps === 'Online' ? 'Current location' : 'Last known location', `${v.lat}, ${v.lng}`], ['Last update', clock(v.recordedAt)]]} />
          <Typography variant="body2" sx={{ mt: 2 }}>Route progress: {v.progressPercent}% · {v.distanceRemainingKm} km remaining</Typography>
          <LinearProgress variant="determinate" value={v.progressPercent} aria-label="Route progress" sx={{ height: 8, borderRadius: 4, mt: 0.5 }} />
        </Card>
        <Card title="Route map"><MapView planned={v.plannedRoute} actual={v.actualRoute} current={[v.lat, v.lng]} /></Card>
        <Card title="Recent location updates (newest first)">
          <DataTable rows={updates} columns={[{ key: 'lat', label: 'Latitude' }, { key: 'lng', label: 'Longitude' }]} />
        </Card>
      </Box>
    </>
  );
}