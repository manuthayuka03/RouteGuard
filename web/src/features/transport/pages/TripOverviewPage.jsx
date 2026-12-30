import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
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

export default function TripOverviewPage() {
  const { authorizationId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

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
  const route = routes.find((r) => r.id === authorization.routeId);
  const driver = drivers.find((d) => d.id === authorization.driverId);
  const vehicle = vehicles.find((v) => v.id === authorization.vehicleId);

  const changeStatus = async (newStatus) => {
    setUpdating(true);
    try {
      const updated = await updateTripAuthorization(authorization.id, {
        ...authorization,
        status: newStatus,
      });
      setData((prev) => ({ ...prev, authorization: updated }));
    } catch {
      setError(new Error('Update failed'));
    } finally {
      setUpdating(false);
    }
  };

  const isClosed = authorization.status === 'Rejected' || authorization.status === 'Cancelled';

  return (
    <Box>
      <PageHeader description="Step 1 of 3 — Review route details and departure schedule before assigning resources." />

      <AuthorizationStepper activeStep={0} />

      <Paper variant="outlined" sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Box sx={{ flex: 1, minWidth: 220 }}>
          <Typography variant="h6" fontWeight={700}>
            {authorization.id}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {route ? `${route.origin} → ${route.destination}` : authorization.routeId} · Departure {formatDateTime(authorization.departure)}
          </Typography>
        </Box>
        <StatusBadge status={authorization.status} />
      </Paper>

      {isClosed && (
        <Alert severity={authorization.status === 'Rejected' ? 'error' : 'info'} sx={{ mb: 3 }}>
          This trip authorization has been {authorization.status.toLowerCase()} and can no longer be assigned.
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', mb: 3 }}>
        <InfoCard title="Route & Schedule">
          <Field label="Route ID" value={authorization.routeId} />
          <Field label="Route status" value={route?.status} />
          <Field label="Origin" value={route?.origin} />
          <Field label="Destination" value={route?.destination} />
          <Field
            label="Permitted time window"
            value={route ? `${route.windowStart} – ${route.windowEnd}` : null}
          />
          <Field label="Planned departure" value={formatDateTime(authorization.departure)} />
        </InfoCard>

        <InfoCard title="Assigned Resources">
          <Field label="Driver" value={driver ? `${driver.name} (${driver.id})` : 'Unassigned'} />
          <Field label="Driver licence" value={driver?.licenceNumber ?? '—'} />
          <Field
            label="Vehicle"
            value={vehicle ? `${vehicle.registrationNumber} (${vehicle.id})` : 'Unassigned'}
          />
          <Field label="Vehicle type" value={vehicle?.type ?? '—'} />
          <Field label="GPS tracker" value={vehicle?.trackerId ?? 'Not fitted'} />
          <Field label="Authorization status" value={authorization.status} />
        </InfoCard>
      </Box>

      {route && (
        <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>
            Route corridor preview ({route.origin} → {route.destination})
          </Typography>
          <RouteMap checkpoints={route.checkpoints ?? []} height={280} />
        </Paper>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/admin/trips-authorization')}>
          ← Back to authorizations
        </Button>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          {authorization.status === 'Pending' && (
            <>
              <Button
                variant="outlined"
                color="error"
                disabled={updating}
                onClick={() => changeStatus('Rejected')}
              >
                Reject
              </Button>
              <Button
                variant="outlined"
                disabled={updating}
                onClick={() => changeStatus('Cancelled')}
              >
                Cancel request
              </Button>
            </>
          )}
          {!isClosed && (authorization.status === 'Authorized' || authorization.status === 'Assigned') && (
            <Button
              variant="outlined"
              onClick={() => navigate(`/admin/trips-authorization/${authorization.id}/confirm`)}
            >
              View confirmation
            </Button>
          )}
          {!isClosed && (
            <Button
              variant="contained"
              onClick={() => navigate(`/admin/trips-authorization/${authorization.id}/assign`)}
            >
              {authorization.status === 'Pending'
                ? 'Continue to assign resources →'
                : 'Change assigned resources →'}
            </Button>
          )}
        </Box>
      </Box>
    </Box>
  );
}
