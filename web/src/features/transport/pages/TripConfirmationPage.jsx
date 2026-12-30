import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import PageHeader from '../../../components/PageHeader';
import StatusBadge from '../../../components/StatusBadge';
import AuthorizationStepper from '../components/AuthorizationStepper';
import { Field, InfoCard } from '../components/InfoCard';
import RouteMap from '../components/RouteMap';
import { formatDateTime } from '../format';
import {
  getTripAuthorization,
  updateTripAuthorization,
} from '../services/tripAuthorizationService';
import { getRoutes } from '../services/routeService';
import { getDrivers } from '../services/driverService';
import { getVehicles } from '../services/vehicleService';

export default function TripConfirmationPage() {
  const { authorizationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const pendingSelection = location.state ?? null;

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    Promise.all([
      getTripAuthorization(authorizationId),
      getRoutes(),
      getDrivers(),
      getVehicles(),
    ])
      .then(([authorization, routes, drivers, vehicles]) =>
        setData({ authorization, routes, drivers, vehicles }),
      )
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
  const driverId = pendingSelection?.driverId ?? authorization.driverId;
  const vehicleId = pendingSelection?.vehicleId ?? authorization.vehicleId;

  const route = routes.find((r) => r.id === authorization.routeId);
  const driver = drivers.find((d) => d.id === driverId);
  const vehicle = vehicles.find((v) => v.id === vehicleId);

  const hasUnsavedChanges =
    !confirmed &&
    (authorization.status !== 'Assigned' ||
      authorization.driverId !== driverId ||
      authorization.vehicleId !== vehicleId);

  const isComplete = Boolean(driver && vehicle);

  const handleConfirm = async () => {
    if (!driverId || !vehicleId) return;
    setSaving(true);
    setSaveError(null);
    try {
      const updated = await updateTripAuthorization(authorization.id, {
        ...authorization,
        driverId,
        vehicleId,
        status: 'Assigned',
      });
      setData((prev) => ({ ...prev, authorization: updated }));
      setConfirmed(true);
    } catch {
      setSaveError('Could not confirm the trip authorization. Check that the mock server is running.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Box>
      <PageHeader description="Step 3 of 3 — Confirm the route, driver, and vehicle assignment to authorize dispatch." />

      <AuthorizationStepper activeStep={2} />

      {confirmed || (!hasUnsavedChanges && authorization.status === 'Assigned') ? (
        <Alert
          icon={<CheckCircleOutlineIcon />}
          severity="success"
          sx={{ mb: 3 }}
        >
          <Typography fontWeight={700}>Trip authorization confirmed</Typography>
          <Typography variant="body2">
            {authorization.id} is now marked as <strong>Assigned</strong> with {driver?.name ?? driverId} and{' '}
            {vehicle?.registrationNumber ?? vehicleId}.
          </Typography>
        </Alert>
      ) : !isComplete ? (
        <Alert severity="warning" sx={{ mb: 3 }}>
          No driver or vehicle has been assigned yet. Return to Step 2 to select resources first.
        </Alert>
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>
          Please review the details below and click <strong>Confirm &amp; authorize trip</strong> to finalize the assignment.
        </Alert>
      )}

      {saveError && <Alert severity="error" sx={{ mb: 3 }}>{saveError}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" fontWeight={700}>{authorization.id}</Typography>
          <Typography variant="body2" color="text.secondary">
            {route ? `${route.origin} → ${route.destination}` : authorization.routeId} · Departure {formatDateTime(authorization.departure)}
          </Typography>
        </Box>
        <StatusBadge status={confirmed ? 'Assigned' : authorization.status} />
      </Paper>

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 3 }}>
        <InfoCard title="Trip & Route Summary">
          <Field label="Authorization ID" value={authorization.id} />
          <Field label="Route ID" value={authorization.routeId} />
          <Field label="Origin" value={route?.origin} />
          <Field label="Destination" value={route?.destination} />
          <Field
            label="Time window"
            value={route ? `${route.windowStart} – ${route.windowEnd}` : null}
          />
          <Field label="Departure" value={formatDateTime(authorization.departure)} />
        </InfoCard>

        <InfoCard title="Assigned Driver & Vehicle">
          <Field label="Driver" value={driver ? `${driver.name} (${driver.id})` : 'Unassigned'} />
          <Field label="Licence number" value={driver?.licenceNumber} />
          <Field label="Contact phone" value={driver?.phone} />
          <Field
            label="Vehicle"
            value={vehicle ? `${vehicle.registrationNumber} (${vehicle.id})` : 'Unassigned'}
          />
          <Field label="Vehicle type & capacity" value={vehicle ? `${vehicle.type} · ${vehicle.capacity}` : null} />
          <Field label="GPS tracker" value={vehicle?.trackerId ?? 'Not fitted'} />
        </InfoCard>
      </Box>

      {route && (
        <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>Authorized route preview</Typography>
          <RouteMap checkpoints={route.checkpoints ?? []} height={260} />
        </Paper>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {hasUnsavedChanges ? (
            <Button
              variant="outlined"
              disabled={saving}
              onClick={() => navigate(`/admin/trips-authorization/${authorization.id}/assign`)}
            >
              ← Back to assign resources
            </Button>
          ) : (
            <Button
              variant="outlined"
              onClick={() => navigate('/admin/trips-authorization')}
            >
              ← Back to trip authorizations
            </Button>
          )}
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          {hasUnsavedChanges ? (
            <Button
              variant="contained"
              disabled={!isComplete || saving}
              onClick={handleConfirm}
            >
              {saving ? 'Confirming...' : 'Confirm & authorize trip'}
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/trips-authorization/${authorization.id}`)}
            >
              View trip overview
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
