import { useState } from 'react';
import { Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import usePagedList from '../usePagedList';
import Loading from './Loading';
import { DetailDialog, FilterBar, ListCard, Pager } from './ListParts';
import { tone } from '../listHelpers';

const LIMIT = 8;
const blank = { q: '', type: '', gpsStatus: '', status: '' };

export default function VehiclesPanel({ options }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(blank);
  const [applied, setApplied] = useState(blank);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const list = usePagedList('/vehicleRegistry', { ...applied, _page: page, _limit: LIMIT, _sort: 'id', _order: 'asc' });
  const apply = () => { setApplied(draft); setPage(1); };

  const badge = (value) => (value ? <StatusBadge status={value} tone={tone[value]} /> : '—');
  const columns = [
    { key: 'registrationNumber', label: 'Vehicle Registration Number' },
    { key: 'type', label: 'Vehicle Type' },
    { key: 'driverName', label: 'Assigned Driver', render: (r) => r.driverName ?? '—' },
    { key: 'trackerId', label: 'GPS Tracker ID' },
    { key: 'gpsStatus', label: 'GPS Status', render: (r) => badge(r.gpsStatus) },
    { key: 'status', label: 'Vehicle Status', render: (r) => badge(r.status) },
    { key: 'currentTripId', label: 'Current Trip', render: (r) => (r.currentTripId
      ? <><Typography variant="body2">{r.currentTripId}</Typography><Typography variant="caption" color="text.secondary">{r.currentRoute}</Typography></>
      : <Typography variant="caption" color="text.secondary">No current trip</Typography>) },
    { key: 'actions', label: 'Actions', render: (r) => <Button size="small" onClick={() => setSelected(r)}>View Details</Button> },
  ];

  return (
    <>
      <FilterBar values={draft} onChange={setDraft} onApply={apply} fields={[
        { key: 'q', label: 'Search vehicles', type: 'text', placeholder: 'Registration number, driver or tracker ID' },
        { key: 'type', label: 'Vehicle type', type: 'select', all: 'All types', options: options.vehicleTypes },
        { key: 'gpsStatus', label: 'GPS status', type: 'select', all: 'All GPS statuses', options: options.gpsStatuses },
        { key: 'status', label: 'Vehicle status', type: 'select', all: 'All statuses', options: options.vehicleStatuses },
      ]} />
      {list.error ? <Loading error={list.error} /> : (
        <ListCard title="Registered vehicles" summary={`${list.total} vehicles`} loading={list.loading}>
          <DataTable columns={columns} rows={list.rows} emptyText="No vehicles match these filters" />
          <Pager page={page} limit={LIMIT} total={list.total} noun="vehicles" onPage={setPage} />
        </ListCard>
      )}
      {selected && (
        <DetailDialog title={selected.registrationNumber} onClose={() => setSelected(null)} items={[
          ['Vehicle type', selected.type], ['Assigned driver', selected.driverName ?? 'Not assigned'], ['GPS tracker', selected.trackerId],
          ['GPS status', badge(selected.gpsStatus)], ['Vehicle status', badge(selected.status)],
          ['Current trip', selected.currentTripId ? `${selected.currentTripId} · ${selected.currentRoute}` : 'No current trip'],
        ]}>
          {selected.liveTracked && (
            <Button variant="contained" onClick={() => navigate(`/officer/live-monitoring/vehicles/${selected.id}`)}>Open live tracking</Button>
          )}
        </DetailDialog>
      )}
    </>
  );
}
