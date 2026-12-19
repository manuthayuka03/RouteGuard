import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';

import PageHeader from '../../../components/PageHeader';
import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';

const sampleAlerts = [
  { id: 'ALT-001', vehicle: 'WP-1234', type: 'Route Deviation', severity: 'Critical', createdAt: '2026-10-21T10:42:00', status: 'Resolved' },
  { id: 'ALT-002', vehicle: 'WP-9012', type: 'Route Deviation / Unexpected Stop', severity: 'Critical', createdAt: '2026-10-21T10:38:00', status: 'Open' },
  { id: 'ALT-003', vehicle: 'WP-5678', type: 'Delayed Departure', severity: 'High', createdAt: '2026-10-21T10:35:00', status: 'Open' },
  { id: 'ALT-004', vehicle: 'WP-9012', type: 'Speed Threshold', severity: 'Medium', createdAt: '2026-10-21T10:28:00', status: 'Open' },
  { id: 'ALT-005', vehicle: 'WP-5678', type: 'Load Weight Discrepancy', severity: 'Low', createdAt: '2026-10-21T10:15:00', status: 'Open' },
  { id: 'ALT-006', vehicle: 'WP-9012', type: 'Route Deviation', severity: 'Critical', createdAt: '2026-10-21T10:10:00', status: 'Open' },
  { id: 'ALT-007', vehicle: 'WP-1111', type: 'Geofence Exit', severity: 'High', createdAt: '2026-10-21T10:05:00', status: 'Open' },
];

const formatDate = (value) =>
  new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

export default function AlertCentre() {
  const [alerts] = useState(sampleAlerts);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [date, setDate] = useState('');

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSearch =
        alert.id.toLowerCase().includes(search.toLowerCase()) ||
        alert.vehicle.toLowerCase().includes(search.toLowerCase()) ||
        alert.type.toLowerCase().includes(search.toLowerCase());

      const matchesSeverity =
        severity === 'All' || alert.severity === severity;

      const matchesStatus =
        status === 'All' || alert.status === status;

      const matchesDate =
        !date || alert.createdAt.slice(0, 10) === date;

      return matchesSearch && matchesSeverity && matchesStatus && matchesDate;
    });
  }, [alerts, search, severity, status, date]);

  const countBySeverity = (level) =>
    alerts.filter((alert) => alert.severity === level && alert.status === 'Open').length;

  const columns = [
    { key: 'id', label: 'Alert ID' },
    { key: 'vehicle', label: 'Vehicle' },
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
  sx={{
    color: '#2860E8',
    backgroundColor: '#FFFFFF',
    textTransform: 'none',
    fontWeight: 600,
  }}
  onClick={() => alert(`Selected incident: ${row.id}`)}
>
          View
        </Button>
      ),
    },
  ];

  return (
    <Box>

      <StatCardRow>
        <StatCard label="Critical Alerts" value={countBySeverity('Critical')} note="Immediate attention" />
        <StatCard label="High Alerts" value={countBySeverity('High')} note="Requires review" />
        <StatCard label="Medium Alerts" value={countBySeverity('Medium')} note="Monitoring required" />
        <StatCard label="Low Alerts" value={countBySeverity('Low')} note="Routine follow-up" />
      </StatCardRow>

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          flexWrap: 'wrap',
          mb: 2,
          alignItems: 'center',
        }}
      >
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
          InputLabelProps={{ shrink: true }}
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