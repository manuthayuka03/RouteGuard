import axios from 'axios';

// All incident data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.
// The address comes from web/.env (VITE_API_URL).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

export const INCIDENT_STATUSES = ['Open', 'Reviewing', 'Resolved'];

// The officers an incident can be assigned to.
// SAMPLE LIST: there is no officers data for us yet (Member 1 owns officers).
// Later this should be loaded from the /officers collection.
export const OFFICERS = ['D. Jayasinghe', 'S. Dissanayake', 'R. Senanayake'];

// Contract date format: 2026-10-29T10:42:00 (local time, no "Z")
function nowIso() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// All incidents, newest update first.
// "_expand=vehicle" adds incident.vehicle (when that vehicle exists).
export async function getIncidents() {
  const { data } = await api.get('/incidents', {
    params: { _expand: 'vehicle', _sort: 'updatedAt', _order: 'desc' },
  });
  return data;
}

// One incident by id, together with its related alert.
// "_expand=alert" works because incident.alertId points to an alert.
export async function getIncidentById(id) {
  const { data } = await api.get(
    `/incidents/${encodeURIComponent(id)}?_expand=vehicle&_expand=alert`
  );
  return data;
}

// Saves the officer's work on an incident.
// If the status is "Resolved", we also save the resolution date.
export async function updateIncident(id, { assignedOfficer, status, findings, actionsTaken }) {
  const now = nowIso();
  const { data } = await api.patch(`/incidents/${encodeURIComponent(id)}`, {
    assignedOfficer,
    status,
    findings,
    actionsTaken,
    updatedAt: now,
    resolvedAt: status === 'Resolved' ? now : null,
  });
  return data;
}

// When an incident is Resolved, its alert is closed too,
// so the alert and the incident never disagree.
export async function resolveAlert(alertId) {
  const { data } = await api.patch(`/alerts/${encodeURIComponent(alertId)}`, {
    status: 'Resolved',
  });
  return data;
}
// The incident that belongs to one alert (or null if there is none yet).
export async function getIncidentByAlertId(alertId) {
  const { data } = await api.get('/incidents', { params: { alertId } });
  return data[0] ?? null;
}

// Opens a new incident for an alert. Status starts as Open, no officer yet.
// The new id is INC-004, INC-005 ... (next number after the highest one).
export async function createIncidentFromAlert(alert) {
  const { data: all } = await api.get('/incidents');
  const highest = all.reduce(
    (max, item) => Math.max(max, Number(item.id.replace('INC-', '')) || 0),
    0
  );
  const id = `INC-${String(highest + 1).padStart(3, '0')}`;

  const { data } = await api.post('/incidents', {
    id,
    alertId: alert.id,
    vehicleId: alert.vehicleId,
    type: alert.type,
    severity: alert.severity,
    assignedOfficer: null,
    status: 'Open',
    updatedAt: nowIso(),
    findings: null,
    actionsTaken: null,
    resolvedAt: null,
  });
  return data;
}