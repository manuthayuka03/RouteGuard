import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { loadGoogleMaps } from '../googleMaps';
import { loadLeaflet } from '../leaflet';

// Map provider: VITE_MAP_PROVIDER = 'osm' | 'google' | 'mock' (set in web/.env).
// Default: Google Maps if VITE_GOOGLE_MAPS_API_KEY is set, otherwise OpenStreetMap.
// If a map cannot load (no internet, bad key), the mock map is shown instead.
// planned and actual are lists of [lat, lng]; current is one [lat, lng].
const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const PROVIDER = import.meta.env.VITE_MAP_PROVIDER ?? (KEY ? 'google' : 'osm');
const W = 800;
const H = 420;

function MockMap({ planned, actual, current }) {
  const lats = planned.map((p) => p[0]);
  const lngs = planned.map((p) => p[1]);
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

const toPath = (pts) => pts.map(([lat, lng]) => ({ lat, lng }));

function GoogleMapView({ planned, actual, current, onFail }) {
  const box = useRef(null);
  const items = useRef(null);
  const latest = useRef({ planned, actual, current });

  useEffect(() => { latest.current = { planned, actual, current }; });

  useEffect(() => {
    let dead = false;
    loadGoogleMaps(KEY)
      .then((maps) => {
        if (dead) return;
        const { planned: p, actual: a, current: c } = latest.current;
        const map = new maps.Map(box.current, { mapTypeControl: false, streetViewControl: false, fullscreenControl: false });
        const bounds = new maps.LatLngBounds();
        toPath(p).forEach((pt) => bounds.extend(pt));
        map.fitBounds(bounds, 40);
        const dot = (color, scale) => ({ path: maps.SymbolPath.CIRCLE, scale, fillColor: color, fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 });
        const dash = { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: '#3563E0', scale: 3 };
        new maps.Polyline({ map, path: toPath(p), strokeOpacity: 0, icons: [{ icon: dash, offset: '0', repeat: '14px' }] });
        new maps.Marker({ map, position: toPath(p)[0], icon: dot('#142B4A', 8), title: 'Start' });
        new maps.Marker({ map, position: toPath(p).at(-1), icon: dot('#142B4A', 8), title: 'Destination' });
        items.current = {
          actual: new maps.Polyline({ map, path: toPath(a), strokeColor: '#D07A28', strokeWeight: 4 }),
          vehicle: new maps.Marker({ map, position: toPath([c])[0], icon: dot('#C93A32', 10), title: 'Vehicle', zIndex: 10 }),
        };
      })
      .catch((err) => { console.warn(err.message); onFail(); });
    return () => { dead = true; };
    // The map is created once; the effect below moves the vehicle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!items.current) return;
    items.current.actual.setPath(toPath(actual));
    items.current.vehicle.setPosition(toPath([current])[0]);
  }, [actual, current]);

  return <Box ref={box} role="img" aria-label="Google map showing planned and travelled route" sx={{ width: '100%', height: { xs: 320, md: 420 } }} />;
}

function OsmMapView({ planned, actual, current, onFail }) {
  const box = useRef(null);
  const items = useRef(null);
  const latest = useRef({ planned, actual, current });

  useEffect(() => { latest.current = { planned, actual, current }; });

  useEffect(() => {
    let dead = false;
    let map;
    loadLeaflet()
      .then((L) => {
        if (dead) return;
        const { planned: p, actual: a, current: c } = latest.current;
        map = L.map(box.current);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }).addTo(map);
        map.fitBounds(L.latLngBounds(p), { padding: [40, 40] });
        const dot = (pt, color, radius) => L.circleMarker(pt, { radius, color: '#fff', weight: 3, fillColor: color, fillOpacity: 1 }).addTo(map);
        L.polyline(p, { color: '#3563E0', weight: 4, dashArray: '10 8' }).addTo(map);
        dot(p[0], '#142B4A', 8);
        dot(p.at(-1), '#142B4A', 8);
        items.current = {
          actual: L.polyline(a, { color: '#D07A28', weight: 4 }).addTo(map),
          vehicle: dot(c, '#C93A32', 10),
        };
      })
      .catch((err) => { console.warn(err.message); onFail(); });
    return () => { dead = true; items.current = null; map?.remove(); };
    // The map is created once; the effect below moves the vehicle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!items.current) return;
    items.current.actual.setLatLngs(actual);
    items.current.vehicle.setLatLng(current);
  }, [actual, current]);

  return <Box ref={box} role="img" aria-label="OpenStreetMap showing planned and travelled route" sx={{ position: 'relative', zIndex: 0, width: '100%', height: { xs: 320, md: 420 } }} />;
}

export default function MapView(props) {
  const [failed, setFailed] = useState(false);
  const onFail = () => setFailed(true);
  if (failed || PROVIDER === 'mock') return <MockMap {...props} />;
  if (PROVIDER === 'google' && KEY) return <GoogleMapView {...props} onFail={onFail} />;
  return <OsmMapView {...props} onFail={onFail} />;
}