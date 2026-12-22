import { Box, Button, ButtonBase, Chip, Link, Paper, Typography } from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import StatCard, { StatCardRow } from '../../../components/StatCard';
import StatusBadge from '../../../components/StatusBadge';
import DataTable from '../../../components/DataTable';
import { colors } from '../../../theme';
import useApi from '../useApi';
import Loading from '../components/Loading';

const vehiclePath = (id) => `/officer/live-monitoring/vehicles/${id}`;
const Title = ({ children }) => <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{children}</Typography>;

function Donut({ items }) {
  const total = items.reduce((sum, i) => sum + i.value, 0);
  const stops = items.map((item, n) => {
    const from = items.slice(0, n).reduce((sum, i) => sum + i.value, 0);
    return `${item.color} ${(from / total) * 360}deg ${((from + item.value) / total) * 360}deg`;
  });
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">Trip distribution · Today</Typography>
      <Box sx={{ width: 180, height: 180, mx: 'auto', my: 2, borderRadius: '50%', display: 'grid', placeItems: 'center', background: `conic-gradient(${stops})` }}>
        <Box sx={{ width: 130, height: 130, borderRadius: '50%', bgcolor: '#fff', display: 'grid', placeContent: 'center', textAlign: 'center' }}>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>{total}</Typography>
          <Typography variant="caption">Total trips</Typography>
        </Box>
      </Box>
      {items.map((i) => (
        <Box key={i.label} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ width: 9, height: 9, bgcolor: i.color }} />
          <Typography variant="caption" sx={{ flex: 1 }}>{i.label}</Typography>
          <Typography variant="caption" sx={{ fontWeight: 700 }}>{i.value}</Typography>
        </Box>
      ))}
    </Box>
  );
}

function Bars({ days }) {
  const bar = (value, color, label) => (
    <Box title={`${value} ${label}`} sx={{ width: 10, height: `${(value / 60) * 100}%`, bgcolor: color, borderRadius: '3px 3px 0 0' }} />
  );
  return (
    <Box>
      <Typography variant="body2" color="text.secondary">Compliance overview · Last 7 days</Typography>
      <Box sx={{ display: 'flex', justifyContent: 'space-around', height: 220, mt: 2, borderBottom: '1px solid #E2E8F0' }}>
        {days.map((d) => (
          <Box key={d.day} sx={{ display: 'flex', alignItems: 'flex-end', gap: '2px' }}>
            {bar(d.ok, '#3563E0', 'compliant trips')}
            {bar(d.bad, '#C93A32', 'route violations')}
          </Box>
        ))}
      </Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-around' }}>
        {days.map((d) => <Typography key={d.day} variant="caption">{d.day}</Typography>)}
      </Box>
      <Typography variant="caption" sx={{ color: '#3563E0', mr: 2 }}>■ Compliant trips</Typography>
      <Typography variant="caption" sx={{ color: '#C93A32' }}>■ Route violations</Typography>
    </Box>
  );
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const { data, error } = useApi('/officerDashboard');
  if (!data) return <Loading error={error} />;

  const columns = [
    { key: 'id', label: 'Incident ID' },
    { key: 'vehicle', label: 'Vehicle', render: (r) => <Link component={RouterLink} to={vehiclePath(r.vehicleId)}>{r.vehicle}</Link> },
    { key: 'type', label: 'Type' },
    { key: 'severity', label: 'Severity', render: (r) => <StatusBadge status={r.severity} tone={r.severity === 'High' ? 'error' : undefined} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    { key: 'driver', label: 'Driver' },
    { key: 'route', label: 'Route' },
  ];

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <StatCardRow>
        {data.kpis.map((k) => (
          <StatCard key={k.label} label={k.label} value={k.value} note={
            <Box component="span" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {k.note}
              <Chip component="span" size="small" label={k.badge} sx={{ bgcolor: colors[k.tone].bg, color: colors[k.tone].text, fontWeight: 600 }} />
            </Box>
          } />
        ))}
      </StatCardRow>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 2, mb: 2 }}>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Title>Trip Analytics</Title>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <Donut items={data.distribution} />
            <Bars days={data.compliance} />
          </Box>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Title>Recent Alerts</Title>
            <Button size="small" onClick={() => navigate('/officer/alert-centre')}>View All Alerts</Button>
          </Box>
          {data.alerts.map((a) => (
            <ButtonBase key={a.id} onClick={() => navigate(vehiclePath(a.vehicleId))}
              sx={{ display: 'block', width: '100%', textAlign: 'left', p: 1.5, mb: 1, borderRadius: 1, bgcolor: `${colors[a.tone].bg}80` }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ fontWeight: 700, color: colors[a.tone].text }}>{a.title}</Typography>
                {a.severity && <Typography variant="caption" sx={{ color: colors.error.text }}>{a.severity}</Typography>}
                <StatusBadge status={a.badge} tone={a.tone} />
              </Box>
              <Typography variant="caption" component="div" sx={{ fontWeight: 600 }}>{a.text}</Typography>
              <Typography variant="caption" component="div">Driver: {a.driver} · {a.time}</Typography>
            </ButtonBase>
          ))}
        </Paper>
      </Box>
      <Title>Recent Incidents</Title>
      <DataTable columns={columns} rows={data.incidents} />
    </Box>
  );
}