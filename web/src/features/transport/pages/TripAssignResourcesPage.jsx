import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import PageHeader from '../../../components/PageHeader';
import StatusBadge from '../../../components/StatusBadge';
import AuthorizationStepper from '../components/AuthorizationStepper';
import { formatDateTime } from '../format';
import { getTripAuthorization } from '../services/tripAuthorizationService';
import { getRoutes } from '../services/routeService';
import { getDrivers } from '../services/driverService';
import { getVehicles } from '../services/vehicleService';

function ReadinessRow({ ok, label, detail }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
      {ok ? (
        <CheckCircleOutlineIcon color="success" fontSize="small" />
      ) : (
        <WarningAmberOutlinedIcon color="warning" fontSize="small" />
      )}
      <Box>
        <Typography variant="body2" fontWeight={600}>{label}</Typography>
        <Typography variant="caption" color="text.secondary">{detail}</Typography>
      </Box>
    </Box>
  );
}

export default function TripAssignResourcesPage() {
  const { authorizationId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [driverId, setDriverId] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [formError, setFormError] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      getTripAuthorization(authorizationId),
      getRoutes(),
      getDrivers(),
      getVehicles(),
    ])
      .then(([authorization, routes, drivers, vehicles]) => {
        setData({ authorization, routes, drivers, vehicles });
        setDriverId(authorization.driverId ?? '');
        setVehicleId(authorization.vehicleId ?? '');
      })
      .catch(setError);
  }, [authorizationId]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load trip authorization {authorizationId}. Check that it exists and the mock server is running.
      </Alert>
    );
  }
  if (!data) return <CircularProgress />;

  const { authorization, routes, drivers, vehicles } = data;
  const route = routes.find((r) => r.id === authorization.routeId);
  const selectedDriver = drivers.find((d) => d.id === driverId);
  const selectedVehicle = vehicles.find((v) => v.id === vehicleId);

  const handleDriverChange = (nextDriverId) => {
    setDriverId(nextDriverId);
    setFormError(null);
    // Suggest the driver's default vehicle when no vehicle is picked yet.
    if (!vehicleId && nextDriverId) {
      const picked = drivers.find((d) => d.id === nextDriverId);
      if (picked?.assignedVehicleId) {
        setVehicleId(picked.assignedVehicleId);
      }
    }
  };

  const handleContinue = () => {
    if (!driverId || !vehicleId) {
      setFormError('Select both a driver and a vehicle before continuing to confirmation.');
      return;
    }
    navigate(`/admin/trips-authorization/${authorization.id}/confirm`, {
      state: { driverId, vehicleId },
    });
  };

  return (
    <Box>
      <PageHeader description="Step 2 of 3 — Assign an eligible driver and a tracked vehicle to this trip." />

      <AuthorizationStepper activeStep={1} />

      <Paper variant="outlined" sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700}>{authorization.id}</Typography>
          <Typography variant="body2" color="text.secondary">
            {route ? `${route.origin} → ${route.destination}` : authorization.routeId} · Departure {formatDateTime(authorization.departure)}
          </Typography>
        </Box>
        <StatusBadge status={authorization.status} />
      </Paper>

      {formError && <Alert severity="error" sx={{ mb: 3 }}>{formError}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 3 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>Select driver</Typography>
          <TextField
            select
            fullWidth
            size="small"
            label="Driver"
            value={driverId}
            onChange={(e) => handleDriverChange(e.target.value)}
            sx={{ mb: 2.5 }}
          >
            <MenuItem value="">Choose a driver...</MenuItem>
            {drivers.map((d) => (
              <MenuItem key={d.id} value={d.id}>
                {d.name} · {d.id} ({d.status})
              </MenuItem>
            ))}
          </TextField>

          {selectedDriver && (
            <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 1.5, border: '1px solid #E2E8F0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography fontWeight={700}>{selectedDriver.name}</Typography>
                <StatusBadge status={selectedDriver.status} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                ID: {selectedDriver.id} · Licence: {selectedDriver.licenceNumber}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Phone: {selectedDriver.phone} · Licence expiry: {selectedDriver.licenceExpiry}
              </Typography>
              {selectedDriver.status !== 'Active' && (
                <Alert severity="warning" sx={{ mt: 1.5 }}>
                  This driver is currently marked as {selectedDriver.status}.
                </Alert>
              )}
            </Box>
          )}
        </Paper>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>Select vehicle</Typography>
          <TextField
            select
            fullWidth
            size="small"
            label="Vehicle"
            value={vehicleId}
            onChange={(e) => {
              setVehicleId(e.target.value);
              setFormError(null);
            }}
            sx={{ mb: 2.5 }}
          >
            <MenuItem value="">Choose a vehicle...</MenuItem>
            {vehicles.map((v) => (
              <MenuItem key={v.id} value={v.id}>
                {v.registrationNumber} · {v.type} ({v.status})
              </MenuItem>
            ))}
          </TextField>

          {selectedVehicle && (
            <Box sx={{ p: 2, bgcolor: '#F8FAFC', borderRadius: 1.5, border: '1px solid #E2E8F0' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography fontWeight={700}>{selectedVehicle.registrationNumber}</Typography>
                <StatusBadge status={selectedVehicle.status} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                ID: {selectedVehicle.id} · {selectedVehicle.type} · {selectedVehicle.capacity}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                GPS tracker: {selectedVehicle.trackerId ?? 'Not fitted'}
              </Typography>
              {!selectedVehicle.trackerId && (
                <Alert severity="warning" sx={{ mt: 1.5 }}>
                  No GPS tracker is fitted to this vehicle. Live monitoring will be unavailable.
                </Alert>
              )}
              {selectedVehicle.status !== 'Active' && (
                <Alert severity="warning" sx={{ mt: 1.5 }}>
                  This vehicle is currently marked as {selectedVehicle.status}.
                </Alert>
              )}
            </Box>
          )}
        </Paper>
      </Box>

      {(selectedDriver || selectedVehicle) && (
        <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>Dispatch readiness check</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 2 }}>
            <ReadinessRow
              ok={selectedDriver?.status === 'Active'}
              label="Driver availability"
              detail={selectedDriver ? `${selectedDriver.name} is ${selectedDriver.status}` : 'No driver selected'}
            />
            <ReadinessRow
              ok={selectedVehicle?.status === 'Active'}
              label="Vehicle readiness"
              detail={selectedVehicle ? `${selectedVehicle.registrationNumber} is ${selectedVehicle.status}` : 'No vehicle selected'}
            />
            <ReadinessRow
              ok={Boolean(selectedVehicle?.trackerId)}
              label="GPS tracking unit"
              detail={selectedVehicle?.trackerId ? `Tracker ${selectedVehicle.trackerId} ready` : 'No GPS tracker fitted'}
            />
          </Box>
        </Paper>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Button
          variant="outlined"
          onClick={() => navigate(`/admin/trips-authorization/${authorization.id}`)}
        >
          ← Back to overview
        </Button>
        <Button variant="contained" onClick={handleContinue}>
          Continue to confirmation →
        </Button>
      </Box>
    </Box>
  );
}
