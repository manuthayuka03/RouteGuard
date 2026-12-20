import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';

import StatusBadge from '../../../components/StatusBadge';
import { getAlertById } from '../services/alertService';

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

// One label + value. If the value is empty we show "Not available".
function Field({ label, value, children }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Box sx={{ fontSize: 14, fontWeight: 500, mt: 0.25 }}>
        {children ?? value ?? 'Not available'}
      </Box>
    </Box>
  );
}

// A white card with a title.
function Section({ title, children }) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5 }}>
      <Typography fontWeight={700} sx={{ mb: 2 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

// Simple drawing (not a real map): blue line = authorized route,
// red dot = where the vehicle actually is.
function SchematicMap({ distance, vehicle }) {
  return (
    <Box sx={{ border: '1px solid #E2E8F0', borderRadius: 1, bgcolor: '#F8FAFC', p: 1 }}>
      <Typography variant="caption" color="text.secondary">
        Schematic map · Not to scale
      </Typography>
      <svg viewBox="0 0 700 220" width="100%" role="img" aria-label="Schematic route map">
        <polyline
          points="40,150 160,150 220,100 420,100 480,100 540,60 660,60"
          fill="none"
          stroke="#2563EB"
          strokeWidth="4"
        />
        <circle cx="350" cy="100" r="6" fill="#fff" stroke="#2563EB" strokeWidth="3" />
        <line x1="350" y1="106" x2="350" y2="160" stroke="#DC2626" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx="350" cy="165" r="6" fill="#DC2626" />
        <text x="362" y="138" fontSize="13" fill="#DC2626">
          {distance} meters
        </text>
        <text x="372" y="172" fontSize="13" fill="#142B4A" fontWeight="600">
          {vehicle}
        </text>
      </svg>
    </Box>
  );
}

export default function AlertDetails() {
  const { alertId } = useParams();
  const navigate = useNavigate();

  const [alertData, setAlertData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getAlertById(alertId)
      .then((data) => {
        setAlertData(data);
        setError('');
      })
      .catch((err) =>
        setError(
          err.response?.status === 404
            ? `Alert ${alertId} was not found.`
            : 'Could not load this alert. Check that "npm run mock" is running.'
        )
      )
      .finally(() => setLoading(false));
  }, [alertId]);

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
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button variant="outlined" onClick={() => navigate('/officer/alert-centre')}>
          Back to Alerts
        </Button>
      </Box>
    );
  }

  const vehicleNumber = alertData.vehicle?.registrationNumber ?? alertData.vehicleId;
  const hasDistance = alertData.deviationDistanceM != null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Alert Centre / Alert Details
        </Typography>
        <Typography variant="h6" fontWeight={700}>
          Alert Details
        </Typography>
      </Box>

      <Section title="Alert Summary">
        <Box sx={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Field label="Alert ID" value={alertData.id} />
          <Field label="Severity">
            <StatusBadge status={alertData.severity} />
          </Field>
          <Field label="Status">
            <StatusBadge status={alertData.status} />
          </Field>
          <Field label="Alert Type" value={alertData.type} />
          <Field label="Date and Time" value={formatDate(alertData.createdAt)} />
        </Box>
      </Section>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Section title="Vehicle Information">
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Field label="Vehicle Number" value={vehicleNumber} />
            <Field label="Driver Name" value={null} />
            <Field label="Vehicle Type" value={alertData.vehicle?.type} />
            <Field label="Assigned Route" value={null} />
          </Box>
        </Section>

        <Section title="Deviation Details">
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Field label="Authorized Route" value={null} />
            <Field label="Actual Vehicle Location" value={null} />
            <Field
              label="Deviation Distance"
              value={hasDistance ? `${alertData.deviationDistanceM} meters` : null}
            />
            <Field
              label="Maximum Allowed Distance"
              value={alertData.maxAllowedDistanceM != null ? `${alertData.maxAllowedDistanceM} meters` : null}
            />
            <Field label="Deviation Time" value={null} />
          </Box>
        </Section>
      </Box>

      <Section title="Location">
        {hasDistance ? (
          <SchematicMap distance={alertData.deviationDistanceM} vehicle={vehicleNumber} />
        ) : (
          <Typography color="text.secondary">
            Location data is not available for this alert type.
          </Typography>
        )}
      </Section>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
        <Button variant="outlined" onClick={() => navigate('/officer/alert-centre')}>
          Back to Alerts
        </Button>
        <Button
          variant="contained"
          onClick={() => navigate(`/officer/alert-centre/${alertData.id}/review`)}
        >
          Review Alert
        </Button>
      </Box>
    </Box>
  );
}