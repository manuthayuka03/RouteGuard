import DownloadIcon from '@mui/icons-material/Download';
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
import { getIncidents, OFFICERS } from '../services/incidentService';

// Shows the date like: 21 Oct · 10:44 am
const formatDate = (value) =>
  new Date(value)
    .toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .replace(',', ' ·');

// The plate number comes from the vehicles data (Member 2).
// If that vehicle is not there yet, we show the vehicle id.
const vehicleLabel = (row) => row.vehicle?.registrationNumber ?? row.vehicleId;

// Not assigned yet = null in the data.
const officerLabel = (row) => row.assignedOfficer ?? 'Unassigned';

export default function IncidentManagement() {
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('All');
  const [status, setStatus] = useState('All');
  const [officer, setOfficer] = useState('All');

  // Load incidents once, when the page opens.
  useEffect(() => {
    getIncidents()
      .then((data) => setIncidents(data))
      .catch(() =>
        setError('Could not load incidents. Check that "npm run mock" is running.')
      )
      .finally(() => setLoading(false));
  }, []);

  const filteredIncidents = useMemo(() => {
    const text = search.toLowerCase();
    return incidents.filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(text) ||
        String(vehicleLabel(item)).toLowerCase().includes(text);
      const matchesSeverity = severity === 'All' || item.severity === severity;
      const matchesStatus = status === 'All' || item.status === status;
      const matchesOfficer = officer === 'All' || officerLabel(item) === officer;
      return matchesSearch && matchesSeverity && matchesStatus && matchesOfficer;
    });
  }, [incidents, search, severity, status, officer]);

  const countByStatus = (value) =>
    incidents.filter((item) => item.status === value).length;

  // Notes under the cards are calculated from the real data.
  const openIncidents = incidents.filter((item) => item.status === 'Open');
  const countOpenBySeverity = (level) =>
    openIncidents.filter((item) => item.severity === level).length;
  const currentCases = countByStatus('Open') + countByStatus('Reviewing');
  const historicalCases = countByStatus('Resolved');

  // Downloads the incidents you see in the table as a CSV file.
  const handleExport = () => {
    const header = ['Incident ID', 'Vehicle', 'Type', 'Severity', 'Assigned officer', 'Status', 'Last updated'];
    const lines = filteredIncidents.map((item) =>
      [item.id, vehicleLabel(item), item.type, item.severity, officerLabel(item), item.status, item.updatedAt]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...lines].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'incident-log.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    { key: 'id', label: 'Incident ID' },
    { key: 'vehicle', label: 'Vehicle', render: (row) => vehicleLabel(row) },
    { key: 'type', label: 'Incident type' },
    {
      key: 'severity',
      label: 'Severity',
      render: (row) => <StatusBadge status={row.severity} />,
    },
    {
      key: 'assignedOfficer',
      label: 'Assigned officer',
      render: (row) => officerLabel(row),
    },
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
          sx={{ color: '#2860E8', fontWeight: 600 }}
          onClick={() => navigate(`/officer/incidents/${row.id}`)}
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
          onClick={handleExport}
          disabled={filteredIncidents.length === 0}
          sx={{
            color: '#2860E8',
            borderColor: '#DCE5F2',
            backgroundColor: '#FFFFFF',
            fontWeight: 600,
            borderRadius: 1.5,
            px: 2,
            '&:hover': { backgroundColor: '#F5F8FF', borderColor: '#2860E8' },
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
          note={`${currentCases} current cases · ${historicalCases} historical cases`}
        />
        <StatCard
          label="Open"
          value={countByStatus('Open')}
          note={`${countOpenBySeverity('Critical')} critical · ${countOpenBySeverity('High')} high priority`}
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
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2, color: '#193454' }}>
          Incident register
        </Typography>

        {/* Search and filters */}
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', mb: 2 }}>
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
            {['All', ...OFFICERS, 'Unassigned'].map((item) => (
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

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Showing {filteredIncidents.length} of {incidents.length} incidents · All dates
        </Typography>
      </Box>
    </Box>
  );
}