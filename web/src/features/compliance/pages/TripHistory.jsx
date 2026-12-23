import DownloadIcon from '@mui/icons-material/Download';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';

import StatCard, { StatCardRow } from '../../../components/StatCard';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import { colors } from '../../../theme';
import { getAlerts } from '../services/alertService';
import {
  arrivalDelayMinutes,
  durationMinutes,
  getTrips,
} from '../services/tripService';

// SAMPLE DATA: trips come from the temporary "tripReports" collection.

// Filters start like the design: 19 Oct - 20 Oct 2026, Completed trips.
const DEFAULT_FILTERS = {
  from: '2026-10-19',
  to: '2026-10-20',
  vehicle: 'All',
  driver: 'All',
  route: 'All',
  status: 'Completed',
  compliance: 'All',
};

const EMPTY_FILTERS = {
  from: '',
  to: '',
  vehicle: 'All',
  driver: 'All',
  route: 'All',
  status: 'All',
  compliance: 'All',
};

// 11:25 AM
const formatTime = (value) =>
  new Date(value)
    .toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true })
    .replace('am', 'AM')
    .replace('pm', 'PM');

// 20 Oct 2026
const formatDay = (value) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

// 3h 45m
const formatDuration = (minutes) =>
  minutes == null ? 'Not available' : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

const vehicleLabel = (trip) => trip.vehicle?.registrationNumber ?? trip.vehicleId;

// "On time" when the trip arrived on or before the expected time.
const arrivalLabel = (trip) => {
  const delay = arrivalDelayMinutes(trip);
  if (delay == null) return 'Not arrived';
  return delay > 0 ? `+${delay} min` : 'On time';
};

const isDelayed = (trip) => (arrivalDelayMinutes(trip) ?? 0) > 0;
const isException = (trip) => isDelayed(trip) || trip.compliance === 'Deviation';

// Downloads rows as a CSV file.
function downloadCsv(fileName, header, rows) {
  const lines = rows.map((row) =>
    row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(',')
  );
  const csv = [header.join(','), ...lines].join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export default function TripHistory() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // "draft" = what the officer is choosing. "applied" = what the table uses.
  const [draft, setDraft] = useState(DEFAULT_FILTERS);
  const [applied, setApplied] = useState(DEFAULT_FILTERS);

  // Which report window is open: 'activity', 'exception' or null.
  const [openReport, setOpenReport] = useState(null);

  useEffect(() => {
    Promise.all([getTrips(), getAlerts()])
      .then(([tripData, alertData]) => {
        setTrips(tripData);
        setAlerts(alertData);
      })
      .catch(() =>
        setError('Could not load trips. Check that "npm run mock" is running.')
      )
      .finally(() => setLoading(false));
  }, []);

  // Dropdown choices come from the data.
  const vehicleOptions = useMemo(
    () => [...new Map(trips.map((t) => [t.vehicleId, vehicleLabel(t)])).entries()],
    [trips]
  );
  const driverOptions = useMemo(() => [...new Set(trips.map((t) => t.driverName))], [trips]);
  const routeOptions = useMemo(() => [...new Set(trips.map((t) => t.routeName))], [trips]);

  const filteredTrips = useMemo(
    () =>
      trips.filter((t) => {
        if (applied.from && t.tripDate < applied.from) return false;
        if (applied.to && t.tripDate > applied.to) return false;
        if (applied.vehicle !== 'All' && t.vehicleId !== applied.vehicle) return false;
        if (applied.driver !== 'All' && t.driverName !== applied.driver) return false;
        if (applied.route !== 'All' && t.routeName !== applied.route) return false;
        if (applied.status !== 'All' && t.status !== applied.status) return false;
        if (applied.compliance !== 'All' && t.compliance !== applied.compliance) return false;
        return true;
      }),
    [trips, applied]
  );

  // Numbers for the 4 cards. All are calculated, none typed by hand.
  const total = filteredTrips.length;
  const completed = filteredTrips.filter((t) => t.status === 'Completed').length;
  const compliant = filteredTrips.filter((t) => t.compliance === 'Compliant').length;
  const onTime = filteredTrips.filter((t) => !isDelayed(t)).length;
  const exceptionTrips = filteredTrips.filter(isException);
  const delayedCount = exceptionTrips.filter(isDelayed).length;
  const deviatedCount = exceptionTrips.filter((t) => t.compliance === 'Deviation').length;
  const percent = (part) => (total === 0 ? '0%' : `${((part / total) * 100).toFixed(1)}%`);

  const alertCount = (tripId) => alerts.filter((a) => a.tripId === tripId).length;

  const setField = (key) => (e) => setDraft({ ...draft, [key]: e.target.value });

  // Report content (uses the same filtered trips as the table).
  const activityRows = filteredTrips;
  const exceptionRows = exceptionTrips;

  const exportActivity = () =>
    downloadCsv(
      'trip-activity-report.csv',
      ['Trip', 'Date', 'Vehicle', 'Driver', 'Route', 'Start', 'Arrival', 'Duration', 'Distance (km)', 'Status', 'Compliance'],
      activityRows.map((t) => [
        t.id, t.tripDate, vehicleLabel(t), t.driverName, t.routeName,
        formatTime(t.startTime), t.actualArrival ? formatTime(t.actualArrival) : '',
        formatDuration(durationMinutes(t)), t.distanceKm, t.status, t.compliance,
      ])
    );

  const exportException = () =>
    downloadCsv(
      'exception-compliance-report.csv',
      ['Trip', 'Date', 'Vehicle', 'Driver', 'Route', 'Arrival', 'Compliance', 'Related alerts'],
      exceptionRows.map((t) => [
        t.id, t.tripDate, vehicleLabel(t), t.driverName, t.routeName,
        arrivalLabel(t), t.compliance, alertCount(t.id),
      ])
    );

  const tripColumns = [
    {
      key: 'trip',
      label: 'Trip / date',
      render: (t) => (
        <Box>
          <Typography variant="body2" fontWeight={700}>{t.id}</Typography>
          <Typography variant="caption" color="text.secondary">{formatDay(t.tripDate)}</Typography>
        </Box>
      ),
    },
    {
      key: 'vehicle',
      label: 'Vehicle / driver',
      render: (t) => (
        <Box>
          <Typography variant="body2" fontWeight={700}>{vehicleLabel(t)}</Typography>
          <Typography variant="caption" color="text.secondary">{t.driverName}</Typography>
        </Box>
      ),
    },
    { key: 'routeName', label: 'Route' },
    {
      key: 'times',
      label: 'Start – actual arrival',
      render: (t) =>
        `${formatTime(t.startTime)} – ${t.actualArrival ? formatTime(t.actualArrival) : '—'}`,
    },
    { key: 'status', label: 'Status', render: (t) => <StatusBadge status={t.status} /> },
    { key: 'compliance', label: 'Compliance', render: (t) => <StatusBadge status={t.compliance} /> },
    {
      key: 'arrival',
      label: 'Arrival',
      render: (t) => (
        <Typography
          variant="body2"
          sx={{ color: isDelayed(t) ? colors.warning.text : 'text.secondary', fontWeight: 600 }}
        >
          {arrivalLabel(t)}
        </Typography>
      ),
    },
    {
      key: 'action',
      label: 'Action',
      render: (t) => (
        <Button
          size="small"
          sx={{ color: '#2860E8', fontWeight: 600 }}
          onClick={() => navigate(`/officer/reports/${t.id}`)}
        >
          View
        </Button>
      ),
    },
  ];

  // Columns shown inside the two report windows.
  const activityColumns = [
    { key: 'id', label: 'Trip' },
    { key: 'tripDate', label: 'Date' },
    { key: 'vehicle', label: 'Vehicle', render: (t) => vehicleLabel(t) },
    { key: 'driverName', label: 'Driver' },
    { key: 'routeName', label: 'Route' },
    { key: 'duration', label: 'Duration', render: (t) => formatDuration(durationMinutes(t)) },
    { key: 'distanceKm', label: 'Distance', render: (t) => `${t.distanceKm} km` },
    { key: 'compliance', label: 'Compliance', render: (t) => <StatusBadge status={t.compliance} /> },
  ];
  const exceptionColumns = [
    { key: 'id', label: 'Trip' },
    { key: 'vehicle', label: 'Vehicle', render: (t) => vehicleLabel(t) },
    { key: 'routeName', label: 'Route' },
    { key: 'arrival', label: 'Arrival', render: (t) => arrivalLabel(t) },
    { key: 'compliance', label: 'Compliance', render: (t) => <StatusBadge status={t.compliance} /> },
    { key: 'alerts', label: 'Related alerts', render: (t) => alertCount(t.id) },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }
  if (error) return <Alert severity="error">{error}</Alert>;

  const scopeText =
    applied.from || applied.to
      ? `${applied.from || '…'} to ${applied.to || '…'}`
      : 'All dates';

  const selectField = (label, key, options, allLabel) => (
    <TextField
      select
      size="small"
      label={label}
      value={draft[key]}
      onChange={setField(key)}
      sx={{ minWidth: 150 }}
    >
      <MenuItem value="All">{allLabel}</MenuItem>
      {options.map(([value, text]) => (
        <MenuItem key={value} value={value}>{text}</MenuItem>
      ))}
    </TextField>
  );

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Review completed trips and export transport compliance reports.
      </Typography>

      {/* Filters */}
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center' }}>
          <TextField
            type="date" size="small" label="From" value={draft.from}
            onChange={setField('from')} slotProps={{ inputLabel: { shrink: true } }}
          />
          <TextField
            type="date" size="small" label="To" value={draft.to}
            onChange={setField('to')} slotProps={{ inputLabel: { shrink: true } }}
          />
          {selectField('Vehicle', 'vehicle', vehicleOptions, 'All vehicles')}
          {selectField('Driver', 'driver', driverOptions.map((d) => [d, d]), 'All drivers')}
          {selectField('Route', 'route', routeOptions.map((r) => [r, r]), 'All routes')}
          {selectField(
            'Trip status', 'status',
            ['Completed', 'In Progress', 'Delayed'].map((s) => [s, s]), 'All statuses'
          )}
          {selectField(
            'Compliance', 'compliance',
            ['Compliant', 'Deviation'].map((s) => [s, s]), 'All'
          )}
          <Button variant="contained" onClick={() => setApplied(draft)}>
            Apply filters
          </Button>
          <Button
            variant="text"
            onClick={() => {
              setDraft(EMPTY_FILTERS);
              setApplied(EMPTY_FILTERS);
            }}
          >
            Clear
          </Button>
        </Box>
      </Paper>

      {/* Stat cards */}
      <StatCardRow>
        <StatCard label="Completed trips" value={completed} note={`${total} trips in this filter`} />
        <StatCard
          label="Route compliance"
          value={percent(compliant)}
          color={colors.success.text}
          note={`${compliant} of ${total} trips compliant`}
        />
        <StatCard
          label="On-time arrivals"
          value={percent(onTime)}
          color={colors.info.text}
          note={`${onTime} of ${total} arrived by scheduled time`}
        />
        <StatCard
          label="Trips with exceptions"
          value={exceptionTrips.length}
          color={colors.warning.text}
          note={`${delayedCount} delayed · ${deviatedCount} deviated`}
        />
      </StatCardRow>

      {/* Trip history */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6" fontWeight={700}>Trip history</Typography>
          <Typography variant="caption" color="text.secondary">{scopeText}</Typography>
        </Box>
        <DataTable columns={tripColumns} rows={filteredTrips} emptyText="No trips found." />
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
          Showing {filteredTrips.length} of {trips.length} trips · Sorted newest first
        </Typography>
      </Paper>

      {/* Report summaries */}
      <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>Report summaries</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography fontWeight={700}>Trip Activity Report</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
            Complete details of all trips, including vehicle and driver information,
            routes, arrival times, trip duration and compliance status.
          </Typography>
          <Typography variant="caption" color="text.secondary">Trips included: {activityRows.length}</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Button variant="outlined" size="small" onClick={() => setOpenReport('activity')}>
              View Report
            </Button>
            <Button
              variant="outlined" size="small" startIcon={<DownloadIcon />}
              disabled={activityRows.length === 0} onClick={exportActivity}
            >
              Export CSV
            </Button>
          </Box>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2.5 }}>
          <Typography fontWeight={700}>Exception &amp; Compliance Report</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ my: 1 }}>
            Trips with unusual events and compliance issues, including route
            deviations, delays and related alerts.
          </Typography>
          <Typography variant="caption" color="text.secondary">Trips included: {exceptionRows.length}</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            <Button variant="outlined" size="small" onClick={() => setOpenReport('exception')}>
              View Report
            </Button>
            <Button
              variant="outlined" size="small" startIcon={<DownloadIcon />}
              disabled={exceptionRows.length === 0} onClick={exportException}
            >
              Export CSV
            </Button>
          </Box>
        </Paper>
      </Box>

      {/* Report window */}
      <Dialog open={openReport !== null} onClose={() => setOpenReport(null)} maxWidth="lg" fullWidth>
        <DialogTitle>
          {openReport === 'activity' ? 'Trip Activity Report' : 'Exception & Compliance Report'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
            Date range: {scopeText} · uses the filters you applied
          </Typography>
          <DataTable
            columns={openReport === 'activity' ? activityColumns : exceptionColumns}
            rows={openReport === 'activity' ? activityRows : exceptionRows}
            emptyText="No trips in this report."
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenReport(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}