import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Alert, Box, Button, CircularProgress, MenuItem, Paper, TextField, Typography } from '@mui/material';
import PageHeader from '../../../components/PageHeader';
import {
  DRIVER_STATUSES,
  createDriver,
  getDriver,
  getDrivers,
  updateDriver,
} from '../services/driverService';
import { getVehicles } from '../services/vehicleService';

const PHONE_PATTERN = /^0\d{9}$/; // 10 digits starting with 0, for example 0771234567

const EMPTY_DRIVER = {
  id: '',
  name: '',
  phone: '',
  licenceNumber: '',
  licenceExpiry: '',
  status: 'Active',
  assignedVehicleId: '',
  address: '',
  emergencyContact: '',
};

// Checks the form and returns an object of error messages (empty = all good).
function validate(values, isEdit, existingIds) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Full name is required';
  if (!isEdit) {
    if (!/^DRV-\d{3}$/.test(values.id)) errors.id = 'Use the format DRV-006';
    else if (existingIds.includes(values.id)) errors.id = 'This driver ID already exists';
  }
  if (!PHONE_PATTERN.test(values.phone)) errors.phone = 'Enter 10 digits starting with 0';
  if (!values.licenceNumber.trim()) errors.licenceNumber = 'Licence number is required';
  if (!values.licenceExpiry) errors.licenceExpiry = 'Licence expiry date is required';
  if (values.emergencyContact && !PHONE_PATTERN.test(values.emergencyContact)) {
    errors.emergencyContact = 'Enter 10 digits starting with 0';
  }
  return errors;
}

// The form itself. It starts with the values it is given ("initial").
function DriverForm({ initial, isEdit, vehicles, existingIds }) {
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Updates one field as the user types.
  const change = (field) => (event) => setValues({ ...values, [field]: event.target.value });

  const handleSave = async () => {
    const foundErrors = validate(values, isEdit, existingIds);
    setErrors(foundErrors);
    if (Object.keys(foundErrors).length > 0) return;

    // Tidy the values, and store "no vehicle" as null.
    const driver = {
      ...values,
      name: values.name.trim(),
      licenceNumber: values.licenceNumber.trim(),
      address: values.address.trim(),
      assignedVehicleId: values.assignedVehicleId || null,
    };

    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit) await updateDriver(driver.id, driver);
      else await createDriver(driver);
      navigate('/admin/drivers');
    } catch {
      setSaveError('Could not save the driver. Check that the mock server is running.');
      setSaving(false);
    }
  };

  // A text box with the label, error message and value already wired up.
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
      <Typography variant="h6" fontWeight={700}>{isEdit ? 'Edit Driver' : 'Add New Driver'}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {isEdit ? 'Update driver details and save your changes.' : 'Enter the driver details to register a new driver.'}
      </Typography>

      {saveError && <Alert severity="error" sx={{ mb: 2 }}>{saveError}</Alert>}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2.5 }}>
        {textField('name', 'Full name', { required: true })}
        {textField('assignedVehicleId', 'Assigned vehicle', { select: true, children: [
          <MenuItem key="none" value="">Unassigned</MenuItem>,
          ...vehicles.map((v) => (
            <MenuItem key={v.id} value={v.id}>{v.registrationNumber} · {v.type}</MenuItem>
          )),
        ] })}

        {textField('id', 'Driver ID', { required: true, disabled: isEdit, placeholder: 'DRV-006' })}
        {textField('address', 'Address')}

        {textField('phone', 'Contact number', { required: true, placeholder: '0771234567' })}
        {textField('emergencyContact', 'Emergency contact', { placeholder: '0771234567' })}

        {textField('licenceNumber', 'Licence number', { required: true })}
        <Box />

        {textField('licenceExpiry', 'Licence expiry date', {
          required: true,
          type: 'date',
          slotProps: { inputLabel: { shrink: true } },
        })}
        <Box />

        {textField('status', 'Status', { required: true, select: true, children: DRIVER_STATUSES.map((s) => (
          <MenuItem key={s} value={s}>{s}</MenuItem>
        )) })}
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 4 }}>
        <Typography variant="caption" color="text.secondary">* Required fields</Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/admin/drivers')} disabled={saving}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {isEdit ? 'Save changes' : 'Save driver'}
          </Button>
        </Box>
      </Box>
    </Paper>
  );
}

// The page: loads what the form needs, then shows the form.
export default function DriverFormPage() {
  const { driverId } = useParams(); // present when editing: /admin/drivers/DRV-001/edit
  const isEdit = Boolean(driverId);

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([isEdit ? getDriver(driverId) : null, getVehicles(), getDrivers()])
      .then(([driver, vehicles, drivers]) => setData({ driver, vehicles, drivers }))
      .catch(setError);
  }, [driverId, isEdit]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load the form data. Check that the driver exists and the mock server is running.
      </Alert>
    );
  }
  if (!data) return <CircularProgress />;

  // When editing, start from the saved driver (a missing vehicle becomes "").
  const initial = data.driver
    ? { ...EMPTY_DRIVER, ...data.driver, assignedVehicleId: data.driver.assignedVehicleId ?? '' }
    : EMPTY_DRIVER;

  return (
    <Box>
      <PageHeader description="Manage driver profiles, licence details, and operational availability." />
      <DriverForm
        initial={initial}
        isEdit={isEdit}
        vehicles={data.vehicles}
        existingIds={data.drivers.map((d) => d.id)}
      />
    </Box>
  );
}
