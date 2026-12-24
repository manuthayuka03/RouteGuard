import { useEffect, useState } from 'react';
import api from '../../services/api';

// refreshMs (optional): fetch again every N milliseconds.
export default function useApi(path, refreshMs) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    const load = () =>
      api.get(path)
        .then((res) => live && setState({ data: res.data, error: null }))
        .catch((error) => live && setState((s) => ({ data: s.data, error })));
    load();
    const timer = refreshMs ? setInterval(load, refreshMs) : null;
    return () => { live = false; clearInterval(timer); };
  }, [path, refreshMs]);
  return state;
}