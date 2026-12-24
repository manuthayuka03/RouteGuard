import { useEffect, useState } from 'react';
import api from '../../services/api';

// Asks the API for one page of a list, with filters.
// Mock server today: ?_page=1&_limit=8&q=search&status=Active, total in the X-Total-Count header.
// The real backend should accept the same query and return the same header.
export default function usePagedList(path, params) {
  const key = JSON.stringify(Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v != null)));
  const [state, setState] = useState({ key: null, rows: [], total: 0, error: null });

  useEffect(() => {
    let live = true;
    api.get(path, { params: JSON.parse(key) })
      .then((res) => live && setState({ key, rows: res.data, total: Number(res.headers['x-total-count'] ?? res.data.length), error: null }))
      .catch((error) => live && setState({ key, rows: [], total: 0, error }));
    return () => { live = false; };
  }, [path, key]);

  return { ...state, loading: state.key !== key };
}
