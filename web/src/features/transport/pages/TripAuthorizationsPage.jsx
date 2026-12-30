import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Link,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import PageHeader from '../../../components/PageHeader';
import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import {
  AUTHORIZATION_STATUSES,
  createTripAuthorization,
  getTripAuthorizations,
} from '../services/tripAuthorizationService';
import { getRoutes } from '../services/routeService';
import { getDrivers } from '../services/driverService';
import { getVehicles } from '../services/vehicleService';
import { formatDateTime } from '../format';

function nextAuthorizationId(existing) {
  const nums = existing
    .map((a) => {
      const m = /^TA-\d{4}-(\d{4})$/.exec(a.id);
      return m ? Number(m[1]) : 0;
    })
    .filter((n) => n > 0);
  const next = (nums.length > 0 ? Math.max(...nums) : 80) + 1;
  return `TA-2026-${String(next).padStart(4, '0')}`;
}

export default function TripAuthorizationsPage() {
  const navigate = useNavigate();
  const [authorizations, setAuthorizations] = useState(null);
  const [routes, setRoutes] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  // New request dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newId, setNewId] = useState('');
  const [newRouteId, setNewRouteId] = useState('');
  const [newDeparture, setNewDeparture] = useState('2026-11-01T08:00');
  const [dialogError, setDialogError] = useState(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    Promise.all([getTripAuthorizations(), getRoutes(), getDrivers(), getVehicles()])
      .then(([authList, routeList, driverList, vehicleList]) => {
        setAuthorizations(authList);
        setRoutes(routeList);
        setDrivers(driverList);
        setVehicles(vehicleList);
      })
      .catch(setError);
  }, []);

  if (error) {
    return (
      <Alert severity="error">
        Could not load trip authorizations. Is the mock server running? (npm run mock inside the web folder)
      </Alert>
    );
  }
  if (!authorizations) return <CircularProgress />;

  const routeLabel = (id) => {
    const r = routes.find((item) => item.id === id);
    return r ? `${r.origin} → ${r.destination}` : id ?? 'Unknown route';
  };
  const driverName = (id) => drivers.find((d) => d.id === id)?.name ?? 'Unassigned';
  const vehicleReg = (id) => vehicles.find((v) => v.id === id)?.registrationNumber ?? 'Unassigned';

  const openNewDialog = () => {
    setNewId(nextAuthorizationId(authorizations));
    setNewRouteId(routes.find((r) => r.status === 'Active')?.id ?? routes[0]?.id ?? '');
    setNewDeparture('2026-11-01T08:00');
    setDialogError(null);
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    const trimmedId = newId.trim();
    if (!/^TA-\d{4}-\d{4}$/.test(trimmedId)) {
      setDialogError('Use the format TA-2026-0090');
      return;
    }
    if (authorizations.some((a) => a.id === trimmedId)) {
      setDialogError('This authorization ID already exists');
      return;
    }
    if (!newRouteId) {
      setDialogError('Select a route');
      return;
    }
    if (!newDeparture) {
      setDialogError('Select a departure date and time');
      return;
    }

    const record = {
      id: trimmedId,
      routeId: newRouteId,
      driverId: null,
      vehicleId: null,
      departure: newDeparture.length === 16 ? `${newDeparture}:00` : newDeparture,
      status: 'Pending',
    };

    setCreating(true);
    setDialogError(null);
    try {
      const saved = await createTripAuthorization(record);
      setAuthorizations((prev) => [saved, ...prev]);
      setDialogOpen(false);
      navigate(`/admin/trips-authorization/${saved.id}`);
    } catch {
      setDialogError('Could not create the request. Check that the mock server is running.');
    } finally {
      setCreating(false);
    }
  };

  const total = authorizations.length;
  const pending = authorizations.filter((a) => a.status === 'Pending').length;
  const authorized = authorizations.filter((a) => a.status === 'Authorized').length;
  const assigned = authorizations.filter((a) => a.status === 'Assigned').length;

  const text = search.trim().toLowerCase();
  const rows = authorizations.filter((a) => {
    const matchesText =
      !text ||
      a.id.toLowerCase().includes(text) ||
      a.routeId.toLowerCase().includes(text) ||
      routeLabel(a.routeId).toLowerCase().includes(text) ||
      driverName(a.driverId).toLowerCase().includes(text) ||
      vehicleReg(a.vehicleId).toLowerCase().includes(text);
    const matchesStatus = status === 'All' || a.status === status;
    return matchesText && matchesStatus;
  });

  const columns = [
    { key: 'id', label: 'Authorization ID' },
    {
      key: 'route',
      label: 'Route',
      render: (a) => (
        <Box>
          <Typography variant="body2" fontWeight={600}>{routeLabel(a.routeId)}</Typography>
          <Typography variant="caption" color="text.secondary">{a.routeId}</Typography>
        </Box>
      ),
    },
    { key: 'departure', label: 'Departure', render: (a) => formatDateTime(a.departure) },
    { key: 'driver', label: 'Driver', render: (a) => driverName(a.driverId) },
    { key: 'vehicle', label: 'Vehicle', render: (a) => vehicleReg(a.vehicleId) },
    { key: 'status', label: 'Status', render: (a) => <StatusBadge status={a.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (a) => (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Link
            component={RouterLink}
            to={`/admin/trips-authorization/${a.id}`}
            underline="none"
            color="secondary"
            fontWeight={600}
          >
            View
          </Link>
          {(a.status === 'Pending' || a.status === 'Authorized') && (
            <Link
              component={RouterLink}
              to={`/admin/trips-authorization/${a.id}/assign`}
              underline="none"
              color="secondary"
              fontWeight={600}
            >
              Assign
            </Link>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader description="Review trip authorization requests, assign drivers and vehicles, and confirm dispatch." />

      <StatCardRow>
        <StatCard label="Total requests" value={total} />
        <StatCard label="Pending" value={pending} />
        <StatCard label="Authorized" value={authorized} />
        <StatCard label="Assigned" value={assigned} />
      </StatCardRow>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h6" fontWeight={700}>Authorization queue</Typography>
        <Button variant="contained" onClick={openNewDialog}>
          + New request
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search ID, route, driver or vehicle"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 280, bgcolor: '#fff' }}
        />
        <TextField
          select
          size="small"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ minWidth: 160, bgcolor: '#fff' }}
        >
          <MenuItem value="All">All statuses</MenuItem>
          {AUTHORIZATION_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Box>

      <DataTable columns={columns} rows={rows} emptyText="No trip authorizations match your search" />

      <Dialog open={dialogOpen} onClose={() => !creating && setDialogOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle fontWeight={700}>New Trip Authorization Request</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          {dialogError && <Alert severity="error">{dialogError}</Alert>}
          <TextField
            label="Authorization ID"
            size="small"
            value={newId}
            onChange={(e) => setNewId(e.target.value)}
            placeholder="TA-2026-0090"
            sx={{ mt: 1 }}
            required
          />
          <TextField
            select
            label="Authorized route"
            size="small"
            value={newRouteId}
            onChange={(e) => setNewRouteId(e.target.value)}
            required
          >
            {routes.map((r) => (
              <MenuItem key={r.id} value={r.id}>
                {r.id} · {r.origin} → {r.destination} ({r.status})
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Planned departure"
            type="datetime-local"
            size="small"
            value={newDeparture}
            onChange={(e) => setNewDeparture(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            required
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setDialogOpen(false)} disabled={creating}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={creating}>
            Create & review
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
