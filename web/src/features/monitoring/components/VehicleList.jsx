import { useState } from 'react';
import { Box, ButtonBase, Chip, Paper, TextField, Typography } from '@mui/material';
import StatusBadge from '../../../components/StatusBadge';
import { clock, movementOf, toneOf } from '../format';

const filters = {
  All: () => true,
  'On Route': (v) => movementOf(v) === 'On Route',
  Delayed: (v) => v.status === 'Delayed',
  Stopped: (v) => movementOf(v) === 'Stopped',
  Deviation: (v) => v.compliance === 'Deviation',
  'No GPS': (v) => v.gps !== 'Online',
};

export default function VehicleList({ vehicles, selectedId, onSelect }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const q = query.trim().toLowerCase();
  const shown = vehicles.filter(
    (v) => filters[filter](v) && `${v.registrationNumber} ${v.driverName}`.toLowerCase().includes(q),
  );

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Typography sx={{ fontWeight: 700, mb: 1 }}>Vehicles</Typography>
      <TextField size="small" fullWidth placeholder="Search registration or driver" value={query}
        onChange={(e) => setQuery(e.target.value)} />
      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', my: 1 }}>
        {Object.keys(filters).map((f) => (
          <Chip key={f} label={f} size="small" color={f === filter ? 'primary' : 'default'} onClick={() => setFilter(f)} />
        ))}
      </Box>
      <Typography variant="caption" color="text.secondary">Showing {shown.length} of {vehicles.length}</Typography>
      <Box sx={{ maxHeight: 460, overflowY: 'auto' }}>
        {shown.map((v) => (
          <ButtonBase key={v.id} onClick={() => onSelect(v.id)} aria-pressed={v.id === selectedId}
            sx={{ display: 'block', width: '100%', textAlign: 'left', p: 1.5, mt: 1, border: '1px solid #E2E8F0',
              borderRadius: 1, bgcolor: v.id === selectedId ? '#EFF6FF' : '#fff' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{v.registrationNumber}</Typography>
              <StatusBadge status={movementOf(v)} tone={toneOf[movementOf(v)]} />
            </Box>
            <Typography variant="caption" component="div">Driver: {v.driverName}</Typography>
            <Typography variant="caption" component="div" color="text.secondary">
              To {v.destination} · {v.gps === 'Online' ? `${v.speedKmh} km/h` : '— km/h'} · GPS {clock(v.recordedAt)}
            </Typography>
          </ButtonBase>
        ))}
        {!shown.length && <Typography sx={{ py: 3 }} color="text.secondary">No vehicles match.</Typography>}
      </Box>
    </Paper>
  );
}