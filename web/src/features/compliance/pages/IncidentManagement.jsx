import DownloadIcon from '@mui/icons-material/Download';
import { useMemo, useState } from 'react';
import {
  Box,
  Button,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';

import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';

const sampleIncidents = [
  { id: 'INC-001', vehicle: 'WP-1234', type: 'Route deviation', severity: 'Critical', assignedOfficer: 'D. Jayasinghe', status: 'Open', updatedAt: '2026-10-21T10:44:00' },
  { id: 'INC-002', vehicle: 'WP-5678', type: 'Unexpected stop', severity: 'Medium', assignedOfficer: 'S. Dissanayake', status: 'Reviewing', updatedAt: '2026-10-21T10:40:00' },
  { id: 'INC-003', vehicle: 'WP-9012', type: 'Trip delay', severity: 'High', assignedOfficer: 'R. Senanayake', status: 'Open', updatedAt: '2026-10-21T10:39:00' },
  { id: 'INC-004', vehicle: 'WP-5678', type: 'Trip delay', severity: 'Low', assignedOfficer: 'S. Dissanayake', status: 'Resolved', updatedAt: '2026-10-20T16:20:00' },
  { id: 'INC-005', vehicle: 'WP-3456', type: 'Unexpected stop', severity: 'Medium', assignedOfficer: 'D. Jayasinghe', status: 'Reviewing', updatedAt: '2026-10-21T10:35:00' },
  { id: 'INC-006', vehicle: 'WP-6789', type: 'Route deviation', severity: 'High', assignedOfficer: 'R. Senanayake', status: 'Open', updatedAt: '2026-10-21T10:28:00' },
  { id: 'INC-007', vehicle: 'WP-2345', type: 'Trip delay', severity: 'Low', assignedOfficer: 'S. Dissanayake', status: 'Resolved', updatedAt: '2026-10-20T15:50:00' },
];

const formatDate = (value) =>
  new Date(value).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).replace(',', ' · ');

export default function IncidentManagement() {
  const [incidents] = useState(sampleIncidents);
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [officer, setOfficer] = useState('All');

  const filteredIncidents = useMemo(() => {
    return incidents.filter((incident) => {
      const matchesSearch =
        incident.id.toLowerCase().includes(search.toLowerCase()) ||
        incident.vehicle.toLowerCase().includes(search.toLowerCase());

      const matchesSeverity =
        severity === 'All' || incident.severity === severity;

      const matchesStatus =
        status === 'All' || incident.status === status;

      const matchesOfficer =
        officer === 'All' || incident.assignedOfficer === officer;

      return (
        matchesSearch &&
        matchesSeverity &&
        matchesStatus &&
        matchesOfficer
      );
    });
  }, [incidents, search, severity, status, officer]);

  const countByStatus = (value) =>
    incidents.filter((incident) => incident.status === value).length;

  const columns = [
    { key: 'id', label: 'Incident ID' },
    { key: 'vehicle', label: 'Vehicle' },
    { key: 'type', label: 'Incident type' },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => <StatusBadge status={row.severity} />,
    },
    { key: 'assignedOfficer', label: 'Assigned officer' },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'updatedAt',
      label: 'Last updated',
      render: (row) => formatDate(row.updatedAt),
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
      {/* Page description and export button */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 2,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Review transport incidents, coordinate officers and record case outcomes.
        </Typography>

        <Button
  variant="outlined"
  size="small"
  startIcon={<DownloadIcon />}
  sx={{
    color: '#2860E8',
    borderColor: '#DCE5F2',
    backgroundColor: '#FFFFFF',
    textTransform: 'none',
    fontWeight: 600,
    borderRadius: 1.5,
    px: 2,
    '&:hover': {
      backgroundColor: '#F5F8FF',
      borderColor: '#2860E8',
    },
  }}
>
  Export incident log
</Button>
      </Box>

      {/* Summary cards */}
      <StatCardRow>
        <StatCard
          label="Total incidents"
          value={incidents.length}
          note="5 current cases · 2 historical cases"
        />
        <StatCard
          label="Open"
          value={countByStatus('Open')}
          note="1 critical · 2 high priority"
        />
        <StatCard
          label="Reviewing"
          value={countByStatus('Reviewing')}
          note="Assigned for officer assessment"
        />
        <StatCard
          label="Resolved"
          value={countByStatus('Resolved')}
          note="Resolution recorded"
        />
      </StatCardRow>

      {/* Incident register */}
      <Box
        sx={{
          border: '1px solid #E2E8F0',
          borderRadius: 2,
          backgroundColor: '#FFFFFF',
          p: 2,
        }}
      >
        <Typography
          variant="h6"
          fontWeight={700}
          sx={{ mb: 2, color: '#193454' }}
        >
          Incident register
        </Typography>

        {/* Search and filters */}
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            flexWrap: 'wrap',
            mb: 2,
          }}
        >
          <TextField
            size="small"
            placeholder="Search ID or vehicle..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ minWidth: 200, flex: 1 }}
          />

          <TextField
            select
            size="small"
            value={severity}
            onChange={(e) => setSeverity(e.target.value)}
            sx={{ minWidth: 140 }}
          >
            {['All', 'Critical', 'High', 'Medium', 'Low'].map((item) => (
              <MenuItem key={item} value={item}>
                {item === 'All' ? 'All severities' : item}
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
            {['All', 'Open', 'Reviewing', 'Resolved'].map((item) => (
              <MenuItem key={item} value={item}>
                {item === 'All' ? 'All statuses' : item}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            size="small"
            value={officer}
            onChange={(e) => setOfficer(e.target.value)}
            sx={{ minWidth: 150 }}
          >
            {[
              'All',
              'D. Jayasinghe',
              'S. Dissanayake',
              'R. Senanayake',
            ].map((item) => (
              <MenuItem key={item} value={item}>
                {item === 'All' ? 'All officers' : item}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="text"
            onClick={() => {
              setSearch('');
              setSeverity('All');
              setStatus('All');
              setOfficer('All');
            }}
          >
            Clear
          </Button>
        </Box>

        <DataTable
          columns={columns}
          rows={filteredIncidents}
          emptyText="No incidents found."
        />

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: 'block', mt: 2 }}
        >
          Showing {filteredIncidents.length} of {incidents.length} incidents · All dates
        </Typography>
      </Box>
    </Box>
  );
}
