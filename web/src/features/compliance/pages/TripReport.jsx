import DownloadIcon from '@mui/icons-material/Download';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';

import StatusBadge from '../../../components/StatusBadge';
import { colors } from '../../../theme';
import {
  arrivalDelayMinutes,
  durationMinutes,
  getTripAlerts,
  getTripById,
} from '../services/tripService';
import { getIncidents } from '../services/incidentService';

// SAMPLE DATA: trips come from the temporary "tripReports" collection.

const formatTime = (value) =>
  new Date(value)
    .toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: true })
    .replace('am', 'AM')
    .replace('pm', 'PM');

const formatDay = (value) =>
  new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

const formatDuration = (minutes) =>
  minutes == null ? 'Not available' : `${Math.floor(minutes / 60)}h ${minutes % 60}m`;

function Field({ label, value, children }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Box sx={{ fontSize: 14, fontWeight: 600, mt: 0.25 }}>
        {children ?? value ?? 'Not available'}
      </Box>
    </Box>
  );
}

function Section({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography fontWeight={700} sx={{ mb: 2 }}>{title}</Typography>
      {children}
    </Paper>
  );
}

function BigCard({ label, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, flex: 1, minWidth: 180 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h5" fontWeight={700}>{value}</Typography>
    </Paper>
  );
}

// Simple drawing (not a real map): stops spread evenly along a line.
function RouteMap({ stops }) {
  const left = 60;
  const right = 640;
  const step = stops.length > 1 ? (right - left) / (stops.length - 1) : 0;
  const points = stops.map((s, i) => ({
    name: s.name,
    x: left + i * step,
    y: 110 - Math.sin(i * 1.3) * 30,
  }));
  const line = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <Box sx={{ border: '1px solid #E2E8F0', borderRadius: 1, bgcolor: '#F8FAFC', p: 1 }}>
      <Typography variant="caption" color="text.secondary">
        Schematic map · Not to scale (sample route)
      </Typography>
      <svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Schematic route map">
        <polyline points={line} fill="none" stroke="#2563EB" strokeWidth="4" />
        {points.map((p) => (
          <g key={p.name}>
            <circle cx={p.x} cy={p.y} r="7" fill="#fff" stroke="#2563EB" strokeWidth="3" />
            <text x={p.x} y={p.y + 26} fontSize="12" textAnchor="middle" fill="#142B4A">
              {p.name}
            </text>
          </g>
        ))}
      </svg>
    </Box>
  );
}

export default function TripReport() {
  const { tripId } = useParams();
  const navigate = useNavigate();

  const [trip, setTrip] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    Promise.all([getTripById(tripId), getTripAlerts(tripId), getIncidents()])
      .then(([tripData, alertData, incidentData]) => {
        setTrip(tripData);
        setAlerts(alertData);
        // Incidents link to a trip through their alert.
        const alertIds = alertData.map((a) => a.id);
        setIncidents(incidentData.filter((i) => alertIds.includes(i.alertId)));
      })
      .catch((err) =>
        setError(
          err.response?.status === 404
            ? `Trip ${tripId} was not found.`
            : 'Could not load this trip. Check that "npm run mock" is running.'
        )
      )
      .finally(() => setLoading(false));
  }, [tripId]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>
        <Button variant="outlined" onClick={() => navigate('/officer/reports')}>
          Back to Trip History
        </Button>
      </Box>
    );
  }

  const vehicleNumber = trip.vehicle?.registrationNumber ?? trip.vehicleId;
  const delay = arrivalDelayMinutes(trip);
  const departure = trip.actualDeparture ?? trip.startTime;

  // Timeline: real checkpoints if the trip has them, otherwise start and arrival.
  const timeline =
    trip.checkpoints ??
    [
      { name: trip.origin, time: trip.startTime, event: 'Trip Started' },
      ...(trip.actualArrival
        ? [{ name: trip.destination, time: trip.actualArrival, event: `Arrived at ${trip.destination}` }]
        : []),
    ];
  const stops = trip.checkpoints ?? [{ name: trip.origin }, { name: trip.destination }];

  const delayText =
    delay == null
      ? 'Not available'
      : delay > 0
        ? `${delay} minutes late`
        : delay < 0
          ? `0 minutes (${Math.abs(delay)} minutes early)`
          : '0 minutes (on time)';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Trip History &amp; Reports / Individual Trip Report
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2, mt: 1 }}>
          <Box sx={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            <Field label="Trip ID" value={trip.id} />
            <Field label="Trip Date" value={formatDay(trip.tripDate)} />
            <Field label="Status"><StatusBadge status={trip.status} /></Field>
            <Field label="Compliance Status"><StatusBadge status={trip.compliance} /></Field>
          </Box>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate('/officer/reports')}
            >
              Back to Trip History
            </Button>
            <Button variant="contained" startIcon={<DownloadIcon />} onClick={() => window.print()}>
              Download Trip Report PDF
            </Button>
          </Box>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <BigCard label="Total Duration" value={formatDuration(durationMinutes(trip))} />
        <BigCard label="Departure" value={formatTime(departure)} />
        <BigCard label="Arrival" value={trip.actualArrival ? formatTime(trip.actualArrival) : 'Not arrived'} />
        <BigCard label="Total Distance" value={`${trip.distanceKm} km`} />
      </Box>

      <Section title="Vehicle & Driver Information">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
          <Field label="Vehicle Number" value={vehicleNumber} />
          <Field label="Vehicle Type" value={trip.vehicle?.type} />
          <Field label="Driver Name" value={trip.driverName} />
          <Field label="Assigned Route" value={trip.routeName} />
        </Box>
      </Section>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 2 }}>
        <Section title="Trip Route Information">
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mb: 2 }}>
            <Field label="Starting Location" value={trip.origin} />
            <Field label="Destination" value={trip.destination} />
          </Box>
          <RouteMap stops={stops} />
        </Section>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Section title="Trip Timeline">
            {timeline.map((item) => (
              <Box key={item.event} sx={{ display: 'flex', gap: 2, mb: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ minWidth: 70 }}>
                  {formatTime(item.time)}
                </Typography>
                <Typography variant="body2" fontWeight={600}>{item.event}</Typography>
              </Box>
            ))}
          </Section>

          <Section title="Related Alerts & Incidents">
            {alerts.length === 0 && incidents.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No alerts or incidents recorded.
              </Typography>
            ) : (
              <>
                {alerts.map((a) => (
                  <Box key={a.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Button size="small" onClick={() => navigate(`/officer/alert-centre/${a.id}`)}>
                      {a.id}
                    </Button>
                    <Typography variant="body2">{a.type}</Typography>
                    <StatusBadge status={a.severity} />
                  </Box>
                ))}
                {incidents.map((i) => (
                  <Box key={i.id} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Button size="small" onClick={() => navigate(`/officer/incidents/${i.id}`)}>
                      {i.id}
                    </Button>
                    <Typography variant="body2">{i.type}</Typography>
                    <StatusBadge status={i.status} />
                  </Box>
                ))}
              </>
            )}
          </Section>
        </Box>
      </Box>

      <Section title="Trip Performance & Compliance">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', md: 'repeat(4, 1fr)' }, gap: 2 }}>
          <Field label="Scheduled Departure" value={formatTime(trip.startTime)} />
          <Field label="Actual Departure" value={formatTime(departure)} />
          <Field label="Scheduled Arrival" value={formatTime(trip.expectedArrival)} />
          <Field label="Actual Arrival" value={trip.actualArrival ? formatTime(trip.actualArrival) : null} />
          <Field label="Arrival Delay">
            <Typography
              component="span"
              sx={{ fontWeight: 600, color: delay > 0 ? colors.warning.text : colors.success.text }}
            >
              {delayText}
            </Typography>
          </Field>
          <Field label="Route Compliance"><StatusBadge status={trip.compliance} /></Field>
          <Field label="Related Alerts" value={String(alerts.length)} />
          <Field label="Route Deviations" value={trip.compliance === 'Deviation' ? 'Yes' : 'None'} />
        </Box>
      </Section>
    </Box>
  );
}