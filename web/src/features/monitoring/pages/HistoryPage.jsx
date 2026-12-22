import { useState } from 'react';
import { Alert, Box, Button, MenuItem, Paper, TextField } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '../../../components/PageHeader';
import useApi from '../useApi';
import Loading from '../components/Loading';
import Playback from '../components/Playback';

function History({ vehicles, trips, initialId }) {
  const forVehicle = (vehicleId) => {
    const trip = trips.find((t) => t.vehicleId === vehicleId);
    return { vehicleId, tripId: trip?.id ?? '', date: trip?.date ?? '2026-10-30', from: '08:30', to: '11:30' };
  };
  const [form, setForm] = useState(() => forVehicle(initialId));
  const [query, setQuery] = useState(form);

  const options = trips.filter((t) => t.vehicleId === form.vehicleId && t.date === form.date);
  const trip = trips.find((t) => t.id === query.tripId);
  const points = trip?.points.filter((p) => p.time >= query.from && p.time <= query.to) ?? [];
  const vehicle = vehicles.find((v) => v.id === query.vehicleId);

  const field = (label, key, extra, onChange) => (
    <TextField size="small" label={label} value={form[key]} sx={{ minWidth: 150 }} {...extra}
      onChange={(e) => setForm(onChange ? onChange(e.target.value) : { ...form, [key]: e.target.value })} />
  );
  const vehicleSelect = (label, name) =>
    field(label, 'vehicleId', { select: true, children: vehicles.map((v) => <MenuItem key={v.id} value={v.id}>{v[name]}</MenuItem>) }, forVehicle);

  return (
    <>
      <Paper variant="outlined" sx={{ p: 2, mb: 2, display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
        {vehicleSelect('Vehicle Registration', 'registrationNumber')}
        {vehicleSelect('Driver Name', 'driverName')}
        {field('Date', 'date', { type: 'date' }, (date) => ({
          ...form, date, tripId: trips.find((t) => t.vehicleId === form.vehicleId && t.date === date)?.id ?? '',
        }))}
        {field('Trip ID', 'tripId', { select: true, sx: { minWidth: 210 }, children: options.map((t) => <MenuItem key={t.id} value={t.id}>{t.id}</MenuItem>) })}
        {field('Start Time', 'from', { type: 'time' })}
        {field('End Time', 'to', { type: 'time' })}
        <Button variant="contained" onClick={() => setQuery(form)}>Load History</Button>
      </Paper>
      <Box>
        {points.length ? (
          <Playback key={JSON.stringify(query)} points={points} planned={trip.plannedRoute}
            title={`${vehicle.registrationNumber} · Colombo Fort → Kandy · ${trip.date}`} />
        ) : (
          <Alert severity="info">No GPS records for this selection. Sample history exists for WP-1234 (29 and 30 Oct 2026), WP-5678 and WP-9012 (30 Oct), 08:30–11:30.</Alert>
        )}
      </Box>
    </>
  );
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const vehicles = useApi('/monitoringVehicles');
  const trips = useApi('/historyTrips');
  if (!vehicles.data || !trips.data) return <Loading error={vehicles.error || trips.error} />;
  const initialId = params.get('vehicle') ?? 'VEH-001';

  return (
    <>
      <PageHeader description="Review historical vehicle movements, journey routes and GPS tracking records.">
        <Button onClick={() => navigate(`/officer/live-monitoring?vehicle=${initialId}`)}>← Back to Live Monitoring</Button>
      </PageHeader>
      <History key={initialId} vehicles={vehicles.data} trips={trips.data} initialId={initialId} />
    </>
  );
}