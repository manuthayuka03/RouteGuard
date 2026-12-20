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
  getAlertById,
  submitAlertReview,
  REVIEW_STATUSES,
} from '../services/alertService';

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
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // The form
  const [reviewStatus, setReviewStatus] = useState('Under Review');
  const [officerNotes, setOfficerNotes] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');

  // Form messages
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    getAlertById(alertId)
      .then((data) => {
        setAlertData(data);
        // If this alert was reviewed before, fill the form with the old values.
        setReviewStatus(data.reviewStatus ?? 'Under Review');
        setOfficerNotes(data.officerNotes ?? '');
        setResolutionSummary(data.resolutionSummary ?? '');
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

  // Check the form. Returns true if everything is OK.
  const validate = () => {
    const found = {};
    if (!officerNotes.trim()) {
      found.officerNotes = 'Please write your review notes.';
    }
    if (reviewStatus === 'Resolved' && !resolutionSummary.trim()) {
      found.resolutionSummary = 'Resolution summary is required when the status is Resolved.';
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleSubmit = async () => {
    if (saving) return; // stops a double click from sending twice
    if (!validate()) return;

    setSaving(true);
    setSaveError('');
    try {
      await submitAlertReview(alertId, {
        reviewStatus,
        officerNotes: officerNotes.trim(),
        resolutionSummary: resolutionSummary.trim() || null,
      });
      navigate(`/officer/alert-centre/${alertId}`);
    } catch {
      setSaveError('Could not save the review. Check that "npm run mock" is running.');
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
        <Button variant="outlined" onClick={() => navigate('/officer/alert-centre')}>
          Back to Alerts
        </Button>
      </Box>
    );
  }

  const vehicleNumber = alertData.vehicle?.registrationNumber ?? alertData.vehicleId;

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
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
        <Button
          variant="outlined"
          disabled={saving}
          onClick={() => navigate(`/officer/alert-centre/${alertId}`)}
        >
          Back to Alert Details
        </Button>
        <Button variant="contained" disabled={saving} onClick={handleSubmit}>
          {saving ? 'Saving...' : 'Submit Review'}
        </Button>
      </Box>
    </Box>
  );
}