import { useEffect, useMemo, useState } from 'react';
import useApi from './useApi';

// Demo mode (default): vehicles from the API are moved along their route every second.
// Real backend: set VITE_SIMULATE_LIVE=false in web/.env and the pages re-fetch every 3 seconds instead.
const SIMULATE = import.meta.env.VITE_SIMULATE_LIVE !== 'false';
const STEP = 0.006; // share of the route covered each second

const along = (route, f) => {
  const x = Math.min(Math.max(f, 0), 1) * (route.length - 1);
  const i = Math.min(Math.floor(x), route.length - 2);
  const r = x - i;
  return [0, 1].map((j) => route[i][j] + (route[i + 1][j] - route[i][j]) * r);
};

export default function useLiveVehicles() {
  const { data, error } = useApi('/monitoringVehicles', SIMULATE ? 0 : 3000);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!SIMULATE) return undefined;
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const vehicles = useMemo(() => {
    if (!data || !SIMULATE) return data;
    return data.map((v, index) => {
      if (v.gps !== 'Online' || v.movement === 'Stopped') return v;
      const bend = v.compliance === 'Deviation' ? 0.09 : 0.025;
      const at = (f) => {
        const [lat, lng] = along(v.plannedRoute, f);
        return [+(lat - bend * Math.sin(Math.PI * f)).toFixed(5), +lng.toFixed(5)];
      };
      const f0 = v.progressPercent / 100;
      const n = Math.min(seconds, Math.ceil((1 - f0) / STEP));
      const f = Math.min(1, f0 + n * STEP);
      const [lat, lng] = at(f);
      const walked = Array.from({ length: n + 1 }, (_, i) => at(Math.min(1, f0 + i * STEP)));
      return {
        ...v,
        lat,
        lng,
        actualRoute: [...v.actualRoute.slice(0, -1), ...walked],
        progressPercent: Math.round(f * 100),
        distanceRemainingKm: Math.round(115 * (1 - f)),
        speedKmh: f >= 1 ? 0 : Math.max(0, v.speedKmh + ((seconds + index) % 5) - 2),
        recordedAt: new Date(new Date(v.recordedAt).getTime() + seconds * 1000),
      };
    });
  }, [data, seconds]);

  return { vehicles, error, simulated: SIMULATE };
}