import { Box, Paper, Typography } from '@mui/material';

// One label and value pair, e.g. "Tracker ID / TRK-001".
export function Field({ label, value }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography fontWeight={600}>{value || 'Not provided'}</Typography>
    </Box>
  );
}

// A white card with a heading and a responsive two-column grid of fields.
export function InfoCard({ title, children, sx }) {
  return (
    <Paper variant="outlined" sx={{ p: 3, flex: 1, minWidth: 300, ...sx }}>
      <Typography fontWeight={700} sx={{ mb: 2 }}>
        {title}
      </Typography>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        {children}
      </Box>
    </Paper>
  );
}
