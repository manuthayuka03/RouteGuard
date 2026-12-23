import axios from 'axios';

// All alert data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.
// The address comes from web/.env (VITE_API_URL).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

export const REVIEW_STATUSES = ['Under Review', 'Resolved', 'Requires Further Investigation'];

// Contract date format: 2026-10-29T10:42:00 (local time, no "Z")
function nowIso() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

// All alerts, newest first. "_expand=vehicle" adds alert.vehicle
// (with registrationNumber, type) when that vehicle exists in the mock data.
export async function getAlerts() {
  const { data } = await api.get('/alerts', {
    params: { _expand: 'vehicle', _sort: 'createdAt', _order: 'desc' },
  });
  return data;
}

// One alert by id (for the Details and Review pages).
export async function getAlertById(id) {
  const { data } = await api.get(`/alerts/${encodeURIComponent(id)}`, {
    params: { _expand: 'vehicle' },
  });
  return data;
}

// Saves an officer's review. "Resolved" closes the alert; the other two
// choices keep it Open.
export async function submitAlertReview(id, { reviewStatus, officerNotes, resolutionSummary }) {
  const { data } = await api.patch(`/alerts/${encodeURIComponent(id)}`, {
    reviewStatus,
    officerNotes,
    resolutionSummary,
    reviewedAt: nowIso(),
    status: reviewStatus === 'Resolved' ? 'Resolved' : 'Open',
  });
  return data;
}