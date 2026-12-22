import { Box } from '@mui/material';

// Mock map. To use Google Maps later, replace this component and keep the same props.
// planned and actual are lists of [lat, lng]; current is one [lat, lng].
const W = 800;
const H = 420;

export default function MapView({ planned, actual, current }) {
  const all = [...planned, ...actual];
  const lats = all.map((p) => p[0]);
  const lngs = all.map((p) => p[1]);
  const xy = ([lat, lng]) => [
    40 + ((lng - Math.min(...lngs)) / (Math.max(...lngs) - Math.min(...lngs) || 1)) * (W - 80),
    H - 50 - ((lat - Math.min(...lats)) / (Math.max(...lats) - Math.min(...lats) || 1)) * (H - 100),
  ];
  const line = (pts) => pts.map((p) => xy(p).join(',')).join(' ');
  const [sx, sy] = xy(planned[0]);
  const [ex, ey] = xy(planned.at(-1));
  const [cx, cy] = xy(current);

  return (
    <Box component="svg" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Mock map showing planned and travelled route"
      sx={{ width: '100%', height: 'auto', display: 'block', bgcolor: '#E5E9F0' }}>
      {[130, 290, 450, 610].map((x) => <line key={x} x1={x} x2={x} y1="0" y2={H} stroke="#fff" strokeWidth="7" />)}
      {[70, 180, 290, 370].map((y) => <line key={y} y1={y} y2={y} x1="0" x2={W} stroke="#fff" strokeWidth="7" />)}
      <rect x="610" y="260" width="130" height="80" rx="8" fill="#D8E9DC" />
      <polyline points={line(planned)} fill="none" stroke="#3563E0" strokeWidth="4" strokeDasharray="10 7" />
      <polyline points={line(actual)} fill="none" stroke="#D07A28" strokeWidth="4" />
      <circle cx={sx} cy={sy} r="8" fill="#142B4A" stroke="#fff" strokeWidth="3" />
      <rect x={ex - 8} y={ey - 8} width="16" height="16" fill="#142B4A" />
      <circle cx={cx} cy={cy} r="10" fill="#C93A32" stroke="#fff" strokeWidth="3" />
      <text x="12" y={H - 12} fontSize="13" fill="#475569">Mock map · dashed: planned route · solid: travelled</text>
    </Box>
  );
}