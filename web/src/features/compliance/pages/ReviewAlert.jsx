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
  getAlertById,
  submitAlertReview,
  REVIEW_STATUSES,
} from '../services/alertService';
import {
  createIncidentFromAlert,
  getIncidentByAlertId,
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

// One label + value (same idea as the Details page).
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

export default function ReviewAlert() {
  const { alertId } = useParams();
  const navigate = useNavigate();

  const [alertData, setAlertData] = useState(null);
  const [existingIncident, setExistingIncident] = useState(null);
  const [incidentWasNew, setIncidentWasNew] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // The form
  const [reviewStatus, setReviewStatus] = useState('Under Review');
  const [officerNotes, setOfficerNotes] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');

  // What is saved right now. Used to know if the officer changed anything.
  const [saved, setSaved] = useState({
    reviewed: false,
    reviewStatus: 'Under Review',
    officerNotes: '',
    resolutionSummary: '',
  });

  // Form messages and popups
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    getIncidentByAlertId(alertId)
      .then((incident) => setExistingIncident(incident))
      .catch(() => setExistingIncident(null));

    getAlertById(alertId)
      .then((data) => {
        setAlertData(data);
        // If this alert was reviewed before, fill the form with the old values.
        const status = data.reviewStatus ?? 'Under Review';
        const notes = data.officerNotes ?? '';
        const summary = data.resolutionSummary ?? '';
        setReviewStatus(status);
        setOfficerNotes(notes);
        setResolutionSummary(summary);
        setSaved({
          reviewed: Boolean(data.reviewedAt),
          reviewStatus: status,
          officerNotes: notes.trim(),
          resolutionSummary: summary.trim(),
        });
      })
      .catch((err) =>
        setLoadError(
          err.response?.status === 404
            ? `Alert ${alertId} was not found.`
            : 'Could not load this alert. Check that "npm run mock" is running.'
        )
      )
      .finally(() => setLoading(false));
  }, [alertId]);

  // Did the officer change anything since the last save?
  const hasChanges =
    reviewStatus !== saved.reviewStatus ||
    officerNotes.trim() !== saved.officerNotes ||
    resolutionSummary.trim() !== saved.resolutionSummary;

  // Big actions need a confirm popup:
  // closing the alert, or opening a new incident.
  const closesAlert = reviewStatus === 'Resolved' && saved.reviewStatus !== 'Resolved';
  const opensIncident = reviewStatus === 'Requires Further Investigation' && !existingIncident;
  const needsConfirm = closesAlert || opensIncident;

  // Check the form. Returns true if everything is OK.
  const validate = () => {
    const found = {};
    if (!officerNotes.trim()) {
      found.officerNotes = 'Please write your review notes.';
    }
    if (
      reviewStatus === 'Resolved' &&
      existingIncident &&
      existingIncident.status !== 'Resolved'
    ) {
      found.reviewStatus = `Incident ${existingIncident.id} is still open. Resolve the incident first.`;
    }
    if (reviewStatus === 'Resolved' && !resolutionSummary.trim()) {
      found.resolutionSummary = 'Resolution summary is required when the status is Resolved.';
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  // Step 1: the officer clicks the button.
  const handleSubmitClick = () => {
    if (saving) return;
    if (!validate()) return;
    if (needsConfirm) {
      setConfirmOpen(true);
    } else {
      doSave();
    }
  };

  // Step 2: really save (after the popup, if one was needed).
  const doSave = async () => {
    setConfirmOpen(false);
    if (saving) return; // stops a double click from sending twice

    const wasReviewed = saved.reviewed;

    setSaving(true);
    setSaveError('');
    try {
      await submitAlertReview(alertId, {
        reviewStatus,
        officerNotes: officerNotes.trim(),
        resolutionSummary: resolutionSummary.trim() || null,
      });

      // New incident only when none exists yet (one incident per alert).
      if (opensIncident) {
        const incident = await createIncidentFromAlert(alertData);
        setExistingIncident(incident);
        setIncidentWasNew(true);
      }

      // Remember what is saved now, so the button greys out again.
      setSaved({
        reviewed: true,
        reviewStatus,
        officerNotes: officerNotes.trim(),
        resolutionSummary: resolutionSummary.trim(),
      });

      // The popup shows only when an existing review was edited.
      if (wasReviewed) setToast('Review updated.');
    } catch {
      setSaveError('Could not save the review. Check that "npm run mock" is running.');
    }
    setSaving(false);
  };

  // Button text
  const buttonText = saving
    ? 'Saving...'
    : opensIncident
      ? 'Submit and Open Incident'
      : saved.reviewed
        ? 'Update Review'
        : 'Submit Review';

  // An already reviewed alert can only be saved after a change.
  const buttonDisabled = saving || (saved.reviewed && !hasChanges);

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
        <Button variant="outlined" onClick={() => navigate('/officer/alert-centre')}>
          Back to Alerts
        </Button>
      </Box>
    );
  }

  const vehicleNumber = alertData.vehicle?.registrationNumber ?? alertData.vehicleId;

  // Text inside the confirm popup
  const confirmText = opensIncident
    ? `This will save the review and open a new incident for ${alertData.id}.`
    : `This will mark ${alertData.id} as Resolved and close the alert.`;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Box>
        <Typography variant="caption" color="text.secondary">
          Alert Centre / Alert Details / Review Alert
        </Typography>
        <Typography variant="h6" fontWeight={700}>
          Review Alert
        </Typography>
      </Box>

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography fontWeight={700} sx={{ mb: 2 }}>
          Alert Information
        </Typography>
        <Box sx={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Field label="Alert ID" value={alertData.id} />
          <Field label="Vehicle Number" value={vehicleNumber} />
          <Field label="Alert Type" value={alertData.type} />
          <Field label="Severity">
            <StatusBadge status={alertData.severity} />
          </Field>
          <Field label="Date and Time" value={formatDate(alertData.createdAt)} />
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5 }}>
        <Typography fontWeight={700} sx={{ mb: 2 }}>
          Review Details
        </Typography>

        {saveError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {saveError}
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 2 }}>
          <TextField
            select
            label="Review Status"
            size="small"
            value={reviewStatus}
            onChange={(e) => setReviewStatus(e.target.value)}
            error={Boolean(errors.reviewStatus)}
            helperText={errors.reviewStatus}
          >
            {REVIEW_STATUSES.map((item) => (
              <MenuItem key={item} value={item}>
                {item}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Officer Review Notes"
            placeholder="Enter your observations and findings about this alert..."
            multiline
            minRows={5}
            value={officerNotes}
            onChange={(e) => setOfficerNotes(e.target.value)}
            error={Boolean(errors.officerNotes)}
            helperText={errors.officerNotes}
          />
        </Box>

        <TextField
          label="Resolution Summary"
          placeholder="Describe how the issue was handled and any actions taken..."
          multiline
          minRows={5}
          fullWidth
          sx={{ mt: 2 }}
          value={resolutionSummary}
          onChange={(e) => setResolutionSummary(e.target.value)}
          error={Boolean(errors.resolutionSummary)}
          helperText={errors.resolutionSummary}
        />

        {/* Green message: shown when this alert has an incident. */}
        {existingIncident && (
          <Alert
            severity="success"
            sx={{ mt: 2 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => navigate(`/officer/incidents/${existingIncident.id}`)}
              >
                View Incident
              </Button>
            }
          >
            {incidentWasNew
              ? `Incident ${existingIncident.id} was created for this alert.`
              : `Incident ${existingIncident.id} already exists for this alert.`}
          </Alert>
        )}
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
        <Button
          variant="outlined"
          disabled={saving}
          onClick={() => navigate(`/officer/alert-centre/${alertId}`)}
        >
          Back to Alert Details
        </Button>
        <Button variant="contained" disabled={buttonDisabled} onClick={handleSubmitClick}>
          {buttonText}
        </Button>
      </Box>

      {/* Confirm popup: only for Resolved and new incidents */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>Confirm review</DialogTitle>
        <DialogContent>
          <DialogContentText>{confirmText}</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={doSave}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* "Review updated." popup */}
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