import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Avatar, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import PageHeader from '../../../components/PageHeader';
import StatusBadge from '../../../components/StatusBadge';
import { getDriver } from '../services/driverService';
import { getVehicles } from '../services/vehicleService';

// One label and value, for example "Licence number / B1234567".
function Field({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography fontWeight={600}>{value || 'Not provided'}</Typography>
    </Box>
  );
}

// A white card with a heading and a two-column grid of fields.
function InfoCard({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, flex: 1, minWidth: 300 }}>
      <Typography fontWeight={700} sx={{ mb: 2 }}>{title}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>{children}</Box>
    </Paper>
  );
}

const initials = (name) =>
  name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

export default function DriverDetailsPage() {
  const { driverId } = useParams();
  const navigate = useNavigate();
  const [driver, setDriver] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getDriver(driverId), getVehicles()])
      .then(([driverData, vehicleList]) => {
        setDriver(driverData);
        setVehicles(vehicleList);
      })
      .catch(setError);
  }, [driverId]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load driver {driverId}. Check that it exists and the mock server is running.
      </Alert>
    );
  }
  if (!driver) return <CircularProgress />;

  const vehicle = vehicles.find((v) => v.id === driver.assignedVehicleId);

  return (
    <Box>
      <PageHeader description="View driver information, licence details and assignment history." />

      <Paper variant="outlined" sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Avatar sx={{ bgcolor: 'info.light', color: 'info.main', fontWeight: 700, width: 56, height: 56 }}>
          {initials(driver.name)}
        </Avatar>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700}>{driver.name}</Typography>
          <Typography variant="body2" color="text.secondary">Driver ID: {driver.id}</Typography>
        </Box>
        <StatusBadge status={driver.status} />
        <Box>
          <Typography variant="caption" color="text.secondary">Assigned vehicle</Typography>
          <Typography fontWeight={700}>{vehicle ? vehicle.registrationNumber : 'Unassigned'}</Typography>
          {vehicle && (
            <Typography variant="caption" color="text.secondary">
              {vehicle.type} · Tracker {vehicle.trackerId ?? 'none'}
            </Typography>
          )}
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 3 }}>
        <InfoCard title="Personal & Licence Information">
          <Field label="Full name" value={driver.name} />
          <Field label="Driver ID" value={driver.id} />
          <Field label="Contact number" value={driver.phone} />
          <Field label="Licence number" value={driver.licenceNumber} />
          <Field label="Licence expiry date" value={driver.licenceExpiry} />
          <Field label="Address" value={driver.address} />
        </InfoCard>
        <InfoCard title="Assignment & Emergency Contact">
          <Field label="Default vehicle" value={vehicle?.registrationNumber} />
          <Field label="Emergency contact" value={driver.emergencyContact} />
          <Field label="Operational status" value={driver.status} />
        </InfoCard>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/admin/drivers')}>← Back to drivers</Button>
        <Button variant="contained" onClick={() => navigate(`/admin/drivers/${driver.id}/edit`)}>Edit driver</Button>
      </Box>
    </Box>
  );
}
