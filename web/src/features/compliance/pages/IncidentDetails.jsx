import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, Paper, Typography } from '@mui/material';

import StatusBadge from '../../../components/StatusBadge';
import { getIncidentById } from '../services/incidentService';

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

// One label + value. Empty values show "Not available".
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

export default function IncidentDetails() {
  const { incidentId } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

    useEffect(() => {
    getIncidentById(incidentId)
      .then((data) => {
        setIncident(data);
        setError('');
      })
      .catch((err) =>
        setError(
          err.response?.status === 404
            ? `Incident ${incidentId} was not found.`
            : 'Could not load this incident. Check that "npm run mock" is running.'
        )
      )
      .finally(() => setLoading(false));
  }, [incidentId]);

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
        <Button variant="outlined" onClick={() => navigate('/officer/incidents')}>
          Back to Incidents
        </Button>
      </Box>
    );
  }

  const vehicleNumber = incident.vehicle?.registrationNumber ?? incident.vehicleId;
  const relatedAlert = incident.alert;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Incident Management / Incident Details
        </Typography>
        <Typography variant="h6" fontWeight={700}>
          Incident Details
        </Typography>
      </Box>

      <Section title="Incident Summary">
        <Box sx={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Field label="Incident ID" value={incident.id} />
          <Field label="Severity">
            <StatusBadge status={incident.severity} />
          </Field>
          <Field label="Status">
            <StatusBadge status={incident.status} />
          </Field>
          <Field label="Incident Type" value={incident.type} />
          <Field label="Last Updated" value={formatDate(incident.updatedAt)} />
        </Box>
      </Section>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
        <Section title="Vehicle and Officer">
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <Field label="Vehicle Number" value={vehicleNumber} />
            <Field label="Vehicle Type" value={incident.vehicle?.type} />
            <Field label="Assigned Officer" value={incident.assignedOfficer ?? 'Unassigned'} />
            <Field label="Trip" value={relatedAlert?.tripId} />
          </Box>
        </Section>

        <Section title="Related Alert">
          {relatedAlert ? (
            <>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <Field label="Alert ID" value={relatedAlert.id} />
                <Field label="Alert Type" value={relatedAlert.type} />
                <Field label="Severity">
                  <StatusBadge status={relatedAlert.severity} />
                </Field>
                <Field label="Alert Status">
                  <StatusBadge status={relatedAlert.status} />
                </Field>
              </Box>
              <Button
                size="small"
                sx={{ mt: 2, fontWeight: 600 }}
                onClick={() => navigate(`/officer/alert-centre/${relatedAlert.id}`)}
              >
                View Alert
              </Button>
            </>
          ) : (
            <Typography color="text.secondary">No related alert found.</Typography>
          )}
        </Section>
      </Box>

      <Section title="Investigation">
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
          <Field label="Investigation Findings" value={incident.findings} />
          <Field label="Actions Taken" value={incident.actionsTaken} />
          <Field
            label="Resolution Date"
            value={incident.resolvedAt ? formatDate(incident.resolvedAt) : null}
          />
        </Box>
      </Section>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
        <Button variant="outlined" onClick={() => navigate('/officer/incidents')}>
          Back to Incidents
        </Button>
        <Button
          variant="contained"
          onClick={() => navigate(`/officer/incidents/${incident.id}/manage`)}
        >
          Manage Incident
        </Button>
      </Box>
    </Box>
  );
}