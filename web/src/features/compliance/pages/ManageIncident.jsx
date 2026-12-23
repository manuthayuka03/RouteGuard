import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Paper,
  Snackbar,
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

  // What is saved right now. Used to know if the officer changed anything.
  const [saved, setSaved] = useState({
    managed: false,
    assignedOfficer: 'Unassigned',
    status: 'Open',
    findings: '',
    actionsTaken: '',
  });

  // Form messages and popups
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    getIncidentById(incidentId)
      .then((data) => {
        setIncident(data);
        // Fill the form with what is already saved.
        const officer = data.assignedOfficer ?? 'Unassigned';
        const savedFindings = data.findings ?? '';
        const savedActions = data.actionsTaken ?? '';
        setAssignedOfficer(officer);
        setStatus(data.status);
        setFindings(savedFindings);
        setActionsTaken(savedActions);
        setSaved({
          // "managed" = someone already worked on this incident.
          managed:
            officer !== 'Unassigned' ||
            data.status !== 'Open' ||
            Boolean(savedFindings) ||
            Boolean(savedActions),
          assignedOfficer: officer,
          status: data.status,
          findings: savedFindings.trim(),
          actionsTaken: savedActions.trim(),
        });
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

  // Did the officer change anything since the last save?
  const hasChanges =
    assignedOfficer !== saved.assignedOfficer ||
    status !== saved.status ||
    findings.trim() !== saved.findings ||
    actionsTaken.trim() !== saved.actionsTaken;

  // Big action that needs a confirm popup: closing the incident (and its alert).
  const closesIncident = status === 'Resolved' && saved.status !== 'Resolved';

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

  // Step 1: the officer clicks the button.
  const handleSaveClick = () => {
    if (saving) return;
    if (!validate()) return;
    if (closesIncident) {
      setConfirmOpen(true);
    } else {
      doSave();
    }
  };

  // Step 2: really save (after the popup, if one was needed).
  const doSave = async () => {
    setConfirmOpen(false);
    if (saving) return; // stops a double click from saving twice

    const wasManaged = saved.managed;

    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateIncident(incidentId, {
        assignedOfficer: assignedOfficer === 'Unassigned' ? null : assignedOfficer,
        status,
        findings: findings.trim() || null,
        actionsTaken: actionsTaken.trim() || null,
      });

      // A resolved incident also closes its alert, so they never disagree.
      if (status === 'Resolved' && incident.alertId) {
        await resolveAlert(incident.alertId);
      }

      // Show the new "Last Updated" and resolution date on this page.
      setIncident((current) => ({ ...current, ...updated }));

      // Remember what is saved now, so the button greys out again.
      setSaved({
        managed: true,
        assignedOfficer,
        status,
        findings: findings.trim(),
        actionsTaken: actionsTaken.trim(),
      });

      // The popup shows only when an existing incident was edited.
      if (wasManaged) setToast('Incident updated.');
    } catch {
      setSaveError('Could not save the incident. Check that "npm run mock" is running.');
    }
    setSaving(false);
  };

  // Button text
  const buttonText = saving
    ? 'Saving...'
    : saved.managed
      ? 'Update Incident'
      : 'Save Changes';

  // An incident can only be saved after a change.
  const buttonDisabled = saving || !hasChanges;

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

        {/* Green message: shown once the incident is resolved. */}
        {saved.status === 'Resolved' && (
          <Alert
            severity="success"
            sx={{ mt: 2 }}
            action={
              incident.alertId && (
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => navigate(`/officer/alert-centre/${incident.alertId}`)}
                >
                  View Alert
                </Button>
              )
            }
          >
            {incident.resolvedAt
              ? `Incident resolved on ${formatDate(incident.resolvedAt)}. Alert ${incident.alertId} is closed.`
              : `Incident resolved. Alert ${incident.alertId} is closed.`}
          </Alert>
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
        <Button variant="contained" disabled={buttonDisabled} onClick={handleSaveClick}>
          {buttonText}
        </Button>
      </Box>

      {/* Confirm popup: only when the incident is being resolved */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm resolution</DialogTitle>
        <DialogContent>
          <DialogContentText>
            This will mark {incident.id} as Resolved, save the resolution date and
            close its related alert ({incident.alertId}).
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={doSave}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* "Incident updated." popup */}
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" variant="filled" onClose={() => setToast('')}>
          {toast}
        </Alert>
      </Snackbar>
    </Box>
  );
}