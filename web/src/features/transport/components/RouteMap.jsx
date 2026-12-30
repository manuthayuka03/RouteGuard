import { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@mui/material';
import { loadGoogleMaps } from '../../monitoring/googleMaps';
import { loadLeaflet } from '../../monitoring/leaflet';
import { colors } from '../../../theme';

// Reuses Member 3's map loaders (Google Maps or Leaflet/OpenStreetMap).
// Default: Google Maps if VITE_GOOGLE_MAPS_API_KEY is set, otherwise OpenStreetMap.
// Falls back to an SVG mock map when offline, blocked, or VITE_MAP_PROVIDER=mock.
const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
const PROVIDER = import.meta.env.VITE_MAP_PROVIDER ?? (KEY ? 'google' : 'osm');

// Default bounding box covering Sri Lanka (used when a route has 0-1 points).
const DEFAULT_BOUNDS = {
  minLat: 5.9,
  maxLat: 9.8,
  minLng: 79.6,
  maxLng: 81.9,
};

const W = 800;
const H = 360;
const PAD = 48;

function getBounds(checkpoints) {
  const valid = checkpoints.filter(
    (cp) => Number.isFinite(Number(cp.lat)) && Number.isFinite(Number(cp.lng)),
  );
  if (valid.length === 0) return DEFAULT_BOUNDS;
  if (valid.length === 1) {
    const lat = Number(valid[0].lat);
    const lng = Number(valid[0].lng);
    return {
      minLat: lat - 0.15,
      maxLat: lat + 0.15,
      minLng: lng - 0.2,
      maxLng: lng + 0.2,
    };
  }
  const lats = valid.map((cp) => Number(cp.lat));
  const lngs = valid.map((cp) => Number(cp.lng));
  const latPad = Math.max((Math.max(...lats) - Math.min(...lats)) * 0.18, 0.03);
  const lngPad = Math.max((Math.max(...lngs) - Math.min(...lngs)) * 0.18, 0.04);
  return {
    minLat: Math.min(...lats) - latPad,
    maxLat: Math.max(...lats) + latPad,
    minLng: Math.min(...lngs) - lngPad,
    maxLng: Math.max(...lngs) + lngPad,
  };
}

function validPoints(checkpoints) {
  return (checkpoints ?? [])
    .map((cp, index) => ({
      name: cp.name || `Stop ${index + 1}`,
      lat: Number(cp.lat),
      lng: Number(cp.lng),
      index,
    }))
    .filter((cp) => cp.lat >= -90 && cp.lat <= 90 && cp.lng >= -180 && cp.lng <= 180 && !Number.isNaN(cp.lat) && !Number.isNaN(cp.lng));
}

function MockRouteMap({ checkpoints, editable, onAddPoint, height }) {
  const pts = validPoints(checkpoints);
  const bounds = getBounds(pts);
  const latRange = bounds.maxLat - bounds.minLat || 1;
  const lngRange = bounds.maxLng - bounds.minLng || 1;

  const toXY = (lat, lng) => [
    PAD + ((lng - bounds.minLng) / lngRange) * (W - PAD * 2),
    H - PAD - ((lat - bounds.minLat) / latRange) * (H - PAD * 2),
  ];

  const handleClick = (event) => {
    if (!editable || !onAddPoint) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - rect.left) / rect.width) * W;
    const svgY = ((event.clientY - rect.top) / rect.height) * H;
    const clampedX = Math.min(Math.max(svgX, PAD), W - PAD);
    const clampedY = Math.min(Math.max(svgY, PAD), H - PAD);
    const lng = bounds.minLng + ((clampedX - PAD) / (W - PAD * 2)) * lngRange;
    const lat = bounds.minLat + ((H - PAD - clampedY) / (H - PAD * 2)) * latRange;
    onAddPoint(Number(lat.toFixed(4)), Number(lng.toFixed(4)));
  };

  const linePoints = pts.map((pt) => toXY(pt.lat, pt.lng).join(',')).join(' ');

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 1.5,
        overflow: 'hidden',
        border: '1px solid #CBD5E1',
        bgcolor: '#E5E9F0',
      }}
    >
      <Box
        component="svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Mock route map showing authorized corridor and checkpoints"
        onClick={handleClick}
        sx={{
          width: '100%',
          height,
          display: 'block',
          cursor: editable ? 'crosshair' : 'default',
        }}
      >
        {[120, 280, 440, 600].map((x) => (
          <line key={x} x1={x} x2={x} y1="0" y2={H} stroke="#FFFFFF" strokeWidth="6" opacity="0.8" />
        ))}
        {[70, 160, 250, 320].map((y) => (
          <line key={y} y1={y} y2={y} x1="0" x2={W} stroke="#FFFFFF" strokeWidth="6" opacity="0.8" />
        ))}
        <rect x="590" y="210" width="140" height="80" rx="10" fill="#D8E9DC" opacity="0.8" />

        {pts.length >= 2 && (
          <polyline
            points={linePoints}
            fill="none"
            stroke={colors.accent}
            strokeWidth="4"
            strokeDasharray="10 6"
          />
        )}

        {pts.map((pt, idx) => {
          const [cx, cy] = toXY(pt.lat, pt.lng);
          const isStart = idx === 0;
          const isEnd = idx === pts.length - 1 && pts.length > 1;
          const fill = isStart ? colors.primary : isEnd ? colors.teal : colors.accent;
          return (
            <g key={`${pt.index}-${pt.lat}-${pt.lng}`}>
              <circle cx={cx} cy={cy} r={isStart || isEnd ? 11 : 9} fill={fill} stroke="#FFFFFF" strokeWidth="3" />
              <text
                x={cx}
                y={cy + 4}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#FFFFFF"
              >
                {idx + 1}
              </text>
              <text
                x={cx}
                y={cy - 16}
                textAnchor="middle"
                fontSize="12"
                fontWeight="600"
                fill={colors.primary}
              >
                {pt.name}
              </text>
            </g>
          );
        })}

        <text x="14" y={H - 12} fontSize="12" fill="#475569">
          {editable
            ? 'Mock map · Click anywhere to add a checkpoint'
            : 'Mock map · Blue dashed line shows planned route'}
        </text>
      </Box>
    </Box>
  );
}

function OsmRouteMap({ checkpoints, editable, onAddPoint, onFail, height }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const callbackRef = useRef(onAddPoint);
  const editableRef = useRef(editable);

  useEffect(() => {
    callbackRef.current = onAddPoint;
    editableRef.current = editable;
  });

  useEffect(() => {
    let dead = false;
    loadLeaflet()
      .then((L) => {
        if (dead || !containerRef.current) return;
        const map = L.map(containerRef.current).setView([7.2906, 80.6337], 8);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(map);
        const layer = L.layerGroup().addTo(map);
        map.on('click', (e) => {
          if (editableRef.current && callbackRef.current) {
            callbackRef.current(
              Number(e.latlng.lat.toFixed(4)),
              Number(e.latlng.lng.toFixed(4)),
            );
          }
        });
        mapRef.current = map;
        layerRef.current = layer;
        renderLeafletLayers(L, map, layer, validPoints(checkpoints), true);
      })
      .catch(() => {
        if (!dead) onFail();
      });

    return () => {
      dead = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // Initialize map once; checkpoint updates are synced by the next effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!window.L || !mapRef.current || !layerRef.current) return;
    renderLeafletLayers(window.L, mapRef.current, layerRef.current, validPoints(checkpoints), !editable);
  }, [checkpoints, editable]);

  return (
    <Box
      ref={containerRef}
      role="img"
      aria-label="OpenStreetMap showing route and checkpoints"
      sx={{
        position: 'relative',
        zIndex: 0,
        width: '100%',
        height,
        borderRadius: 1.5,
        overflow: 'hidden',
        border: '1px solid #CBD5E1',
        cursor: editable ? 'crosshair' : 'grab',
      }}
    />
  );
}

function renderLeafletLayers(L, map, layer, pts, fit) {
  layer.clearLayers();
  if (pts.length === 0) return;

  const latLngs = pts.map((pt) => [pt.lat, pt.lng]);
  if (pts.length >= 2) {
    L.polyline(latLngs, { color: colors.accent, weight: 4, dashArray: '10 6' }).addTo(layer);
  }
  pts.forEach((pt, idx) => {
    const isStart = idx === 0;
    const isEnd = idx === pts.length - 1 && pts.length > 1;
    const fillColor = isStart ? colors.primary : isEnd ? colors.teal : colors.accent;
    L.circleMarker([pt.lat, pt.lng], {
      radius: isStart || isEnd ? 9 : 7,
      color: '#FFFFFF',
      weight: 2.5,
      fillColor,
      fillOpacity: 1,
    })
      .bindTooltip(`${idx + 1}. ${pt.name}`)
      .addTo(layer);
  });

  if (fit && pts.length >= 2) {
    map.fitBounds(L.latLngBounds(latLngs), { padding: [40, 40] });
  } else if (fit && pts.length === 1) {
    map.setView(latLngs[0], 11);
  }
}

function GoogleRouteMap({ checkpoints, editable, onAddPoint, onFail, height }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const overlaysRef = useRef([]);
  const callbackRef = useRef(onAddPoint);
  const editableRef = useRef(editable);

  useEffect(() => {
    callbackRef.current = onAddPoint;
    editableRef.current = editable;
  });

  useEffect(() => {
    let dead = false;
    loadGoogleMaps(KEY)
      .then((maps) => {
        if (dead || !containerRef.current) return;
        const map = new maps.Map(containerRef.current, {
          center: { lat: 7.2906, lng: 80.6337 },
          zoom: 8,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });
        map.addListener('click', (e) => {
          if (editableRef.current && callbackRef.current && e.latLng) {
            callbackRef.current(
              Number(e.latLng.lat().toFixed(4)),
              Number(e.latLng.lng().toFixed(4)),
            );
          }
        });
        mapRef.current = map;
        renderGoogleOverlays(maps, map, overlaysRef, validPoints(checkpoints), true);
      })
      .catch(() => {
        if (!dead) onFail();
      });

    return () => {
      dead = true;
      overlaysRef.current.forEach((ov) => ov.setMap(null));
      overlaysRef.current = [];
      mapRef.current = null;
    };
    // Initialize map once; checkpoint updates are synced by the next effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!window.google?.maps || !mapRef.current) return;
    renderGoogleOverlays(window.google.maps, mapRef.current, overlaysRef, validPoints(checkpoints), !editable);
  }, [checkpoints, editable]);

  return (
    <Box
      ref={containerRef}
      role="img"
      aria-label="Google Map showing route and checkpoints"
      sx={{
        width: '100%',
        height,
        borderRadius: 1.5,
        overflow: 'hidden',
        border: '1px solid #CBD5E1',
      }}
    />
  );
}

function renderGoogleOverlays(maps, map, overlaysRef, pts, fit) {
  overlaysRef.current.forEach((ov) => ov.setMap(null));
  overlaysRef.current = [];
  if (pts.length === 0) return;

  const path = pts.map((pt) => ({ lat: pt.lat, lng: pt.lng }));
  if (pts.length >= 2) {
    const dash = { path: 'M 0,-1 0,1', strokeOpacity: 1, strokeColor: colors.accent, scale: 3 };
    const line = new maps.Polyline({
      map,
      path,
      strokeOpacity: 0,
      icons: [{ icon: dash, offset: '0', repeat: '14px' }],
    });
    overlaysRef.current.push(line);
  }

  pts.forEach((pt, idx) => {
    const isStart = idx === 0;
    const isEnd = idx === pts.length - 1 && pts.length > 1;
    const fillColor = isStart ? colors.primary : isEnd ? colors.teal : colors.accent;
    const marker = new maps.Marker({
      map,
      position: { lat: pt.lat, lng: pt.lng },
      title: `${idx + 1}. ${pt.name}`,
      icon: {
        path: maps.SymbolPath.CIRCLE,
        scale: isStart || isEnd ? 9 : 7,
        fillColor,
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2.5,
      },
    });
    overlaysRef.current.push(marker);
  });

  if (fit && pts.length >= 2) {
    const bounds = new maps.LatLngBounds();
    path.forEach((pt) => bounds.extend(pt));
    map.fitBounds(bounds, 40);
  } else if (fit && pts.length === 1) {
    map.setCenter(path[0]);
    map.setZoom(11);
  }
}

export default function RouteMap({
  checkpoints = [],
  editable = false,
  onAddPoint,
  height = 360,
}) {
  const [failed, setFailed] = useState(false);
  const onFail = () => setFailed(true);

  return (
    <Box>
      {failed || PROVIDER === 'mock' ? (
        <MockRouteMap
          checkpoints={checkpoints}
          editable={editable}
          onAddPoint={onAddPoint}
          height={height}
        />
      ) : PROVIDER === 'google' && KEY ? (
        <GoogleRouteMap
          checkpoints={checkpoints}
          editable={editable}
          onAddPoint={onAddPoint}
          onFail={onFail}
          height={height}
        />
      ) : (
        <OsmRouteMap
          checkpoints={checkpoints}
          editable={editable}
          onAddPoint={onAddPoint}
          onFail={onFail}
          height={height}
        />
      )}
      <Box sx={{ display: 'flex', gap: 2.5, mt: 1, flexWrap: 'wrap' }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: colors.primary, display: 'inline-block' }} />
          Origin
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: colors.accent, display: 'inline-block' }} />
          Checkpoint
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
          <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: colors.teal, display: 'inline-block' }} />
          Destination
        </Typography>
        {editable && (
          <Typography variant="caption" color="secondary" fontWeight={600} sx={{ ml: 'auto' }}>
            Click map to add checkpoint
          </Typography>
        )}
      </Box>
    </Box>
  );
}
