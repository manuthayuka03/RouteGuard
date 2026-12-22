import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function useApi(path) {
  const [state, setState] = useState({ data: null, error: null });
  useEffect(() => {
    let live = true;
    api.get(path)
      .then((res) => live && setState({ data: res.data, error: null }))
      .catch((error) => live && setState({ data: null, error }));
    return () => { live = false; };
  }, [path]);
  return state;
}