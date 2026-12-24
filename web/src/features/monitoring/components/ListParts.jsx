import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Paper, TextField, Typography } from '@mui/material';
import Facts from './Facts';

// fields: [{ key, label, type: 'text' | 'date' | 'select', options, placeholder }]
export function FilterBar({ fields, values, onChange, onApply }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}
      component="div" onKeyDown={(e) => e.key === 'Enter' && onApply()}>
      {fields.map((f) => (
        <TextField key={f.key} size="small" label={f.label} value={values[f.key]} type={f.type === 'date' ? 'date' : 'text'}
          select={f.type === 'select'} placeholder={f.placeholder} slotProps={f.type === 'date' ? { inputLabel: { shrink: true } } : undefined}
          sx={{ minWidth: f.type === 'text' ? 280 : 160, flex: f.type === 'text' ? 1 : 'none' }}
          onChange={(e) => onChange({ ...values, [f.key]: e.target.value })}>
          {f.type === 'select' && [<MenuItem key="all" value="">{f.all}</MenuItem>, ...f.options.map((o) => <MenuItem key={o} value={o}>{o}</MenuItem>)]}
        </TextField>
      ))}
      <Button variant="contained" onClick={onApply}>Apply filters</Button>
    </Paper>
  );
}

export function ListCard({ title, summary, loading, children }) {
  return (
    <Box sx={{ opacity: loading ? 0.6 : 1, transition: 'opacity .15s' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1, gap: 2, flexWrap: 'wrap' }}>
        <Typography sx={{ fontWeight: 700 }}>{title}</Typography>
        <Typography variant="caption" color="text.secondary">{summary}</Typography>
      </Box>
      {children}
    </Box>
  );
}

export function Pager({ page, limit, total, noun, onPage }) {
  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total ? (page - 1) * limit + 1 : 0;
  const to = Math.min(total, page * limit);
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5, flexWrap: 'wrap', gap: 1 }}>
      <Typography variant="caption" color="text.secondary">Showing {from}–{to} of {total} {noun}</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Button size="small" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</Button>
        <Typography variant="caption">Page {page} of {pages}</Typography>
        <Button size="small" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</Button>
      </Box>
    </Box>
  );
}

export function DetailDialog({ title, items, onClose, children }) {
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{title}</DialogTitle>
      <DialogContent dividers><Facts items={items} /></DialogContent>
      <DialogActions>{children}<Button onClick={onClose}>Close</Button></DialogActions>
    </Dialog>
  );
}
