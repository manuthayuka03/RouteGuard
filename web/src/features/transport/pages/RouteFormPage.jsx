import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import AddLocationAltOutlinedIcon from '@mui/icons-material/AddLocationAltOutlined';
import PageHeader from '../../../components/PageHeader';
import RouteMap from '../components/RouteMap';
import {
  ROUTE_STATUSES,
  createRoute,
  getRoute,
  getRoutes,
  updateRoute,
} from '../services/routeService';

const EMPTY_ROUTE = {
  id: '',
  origin: '',
  destination: '',
  windowStart: '08:00',
  windowEnd: '12:00',
  status: 'Active',
  checkpoints: [],
};

function validate(values, isEdit, existingIds) {
  const errors = {};
  if (!isEdit) {
    if (!/^RT-\d{3}$/.test(values.id)) errors.id = 'Use the format RT-006';
    else if (existingIds.includes(values.id)) errors.id = 'This route ID already exists';
  }
  if (!values.origin.trim()) errors.origin = 'Origin is required';
  if (!values.destination.trim()) errors.destination = 'Destination is required';
  if (!values.windowStart) errors.windowStart = 'Start time is required';
  if (!values.windowEnd) errors.windowEnd = 'End time is required';
  else if (values.windowStart && values.windowEnd <= values.windowStart) {
    errors.windowEnd = 'End time must be after start time';
  }

  if (values.checkpoints.length < 2) {
    errors.checkpoints = 'Add at least 2 checkpoints (origin and destination)';
  } else {
    const badIndex = values.checkpoints.findIndex((cp) => {
      const lat = Number(cp.lat);
      const lng = Number(cp.lng);
      return (
        !cp.name.trim() ||
        cp.lat === '' ||
        cp.lng === '' ||
        Number.isNaN(lat) ||
        Number.isNaN(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      );
    });
    if (badIndex >= 0) {
      errors.checkpoints = `Checkpoint ${badIndex + 1} needs a name and valid latitude (-90 to 90) / longitude (-180 to 180).`;
    }
  }
  return errors;
}

function RouteForm({ initial, isEdit, existingIds }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const change = (field) => (event) => setValues({ ...values, [field]: event.target.value });

  const addCheckpoint = (lat = '', lng = '') => {
    setValues((prev) => ({
      ...prev,
      checkpoints: [
        ...prev.checkpoints,
        {
          name: prev.checkpoints.length === 0 ? prev.origin || 'Origin' : `Checkpoint ${prev.checkpoints.length + 1}`,
          lat,
          lng,
        },
      ],
    }));
  };

  const updateCheckpoint = (index, field, value) => {
    setValues((prev) => ({
      ...prev,
      checkpoints: prev.checkpoints.map((cp, idx) =>
        idx === index ? { ...cp, [field]: value } : cp,
      ),
    }));
  };

  const removeCheckpoint = (index) => {
    setValues((prev) => ({
      ...prev,
      checkpoints: prev.checkpoints.filter((_, idx) => idx !== index),
    }));
  };

  const moveCheckpoint = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= values.checkpoints.length) return;
    setValues((prev) => {
      const next = [...prev.checkpoints];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, checkpoints: next };
    });
  };

  const handleSave = async () => {
    const foundErrors = validate(values, isEdit, existingIds);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    const route = {
      id: values.id.trim(),
      origin: values.origin.trim(),
      destination: values.destination.trim(),
      windowStart: values.windowStart,
      windowEnd: values.windowEnd,
      status: values.status,
      checkpoints: values.checkpoints.map((cp) => ({
        name: cp.name.trim(),
        lat: Number(cp.lat),
        lng: Number(cp.lng),
      })),
    };

    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit) await updateRoute(route.id, route);
      else await createRoute(route);
      navigate('/admin/routes');
    } catch {
      setSaveError('Could not save the route. Check that the mock server is running.');
      setSaving(false);
    }
  };

  const textField = (field, label, extra = {}) => (
    <TextField
      label={label}
      value={values[field]}
      onChange={change(field)}
      error={Boolean(errors[field])}
      helperText={errors[field]}
      size="small"
      fullWidth
      {...extra}
    />
  );

  return (
    <Paper variant="outlined" sx={{ p: 3 }}>
      <Typography variant="h6" fontWeight={700}>{isEdit ? 'Edit Route' : 'Add New Route'}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEdit
          ? 'Update route corridor details, time window, and ordered checkpoints.'
          : 'Define a new authorized travel corridor and place checkpoints on the map.'}
      </Typography>

      {saveError && <Alert severity="error" sx={{ mb: 2 }}>{saveError}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 2.5, mb: 3 }}>
        {textField('id', 'Route ID', { required: true, disabled: isEdit, placeholder: 'RT-006' })}
        {textField('origin', 'Origin', { required: true, placeholder: 'Colombo' })}
        {textField('destination', 'Destination', { required: true, placeholder: 'Kandy' })}

        {textField('windowStart', 'Window start', {
          required: true,
          type: 'time',
          slotProps: { inputLabel: { shrink: true } },
        })}
        {textField('windowEnd', 'Window end', {
          required: true,
          type: 'time',
          slotProps: { inputLabel: { shrink: true } },
        })}
        {textField('status', 'Status', {
          required: true,
          select: true,
          children: ROUTE_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          )),
        })}
      </Box>

      <Divider sx={{ my: 3 }} />

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
        <Box>
          <Typography fontWeight={700}>Checkpoints & Corridor Map</Typography>
          <Typography variant="body2" color="text.secondary">
            Click on the map to add checkpoints in order, or enter coordinates manually below.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<AddLocationAltOutlinedIcon />}
          onClick={() => addCheckpoint('', '')}
        >
          + Add checkpoint
        </Button>
      </Box>

      {errors.checkpoints && <Alert severity="warning" sx={{ mb: 2 }}>{errors.checkpoints}</Alert>}

      <Box sx={{ mb: 3 }}>
        <RouteMap
          checkpoints={values.checkpoints}
          editable
          onAddPoint={(lat, lng) => addCheckpoint(lat, lng)}
          height={340}
        />
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {values.checkpoints.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2, textAlign: 'center', bgcolor: '#F8FAFC', borderRadius: 1 }}>
            No checkpoints yet. Click on the map above or use &quot;+ Add checkpoint&quot;.
          </Typography>
        ) : (
          values.checkpoints.map((cp, idx) => (
            <Box
              key={idx}
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '40px 1.6fr 1fr 1fr auto' },
                gap: 1.5,
                alignItems: 'center',
                p: 1.5,
                border: '1px solid #E2E8F0',
                borderRadius: 1.5,
                bgcolor: '#F8FAFC',
              }}
            >
              <Typography variant="body2" fontWeight={700} color="text.secondary">
                #{idx + 1}
              </Typography>
              <TextField
                size="small"
                label="Checkpoint name"
                value={cp.name}
                onChange={(e) => updateCheckpoint(idx, 'name', e.target.value)}
                sx={{ bgcolor: '#fff' }}
              />
              <TextField
                size="small"
                label="Latitude"
                type="number"
                value={cp.lat}
                onChange={(e) => updateCheckpoint(idx, 'lat', e.target.value)}
                slotProps={{ htmlInput: { step: '0.0001' } }}
                sx={{ bgcolor: '#fff' }}
              />
              <TextField
                size="small"
                label="Longitude"
                type="number"
                value={cp.lng}
                onChange={(e) => updateCheckpoint(idx, 'lng', e.target.value)}
                slotProps={{ htmlInput: { step: '0.0001' } }}
                sx={{ bgcolor: '#fff' }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Tooltip title="Move up">
                  <span>
                    <IconButton size="small" onClick={() => moveCheckpoint(idx, -1)} disabled={idx === 0}>
                      <ArrowUpwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Move down">
                  <span>
                    <IconButton
                      size="small"
                      onClick={() => moveCheckpoint(idx, 1)}
                      disabled={idx === values.checkpoints.length - 1}
                    >
                      <ArrowDownwardIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title="Remove">
                  <IconButton size="small" color="error" onClick={() => removeCheckpoint(idx)}>
                    <DeleteOutlineIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          ))
        )}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
        <Typography variant="caption" color="text.secondary">* Required fields · Minimum 2 checkpoints</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/admin/routes')} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {isEdit ? 'Save changes' : 'Save route'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default function RouteFormPage() {
  const { routeId } = useParams();
  const isEdit = Boolean(routeId);

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([isEdit ? getRoute(routeId) : null, getRoutes()])
      .then(([route, routes]) => setData({ route, routes }))
      .catch(setError);
  }, [routeId, isEdit]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load the form data. Check that the route exists and the mock server is running.
      </Alert>
    );
  }
  if (!data) return <CircularProgress />;

  const initial = data.route
    ? { ...EMPTY_ROUTE, ...data.route, checkpoints: data.route.checkpoints ?? [] }
    : EMPTY_ROUTE;

  return (
    <Box>
      <PageHeader description="Define authorized travel corridors, permitted operating windows, and route checkpoints." />
      <RouteForm
        initial={initial}
        isEdit={isEdit}
        existingIds={data.routes.map((r) => r.id)}
      />
    </Box>
  );
}
