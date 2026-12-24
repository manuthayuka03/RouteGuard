import { useState } from 'react';
import { Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import StatusBadge from '../../../components/StatusBadge';
import usePagedList from '../usePagedList';
import { clock } from '../format';
import Loading from './Loading';
import { DetailDialog, FilterBar, ListCard, Pager } from './ListParts';
import { dateLabel, tone } from '../listHelpers';

const LIMIT = 8;
const two = (top, bottom) => (
  <><Typography variant="body2">{top}</Typography><Typography variant="caption" color="text.secondary">{bottom}</Typography></>
);

export default function TripsPanel({ options, today, liveIds }) {
  const navigate = useNavigate();
  const initial = { q: '', tripDate: today, driverName: '', routeName: '', status: '' };
  const [draft, setDraft] = useState(initial);
  const [applied, setApplied] = useState(initial);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const list = usePagedList('/tripSchedule', { ...applied, _page: page, _limit: LIMIT, _sort: 'id', _order: 'desc' });
  const apply = () => { setApplied(draft); setPage(1); };

  const badge = (value) => <StatusBadge status={value} tone={tone[value]} />;
  const columns = [
    { key: 'id', label: 'Trip ID / date', render: (r) => two(r.id, dateLabel(r.tripDate)) },
    { key: 'vehicleRegistration', label: 'Vehicle / Driver', render: (r) => two(r.vehicleRegistration ?? '—', r.driverName ?? (r.vehicleId ? 'No driver assigned' : 'Unassigned')) },
    { key: 'origin', label: 'Origin → Destination', render: (r) => two(r.origin, `→ ${r.destination}`) },
    { key: 'authorizedRoute', label: 'Authorized Route' },
    { key: 'startTime', label: 'Departure / Expected Arrival', render: (r) => two(clock(r.startTime), clock(r.expectedArrival)) },
    { key: 'status', label: 'Trip Status', render: (r) => badge(r.status) },
    { key: 'authorizationStatus', label: 'Authorization', render: (r) => badge(r.authorizationStatus) },
    { key: 'actions', label: 'Actions', render: (r) => <Button size="small" onClick={() => setSelected(r)}>View Details</Button> },
  ];

  return (
    <>
      <FilterBar values={draft} onChange={setDraft} onApply={apply} fields={[
        { key: 'q', label: 'Search trips', type: 'text', placeholder: 'Search Trip ID, vehicle or driver' },
        { key: 'tripDate', label: 'Trip date', type: 'date' },
        { key: 'driverName', label: 'Driver', type: 'select', all: 'All drivers', options: options.drivers },
        { key: 'routeName', label: 'Route', type: 'select', all: 'All routes', options: options.routes },
        { key: 'status', label: 'Trip status', type: 'select', all: 'All statuses', options: options.tripStatuses },
      ]} />
      {list.error ? <Loading error={list.error} /> : (
        <ListCard title="Transportation trips" summary={`${applied.tripDate ? dateLabel(applied.tripDate) : 'All dates'} · ${list.total} trips · Times in Sri Lanka (UTC+5:30)`} loading={list.loading}>
          <DataTable columns={columns} rows={list.rows} emptyText="No trips match these filters" />
          <Pager page={page} limit={LIMIT} total={list.total} noun="trips" onPage={setPage} />
        </ListCard>
      )}
      {selected && (
        <DetailDialog title={selected.id} onClose={() => setSelected(null)} items={[
          ['Date', dateLabel(selected.tripDate)], ['Vehicle', selected.vehicleRegistration ?? 'Not assigned'], ['Driver', selected.driverName ?? 'Not assigned'],
          ['Route', selected.routeName], ['Authorized route', selected.authorizedRoute],
          ['Departure', clock(selected.startTime)], ['Expected arrival', clock(selected.expectedArrival)],
          ['Trip status', badge(selected.status)], ['Authorization', badge(selected.authorizationStatus)],
        ]}>
          {liveIds.has(selected.vehicleId) && ['In Progress', 'Delayed'].includes(selected.status) && (
            <Button variant="contained" onClick={() => navigate(`/officer/live-monitoring/vehicles/${selected.vehicleId}`)}>Open live tracking</Button>
          )}
        </DetailDialog>
      )}
    </>
  );
}
