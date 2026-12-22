import { Box, Typography } from '@mui/material';

export default function Facts({ items }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 2 }}>
      {items.map(([label, value]) => (
        <Box key={label}>
          <Typography variant="caption" color="text.secondary">{label}</Typography>
          <Typography component="div" variant="body2" sx={{ fontWeight: 700 }}>{value}</Typography>
        </Box>
      ))}
    </Box>
  );
}