import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';

import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import { colors } from '../../../theme';
import { getAlerts } from '../services/alertService';

// Shows the date like: 21 Oct 2026, 10:42 AM
const formatDate = (value) =>
  new Date(value)
    .toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .replace('am', 'AM')
    .replace('pm', 'PM');

// The vehicle number comes from the vehicles data (Member 2).
// If that vehicle is not there yet, we show the vehicle id instead.
const vehicleLabel = (alertRow) =>
  alertRow.vehicle?.registrationNumber ?? alertRow.vehicleId;

export default function AlertCentre() {
  const navigate = useNavigate();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [date, setDate] = useState('');

  // Load alerts once, when the page opens.
  useEffect(() => {
    getAlerts()
      .then((data) => setAlerts(data))
      .catch(() =>
        setError('Could not load alerts. Check that "npm run mock" is running.')
      )
      .finally(() => setLoading(false));
  }, []);

  const filteredAlerts = useMemo(() => {
    const text = search.toLowerCase();
    return alerts.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(text) ||
        String(vehicleLabel(item)).toLowerCase().includes(text) ||
        item.type.toLowerCase().includes(text);
      const matchesSeverity = severity === 'All' || item.severity === severity;
      const matchesStatus = status === 'All' || item.status === status;
      const matchesDate = !date || item.createdAt.slice(0, 10) === date;
      return matchesSearch && matchesSeverity && matchesStatus && matchesDate;
    });
  }, [alerts, search, severity, status, date]);

  // Cards count only alerts that are still Open.
  const countBySeverity = (level) =>
    alerts.filter((item) => item.severity === level && item.status === 'Open').length;

  const columns = [
    { key: 'id', label: 'Alert ID' },
    { key: 'vehicle', label: 'Vehicle', render: (row) => vehicleLabel(row) },
    { key: 'type', label: 'Alert Type' },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => <StatusBadge status={row.severity} />,
    },
    {
      key: 'createdAt',
      label: 'Date / Time',
      render: (row) => formatDate(row.createdAt),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'action',
      label: 'Action',
      render: (row) => (
        <Button
          size="small"
          sx={{ color: '#2860E8', fontWeight: 600 }}
          onClick={() => navigate(`/officer/alert-centre/${row.id}`)}
        >
          View
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <Box>
      <StatCardRow>
        <StatCard
          label="Critical Alerts"
          value={countBySeverity('Critical')}
          note="High-priority incidents"
          color={colors.error.text}
        />
        <StatCard
          label="High Alerts"
          value={countBySeverity('High')}
          note="Requires immediate review"
          color="#F59E0B"
        />
        <StatCard
          label="Medium Alerts"
          value={countBySeverity('Medium')}
          note="Monitoring required"
          color={colors.warning.text}
        />
        <StatCard
          label="Low Alerts"
          value={countBySeverity('Low')}
          note="Routine follow-up"
          color={colors.success.text}
        />
      </StatCardRow>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2, alignItems: 'center' }}>
        <TextField
          size="small"
          placeholder="Search alerts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 220 }}
        />

        <TextField
          select
          size="small"
          value={severity}
          onChange={(e) => setSeverity(e.target.value)}
          sx={{ minWidth: 150 }}
        >
          {['All', 'Critical', 'High', 'Medium', 'Low'].map((item) => (
            <MenuItem key={item} value={item}>
              {item === 'All' ? 'All Severities' : item}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          size="small"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          sx={{ minWidth: 140 }}
        >
          {['All', 'Open', 'Resolved'].map((item) => (
            <MenuItem key={item} value={item}>
              {item === 'All' ? 'All Statuses' : item}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          type="date"
          size="small"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />

        <Button
          variant="text"
          onClick={() => {
            setSearch('');
            setSeverity('All');
            setStatus('All');
            setDate('');
          }}
        >
          Clear filters
        </Button>
      </Box>

      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
        Showing {filteredAlerts.length} of {alerts.length} alerts
      </Typography>

      <DataTable columns={columns} rows={filteredAlerts} emptyText="No alerts found." />
    </Box>
  );
}