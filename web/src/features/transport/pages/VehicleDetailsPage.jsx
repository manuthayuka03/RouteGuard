import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import { Alert, Avatar, Box, Button, CircularProgress, Link, Paper, Typography } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import PageHeader from '../../../components/PageHeader';
import StatusBadge from '../../../components/StatusBadge';
import { Field, InfoCard } from '../components/InfoCard';
import { getVehicle } from '../services/vehicleService';
import { getDrivers } from '../services/driverService';

export default function VehicleDetailsPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([getVehicle(vehicleId), getDrivers()])
      .then(([vehicleData, driverList]) => {
        setVehicle(vehicleData);
        setDrivers(driverList);
      })
      .catch(setError);
  }, [vehicleId]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load vehicle {vehicleId}. Check that it exists and the mock server is running.
      </Alert>
    );
  }
  if (!vehicle) return <CircularProgress />;

  const driver = drivers.find((d) => d.id === vehicle.defaultDriverId);

  return (
    <Box>
      <PageHeader description="View vehicle specifications, default driver assignment, and GPS tracker unit details." />

      <Paper variant="outlined" sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Avatar sx={{ bgcolor: 'info.light', color: 'info.main', width: 56, height: 56 }}>
          <LocalShippingOutlinedIcon />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="h6" fontWeight={700}>{vehicle.registrationNumber}</Typography>
          <Typography variant="body2" color="text.secondary">
            Vehicle ID: {vehicle.id} · {vehicle.type} · {vehicle.capacity}
          </Typography>
        </Box>
        <StatusBadge status={vehicle.status} />
        <Box>
          <Typography variant="caption" color="text.secondary">GPS Tracker</Typography>
          <Typography fontWeight={700}>{vehicle.trackerId ?? 'Not fitted'}</Typography>
          {vehicle.trackerId && (
            <Typography variant="caption" color="text.secondary">
              {vehicle.trackerModel ?? 'Unknown model'} · {vehicle.trackerProvider ?? 'Unknown provider'}
            </Typography>
          )}
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 3 }}>
        <InfoCard title="Vehicle & Assignment Information">
          <Field label="Registration number" value={vehicle.registrationNumber} />
          <Field label="Vehicle ID" value={vehicle.id} />
          <Field label="Vehicle type" value={vehicle.type} />
          <Field label="Capacity" value={vehicle.capacity} />
          <Box>
            <Typography variant="caption" color="text.secondary">Default driver</Typography>
            <Typography fontWeight={600}>
              {driver ? (
                <Link component={RouterLink} to={`/admin/drivers/${driver.id}`} underline="hover" color="secondary">
                  {driver.name} ({driver.id})
                </Link>
              ) : (
                'Unassigned'
              )}
            </Typography>
          </Box>
          <Field label="Operational status" value={vehicle.status} />
        </InfoCard>

        <InfoCard title="GPS Tracker Unit">
          <Field label="Tracker ID" value={vehicle.trackerId || 'Not fitted'} />
          <Field label="Tracking status" value={vehicle.trackerId ? 'Fitted' : 'Not fitted'} />
          <Field label="Tracker model" value={vehicle.trackerModel} />
          <Field label="Tracker provider" value={vehicle.trackerProvider} />
        </InfoCard>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/admin/vehicles')}>← Back to vehicles</Button>
        <Button variant="contained" onClick={() => navigate(`/admin/vehicles/${vehicle.id}/edit`)}>Edit vehicle</Button>
      </Box>
    </Box>
  );
}
