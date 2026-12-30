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
import { ROUTE_STATUSES, getRoutes } from '../services/routeService';

export default function RoutesPage() {
  const navigate = useNavigate();
  const [routes, setRoutes] = useState(null);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    getRoutes()
      .then(setRoutes)
      .catch(setError);
  }, []);

  if (error) {
    return (
      <Alert severity="error">
        Could not load routes. Is the mock server running? (npm run mock inside the web folder)
      </Alert>
    );
  }
  if (!routes) return <CircularProgress />;

  const total = routes.length;
  const active = routes.filter((r) => r.status === 'Active').length;
  const draft = routes.filter((r) => r.status === 'Draft').length;
  const inactive = routes.filter((r) => r.status === 'Inactive').length;

  const text = search.trim().toLowerCase();
  const rows = routes.filter((r) => {
    const checkpointMatch = (r.checkpoints ?? []).some((cp) =>
      cp.name.toLowerCase().includes(text),
    );
    const matchesText =
      !text ||
      r.id.toLowerCase().includes(text) ||
      r.origin.toLowerCase().includes(text) ||
      r.destination.toLowerCase().includes(text) ||
      checkpointMatch;
    const matchesStatus = status === 'All' || r.status === status;
    return matchesText && matchesStatus;
  });

  const columns = [
    { key: 'id', label: 'Route ID' },
    {
      key: 'corridor',
      label: 'Origin → Destination',
      render: (r) => (
        <Typography fontWeight={600} variant="body2">
          {r.origin} → {r.destination}
        </Typography>
      ),
    },
    {
      key: 'window',
      label: 'Time window',
      render: (r) => `${r.windowStart} – ${r.windowEnd}`,
    },
    {
      key: 'checkpoints',
      label: 'Checkpoints',
      render: (r) => (r.checkpoints ?? []).length,
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Link component={RouterLink} to={`/admin/routes/${r.id}`} underline="none" color="secondary" fontWeight={600}>
            View
          </Link>
          <Link component={RouterLink} to={`/admin/routes/${r.id}/edit`} underline="none" color="secondary" fontWeight={600}>
            Edit
          </Link>
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader description="Define authorized travel corridors, permitted operating windows, and route checkpoints." />

      <StatCardRow>
        <StatCard label="Total routes" value={total} />
        <StatCard label="Active" value={active} />
        <StatCard label="Draft" value={draft} />
        <StatCard label="Inactive" value={inactive} />
      </StatCardRow>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 2, flexWrap: 'wrap' }}>
        <Typography variant="h6" fontWeight={700}>Route directory</Typography>
        <Button variant="contained" onClick={() => navigate('/admin/routes/new')}>
          + Add route
        </Button>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search route ID, origin, destination or checkpoint"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 320, bgcolor: '#fff' }}
        />
        <TextField
          select
          size="small"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ minWidth: 160, bgcolor: '#fff' }}
        >
          <MenuItem value="All">All statuses</MenuItem>
          {ROUTE_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          ))}
        </TextField>
      </Box>

      <DataTable columns={columns} rows={rows} emptyText="No routes match your search" />
    </Box>
  );
}
