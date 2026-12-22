import { useEffect, useState } from 'react';
import { Box, Button, MenuItem, Paper, Slider, TextField, Typography } from '@mui/material';
import DataTable from '../../../components/DataTable';
import MapView from './MapView';
import { label12 } from '../format';

const minutes = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const asTime = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

export default function Playback({ points, planned, title }) {
  const start = minutes(points[0].time);
  const end = minutes(points.at(-1).time);
  const [now, setNow] = useState(start);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const running = playing && now < end;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setNow((t) => Math.min(end, t + speed)), 100);
    return () => clearInterval(timer);
  }, [running, speed, end]);

  const index = points.findLastIndex((p) => minutes(p.time) <= now);
  const a = points[index];
  const b = points[index + 1] ?? a;
  const f = a === b ? 0 : (now - minutes(a.time)) / (minutes(b.time) - minutes(a.time));
  const current = [a.lat + (b.lat - a.lat) * f, a.lng + (b.lng - a.lng) * f];
  const travelled = [...points.slice(0, index + 1).map((p) => [p.lat, p.lng]), current];

  const go = (i) => {
    setPlaying(false);
    setNow(minutes(points[Math.max(0, Math.min(points.length - 1, i))].time));
  };
  const toggle = () => {
    if (!running && now >= end) setNow(start);
    setPlaying(!running);
  };

  return (
    <>
      <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
        <Typography sx={{ fontWeight: 700 }}>Historical GPS Route</Typography>
        <Typography variant="caption" color="text.secondary">{title} · All times SLST (UTC+05:30)</Typography>
        <MapView planned={planned} actual={travelled} current={current} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1, flexWrap: 'wrap' }}>
          <Button onClick={() => go(0)}>↺ Reset</Button>
          <Button onClick={() => go(a.time === asTime(now) ? index - 1 : index)} disabled={now <= start}>⏮ Previous</Button>
          <Button variant="contained" onClick={toggle}>{running ? '❚❚ Pause' : '▷ Play'}</Button>
          <Button onClick={() => go(index + 1)} disabled={now >= end}>Next ⏭</Button>
          <TextField select size="small" label="Speed" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} sx={{ width: 90 }}>
            {[1, 2, 4].map((s) => <MenuItem key={s} value={s}>{s}×</MenuItem>)}
          </TextField>
          <Typography variant="body2" sx={{ ml: 'auto', fontWeight: 600 }}>{label12(asTime(now))}</Typography>
        </Box>
        <Slider aria-label="Playback timeline" min={start} max={end} value={now} valueLabelDisplay="auto"
          valueLabelFormat={(m) => label12(asTime(m))} onChange={(_, value) => { setPlaying(false); setNow(value); }} />
      </Paper>
      <DataTable
        rows={points.map((p, i) => ({ ...p, id: p.time, i }))}
        columns={[
          { key: 'time', label: 'Time', render: (r) => (
            <Button size="small" variant={r.i === index ? 'contained' : 'text'} onClick={() => go(r.i)}>{label12(r.time)}</Button>
          ) },
          { key: 'lat', label: 'Latitude' },
          { key: 'lng', label: 'Longitude' },
          { key: 'speedKmh', label: 'Speed (km/h)' },
        ]}
      />
    </>
  );
}