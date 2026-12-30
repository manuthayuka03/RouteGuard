import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Link, MenuItem, TextField, Typography } from '@mui/material';
import PageHeader from '../../../components/PageHeader';
import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import { DRIVER_STATUSES, getDrivers } from '../services/driverService';
import { getVehicles } from '../services/vehicleService';

// A licence counts as "expiring" if it ends within this many days.
// This is only a screen statistic. Change the number here if the client asks.
const LICENCE_EXPIRY_WARNING_DAYS = 90;

function daysUntil(dateText) {
  const ms = new Date(dateText).getTime() - Date.now();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

export default function DriversPage() {
  const navigate = useNavigate();
  const [drivers, setDrivers] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  // Load drivers and vehicles once, when the page opens.
  useEffect(() => {
    Promise.all([getDrivers(), getVehicles()])
      .then(([driverList, vehicleList]) => {
        setDrivers(driverList);
        setVehicles(vehicleList);
      })
      .catch(setError);
  }, []);

  if (error) {
    return (
      <Alert severity="error">
        Could not load drivers. Is the mock server running? (npm run mock inside the web folder)
      </Alert>
    );
  }
  if (!drivers) return <CircularProgress />;

  // Turns a vehicle id into its registration number for the table.
  const vehicleName = (id) => vehicles.find((v) => v.id === id)?.registrationNumber ?? 'Unassigned';

  // Numbers for the cards at the top.
  const total = drivers.length;
  const active = drivers.filter((d) => d.status === 'Active').length;
  const inactive = drivers.filter((d) => d.status === 'Inactive').length;
  const expiring = drivers.filter((d) => {
    const days = daysUntil(d.licenceExpiry);
    return days >= 0 && days <= LICENCE_EXPIRY_WARNING_DAYS;
  }).length;

  // Apply the search box and the status filter.
  const text = search.trim().toLowerCase();
  const rows = drivers.filter((d) => {
    const matchesText =
      !text ||
      d.name.toLowerCase().includes(text) ||
      d.id.toLowerCase().includes(text) ||
      d.licenceNumber.toLowerCase().includes(text);
    const matchesStatus = status === 'All' || d.status === status;
    return matchesText && matchesStatus;
  });

  const columns = [
    { key: 'name', label: 'Driver name' },
    { key: 'id', label: 'Driver ID' },
    { key: 'licenceNumber', label: 'Licence no.' },
    { key: 'vehicle', label: 'Assigned vehicle', render: (d) => vehicleName(d.assignedVehicleId) },
    { key: 'status', label: 'Status', render: (d) => <StatusBadge status={d.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (d) => (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Link component={RouterLink} to={`/admin/drivers/${d.id}`} underline="none" color="secondary" fontWeight={600}>
            View
          </Link>
          <Link component={RouterLink} to={`/admin/drivers/${d.id}/edit`} underline="none" color="secondary" fontWeight={600}>
            Edit
          </Link>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader description="Manage driver profiles, licence details, and operational availability." />

      <StatCardRow>
        <StatCard label="Total drivers" value={total} />
        <StatCard label="Active" value={active} />
        <StatCard label="Inactive" value={inactive} />
        <StatCard label="Licence expiring" value={expiring} note={`Within ${LICENCE_EXPIRY_WARNING_DAYS} days`} />
      </StatCardRow>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h6" fontWeight={700}>Driver directory</Typography>
        <Button variant="contained" onClick={() => navigate('/admin/drivers/new')}>
          + Add driver
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search name, ID or licence"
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
          {DRIVER_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Box>

      <DataTable columns={columns} rows={rows} emptyText="No drivers match your search" />
    </Box>
  );
}
