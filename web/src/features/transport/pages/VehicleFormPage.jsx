import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import PageHeader from '../../../components/PageHeader';
import {
  VEHICLE_STATUSES,
  VEHICLE_TYPES,
  createVehicle,
  getVehicle,
  getVehicles,
  updateVehicle,
} from '../services/vehicleService';
import { getDrivers, updateDriver } from '../services/driverService';

const EMPTY_VEHICLE = {
  id: '',
  registrationNumber: '',
  type: 'Lorry',
  capacity: '',
  defaultDriverId: '',
  trackerId: '',
  trackerModel: '',
  trackerProvider: '',
  status: 'Active',
};

function validate(values, isEdit, existingIds) {
  const errors = {};
  if (!isEdit) {
    if (!/^VEH-\d{3}$/.test(values.id)) errors.id = 'Use the format VEH-005';
    else if (existingIds.includes(values.id)) errors.id = 'This vehicle ID already exists';
  }
  if (!values.registrationNumber.trim()) errors.registrationNumber = 'Registration number is required';
  if (!values.type.trim()) errors.type = 'Vehicle type is required';
  if (!values.capacity.trim()) errors.capacity = 'Capacity is required';

  const hasTrackerMeta = values.trackerModel.trim() || values.trackerProvider.trim();
  if (hasTrackerMeta && !values.trackerId.trim()) {
    errors.trackerId = 'Tracker ID is required when model or provider is set';
  }
  return errors;
}

// Keep driver.assignedVehicleId in sync with vehicle.defaultDriverId.
async function syncDriverLinks({ vehicleId, previousDriverId, nextDriverId, drivers }) {
  const updates = [];

  if (previousDriverId && previousDriverId !== nextDriverId) {
    const oldDriver = drivers.find((d) => d.id === previousDriverId);
    if (oldDriver && oldDriver.assignedVehicleId === vehicleId) {
      updates.push(updateDriver(oldDriver.id, { ...oldDriver, assignedVehicleId: null }));
    }
  }

  if (nextDriverId) {
    const newDriver = drivers.find((d) => d.id === nextDriverId);
    if (newDriver && newDriver.assignedVehicleId !== vehicleId) {
      updates.push(updateDriver(newDriver.id, { ...newDriver, assignedVehicleId: vehicleId }));
    }
  }

  if (updates.length > 0) await Promise.all(updates);
}

function VehicleForm({ initial, previousDriverId, isEdit, drivers, existingIds }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  const change = (field) => (event) => setValues({ ...values, [field]: event.target.value });

  const handleSave = async () => {
    const foundErrors = validate(values, isEdit, existingIds);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    const trackerId = values.trackerId.trim() || null;
    const vehicle = {
      id: values.id.trim(),
      registrationNumber: values.registrationNumber.trim().toUpperCase(),
      type: values.type.trim(),
      capacity: values.capacity.trim(),
      defaultDriverId: values.defaultDriverId || null,
      trackerId,
      trackerModel: trackerId ? values.trackerModel.trim() || null : null,
      trackerProvider: trackerId ? values.trackerProvider.trim() || null : null,
      status: values.status,
    };

    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit) await updateVehicle(vehicle.id, vehicle);
      else await createVehicle(vehicle);

      await syncDriverLinks({
        vehicleId: vehicle.id,
        previousDriverId,
        nextDriverId: vehicle.defaultDriverId,
        drivers,
      });
      navigate('/admin/vehicles');
    } catch {
      setSaveError('Could not save the vehicle. Check that the mock server is running.');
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
      <Typography variant="h6" fontWeight={700}>{isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEdit
          ? 'Update vehicle details, default driver assignment, and GPS tracker unit.'
          : 'Register a fleet vehicle and optionally attach a GPS tracker unit.'}
      </Typography>

      {saveError && <Alert severity="error" sx={{ mb: 2 }}>{saveError}</Alert>}

      <Typography fontWeight={700} sx={{ mb: 2 }}>Vehicle details</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5, mb: 3 }}>
        {textField('registrationNumber', 'Registration number', { required: true, placeholder: 'REG-512' })}
        {textField('id', 'Vehicle ID', { required: true, disabled: isEdit, placeholder: 'VEH-005' })}

        {textField('type', 'Vehicle type', {
          required: true,
          select: true,
          children: VEHICLE_TYPES.map((t) => (
            <MenuItem key={t} value={t}>{t}</MenuItem>
          )),
        })}
        {textField('capacity', 'Capacity', { required: true, placeholder: '5 tons' })}

        {textField('defaultDriverId', 'Default driver', {
          select: true,
          helperText: 'Saving updates the driver’s assigned vehicle to stay in sync.',
          children: [
            <MenuItem key="none" value="">Unassigned</MenuItem>,
            ...drivers.map((d) => (
              <MenuItem key={d.id} value={d.id}>{d.name} · {d.id} ({d.status})</MenuItem>
            )),
          ],
        })}
        {textField('status', 'Status', {
          required: true,
          select: true,
          children: VEHICLE_STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{s}</MenuItem>
          )),
        })}
      </Box>

      <Divider sx={{ my: 3 }} />

      <Typography fontWeight={700} sx={{ mb: 0.5 }}>GPS tracker (optional)</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Leave Tracker ID empty if no GPS device is installed on this vehicle.
      </Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 2.5 }}>
        {textField('trackerId', 'Tracker ID', { placeholder: 'TRK-005' })}
        {textField('trackerModel', 'Tracker model', { placeholder: 'Model X2' })}
        {textField('trackerProvider', 'Tracker provider', { placeholder: 'Provider A' })}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
        <Typography variant="caption" color="text.secondary">* Required fields</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/admin/vehicles')} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {isEdit ? 'Save changes' : 'Save vehicle'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

export default function VehicleFormPage() {
  const { vehicleId } = useParams();
  const isEdit = Boolean(vehicleId);

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([isEdit ? getVehicle(vehicleId) : null, getDrivers(), getVehicles()])
      .then(([vehicle, drivers, vehicles]) => setData({ vehicle, drivers, vehicles }))
      .catch(setError);
  }, [vehicleId, isEdit]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load the form data. Check that the vehicle exists and the mock server is running.
      </Alert>
    );
  }
  if (!data) return <CircularProgress />;

  const initial = data.vehicle
    ? {
        ...EMPTY_VEHICLE,
        ...data.vehicle,
        defaultDriverId: data.vehicle.defaultDriverId ?? '',
        trackerId: data.vehicle.trackerId ?? '',
        trackerModel: data.vehicle.trackerModel ?? '',
        trackerProvider: data.vehicle.trackerProvider ?? '',
      }
    : EMPTY_VEHICLE;

  return (
    <Box>
      <PageHeader description="Manage fleet vehicles, capacity, default driver assignments, and GPS tracker units." />
      <VehicleForm
        initial={initial}
        previousDriverId={data.vehicle?.defaultDriverId ?? null}
        isEdit={isEdit}
        drivers={data.drivers}
        existingIds={data.vehicles.map((v) => v.id)}
      />
    </Box>
  );
}
