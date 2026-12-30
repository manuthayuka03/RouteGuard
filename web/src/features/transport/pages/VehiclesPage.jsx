import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import PageHeader from '../../../components/PageHeader';
import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import { VEHICLE_STATUSES, getVehicles } from '../services/vehicleService';
import { getDrivers } from '../services/driverService';

export default function VehiclesPage() {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState(null);
  const [drivers, setDrivers] = useState([]);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    Promise.all([getVehicles(), getDrivers()])
      .then(([vehicleList, driverList]) => {
        setVehicles(vehicleList);
        setDrivers(driverList);
      })
      .catch(setError);
  }, []);

  if (error) {
    return (
      <Alert severity="error">
        Could not load vehicles. Is the mock server running? (npm run mock inside the web folder)
      </Alert>
    );
  }
  if (!vehicles) return <CircularProgress />;

  const driverName = (id) => drivers.find((d) => d.id === id)?.name ?? 'Unassigned';

  const total = vehicles.length;
  const active = vehicles.filter((v) => v.status === 'Active').length;
  const maintenance = vehicles.filter((v) => v.status === 'Maintenance').length;
  const tracked = vehicles.filter((v) => Boolean(v.trackerId)).length;

  const text = search.trim().toLowerCase();
  const rows = vehicles.filter((v) => {
    const matchesText =
      !text ||
      v.registrationNumber.toLowerCase().includes(text) ||
      v.id.toLowerCase().includes(text) ||
      v.type.toLowerCase().includes(text) ||
      (v.trackerId ?? '').toLowerCase().includes(text);
    const matchesStatus = status === 'All' || v.status === status;
    return matchesText && matchesStatus;
  });

  const columns = [
    { key: 'registrationNumber', label: 'Registration no.' },
    { key: 'id', label: 'Vehicle ID' },
    { key: 'type', label: 'Type' },
    { key: 'capacity', label: 'Capacity' },
    { key: 'driver', label: 'Default driver', render: (v) => driverName(v.defaultDriverId) },
    {
      key: 'trackerId',
      label: 'GPS tracker',
      render: (v) => v.trackerId ?? <Typography component="span" variant="body2" color="text.secondary">Not fitted</Typography>,
    },
    { key: 'status', label: 'Status', render: (v) => <StatusBadge status={v.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (v) => (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Link component={RouterLink} to={`/admin/vehicles/${v.id}`} underline="none" color="secondary" fontWeight={600}>
            View
          </Link>
          <Link component={RouterLink} to={`/admin/vehicles/${v.id}/edit`} underline="none" color="secondary" fontWeight={600}>
            Edit
          </Link>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader description="Manage fleet vehicles, capacity, default driver assignments, and GPS tracker units." />

      <StatCardRow>
        <StatCard label="Total vehicles" value={total} />
        <StatCard label="Active" value={active} />
        <StatCard label="Maintenance" value={maintenance} />
        <StatCard label="GPS fitted" value={tracked} note={`${total - tracked} without tracker`} />
      </StatCardRow>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h6" fontWeight={700}>Vehicle directory</Typography>
        <Button variant="contained" onClick={() => navigate('/admin/vehicles/new')}>
          + Add vehicle
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search reg no., ID, type or tracker"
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
          {VEHICLE_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Box>

      <DataTable columns={columns} rows={rows} emptyText="No vehicles match your search" />
    </Box>
  );
}
