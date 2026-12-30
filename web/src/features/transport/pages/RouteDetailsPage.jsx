import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Avatar,
  Box,
  Button,
  CircularProgress,
  Divider,
  Paper,
  Typography,
} from '@mui/material';
import AltRouteOutlinedIcon from '@mui/icons-material/AltRouteOutlined';
import PageHeader from '../../../components/PageHeader';
import StatusBadge from '../../../components/StatusBadge';
import { Field, InfoCard } from '../components/InfoCard';
import RouteMap from '../components/RouteMap';
import { getRoute } from '../services/routeService';
import { colors } from '../../../theme';

export default function RouteDetailsPage() {
  const { routeId } = useParams();
  const navigate = useNavigate();
  const [route, setRoute] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getRoute(routeId)
      .then(setRoute)
      .catch(setError);
  }, [routeId]);

  if (error) {
    return (
      <Alert severity="error">
        Could not load route {routeId}. Check that it exists and the mock server is running.
      </Alert>
    );
  }
  if (!route) return <CircularProgress />;

  const checkpoints = route.checkpoints ?? [];

  return (
    <Box>
      <PageHeader description="View authorized corridor details, operating window, and checkpoint map." />

      <Paper variant="outlined" sx={{ p: 3, mb: 3, display: 'flex', alignItems: 'center', gap: 3, flexWrap: 'wrap' }}>
        <Avatar sx={{ bgcolor: 'info.light', color: 'info.main', width: 56, height: 56 }}>
          <AltRouteOutlinedIcon />
        </Avatar>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography variant="h6" fontWeight={700}>
            {route.origin} → {route.destination}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Route ID: {route.id} · Window {route.windowStart} – {route.windowEnd}
          </Typography>
        </Box>
        <StatusBadge status={route.status} />
        <Box>
          <Typography variant="caption" color="text.secondary">Checkpoints</Typography>
          <Typography fontWeight={700}>{checkpoints.length} stops</Typography>
        </Box>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' }, gap: 3, mb: 3 }}>
        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>Route corridor map</Typography>
          <RouteMap checkpoints={checkpoints} height={360} />
        </Paper>

        <Paper variant="outlined" sx={{ p: 3 }}>
          <Typography fontWeight={700} sx={{ mb: 2 }}>Ordered checkpoints</Typography>
          {checkpoints.length === 0 ? (
            <Typography variant="body2" color="text.secondary">No checkpoints configured.</Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {checkpoints.map((cp, idx) => {
                const isStart = idx === 0;
                const isEnd = idx === checkpoints.length - 1 && checkpoints.length > 1;
                const bg = isStart ? colors.primary : isEnd ? colors.teal : colors.accent;
                return (
                  <Box key={`${idx}-${cp.name}`}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Avatar sx={{ width: 28, height: 28, fontSize: 13, fontWeight: 700, bgcolor: bg }}>
                        {idx + 1}
                      </Avatar>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={600}>
                          {cp.name}
                          {isStart && ' (Origin)'}
                          {isEnd && ' (Destination)'}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {Number(cp.lat).toFixed(4)}, {Number(cp.lng).toFixed(4)}
                        </Typography>
                      </Box>
                    </Box>
                    {idx < checkpoints.length - 1 && <Divider sx={{ mt: 1.5 }} />}
                  </Box>
                );
              })}
            </Box>
          )}
        </Paper>
      </Box>

      <InfoCard title="Route Information" sx={{ mb: 3 }}>
        <Field label="Route ID" value={route.id} />
        <Field label="Status" value={route.status} />
        <Field label="Origin" value={route.origin} />
        <Field label="Destination" value={route.destination} />
        <Field label="Operating window start" value={route.windowStart} />
        <Field label="Operating window end" value={route.windowEnd} />
      </InfoCard>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" onClick={() => navigate('/admin/routes')}>← Back to routes</Button>
        <Button variant="contained" onClick={() => navigate(`/admin/routes/${route.id}/edit`)}>Edit route</Button>
      </Box>
    </Box>
  );
}
