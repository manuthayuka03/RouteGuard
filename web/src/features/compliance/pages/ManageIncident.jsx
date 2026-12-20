import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';

import StatusBadge from '../../../components/StatusBadge';
import {
  getIncidentById,
  updateIncident,
  resolveAlert,
  INCIDENT_STATUSES,
  OFFICERS,
} from '../services/incidentService';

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

export default function ManageIncident() {
  const { incidentId } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // The form
  const [assignedOfficer, setAssignedOfficer] = useState('Unassigned');
  const [status, setStatus] = useState('Open');
  const [findings, setFindings] = useState('');
  const [actionsTaken, setActionsTaken] = useState('');

  // Form messages
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    getIncidentById(incidentId)
      .then((data) => {
        setIncident(data);
        // Fill the form with what is already saved.
        setAssignedOfficer(data.assignedOfficer ?? 'Unassigned');
        setStatus(data.status);
        setFindings(data.findings ?? '');
        setActionsTaken(data.actionsTaken ?? '');
      })
      .catch((err) =>
        setLoadError(
          err.response?.status === 404
            ? `Incident ${incidentId} was not found.`
            : 'Could not load this incident. Check that "npm run mock" is running.'
        )
      )
      .finally(() => setLoading(false));
  }, [incidentId]);

  // Check the form. Returns true if everything is OK.
  const validate = () => {
    const found = {};
    if (status !== 'Open' && assignedOfficer === 'Unassigned') {
      found.assignedOfficer = 'Assign an officer before moving to Reviewing or Resolved.';
    }
    if (status === 'Resolved') {
      if (!findings.trim()) {
        found.findings = 'Findings are required before an incident can be Resolved.';
      }
      if (!actionsTaken.trim()) {
        found.actionsTaken = 'Actions taken are required before an incident can be Resolved.';
      }
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSave = async () => {
    if (saving) return; // stops a double click from saving twice
    if (!validate()) return;

    setSaving(true);
    setSaveError('');
    try {
      await updateIncident(incidentId, {
        assignedOfficer: assignedOfficer === 'Unassigned' ? null : assignedOfficer,
        status,
        findings: findings.trim() || null,
        actionsTaken: actionsTaken.trim() || null,
      });
      // A resolved incident also closes its alert, so they never disagree.
      if (status === 'Resolved' && incident.alertId) {
        await resolveAlert(incident.alertId);
      }
      navigate(`/officer/incidents/${incidentId}`);
    } catch {
      setSaveError('Could not save the incident. Check that "npm run mock" is running.');
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (loadError) {
    return (
      <Box>
        <Alert severity="error" sx={{ mb: 2 }}>
          {loadError}
        </Alert>
        <Button variant="outlined" onClick={() => navigate('/officer/incidents')}>
          Back to Incidents
        </Button>
      </Box>
    );
  }

  const vehicleNumber = incident.vehicle?.registrationNumber ?? incident.vehicleId;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Incident Management / Incident Details / Manage Incident
        </Typography>
        <Typography variant="h6" fontWeight={700}>
          Manage Incident
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography fontWeight={700} sx={{ mb: 2 }}>
          Incident Information
        </Typography>
        <Box sx={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Field label="Incident ID" value={incident.id} />
          <Field label="Vehicle Number" value={vehicleNumber} />
          <Field label="Incident Type" value={incident.type} />
          <Field label="Severity">
            <StatusBadge status={incident.severity} />
          </Field>
          <Field label="Related Alert" value={incident.alertId} />
          <Field label="Last Updated" value={formatDate(incident.updatedAt)} />
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography fontWeight={700} sx={{ mb: 2 }}>
          Investigation Details
        </Typography>

        {saveError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {saveError}
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
          <TextField
            select
            label="Assigned Officer"
            size="small"
            value={assignedOfficer}
            onChange={(e) => setAssignedOfficer(e.target.value)}
            error={Boolean(errors.assignedOfficer)}
            helperText={errors.assignedOfficer}
          >
            {['Unassigned', ...OFFICERS].map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            label="Incident Status"
            size="small"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {INCIDENT_STATUSES.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <TextField
          label="Investigation Findings"
          placeholder="Describe what the investigation found..."
          multiline
          minRows={4}
          fullWidth
          sx={{ mt: 2 }}
          value={findings}
          onChange={(e) => setFindings(e.target.value)}
          error={Boolean(errors.findings)}
          helperText={errors.findings}
        />

        <TextField
          label="Actions Taken"
          placeholder="Describe the actions taken to deal with this incident..."
          multiline
          minRows={4}
          fullWidth
          sx={{ mt: 2 }}
          value={actionsTaken}
          onChange={(e) => setActionsTaken(e.target.value)}
          error={Boolean(errors.actionsTaken)}
          helperText={errors.actionsTaken}
        />

        {status === 'Resolved' && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            The resolution date will be saved automatically, and the related alert
            ({incident.alertId}) will be marked Resolved.
          </Typography>
        )}
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
        <Button
          variant="outlined"
          disabled={saving}
          onClick={() => navigate(`/officer/incidents/${incidentId}`)}
        >
          Back to Incident Details
        </Button>
        <Button variant="contained" disabled={saving} onClick={handleSave}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </Box>
    </Box>
  );
}