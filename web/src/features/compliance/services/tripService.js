import axios from 'axios';

// All trip data goes through this file. When the real "trips" data exists,
// only this file needs to change.
// SAMPLE DATA: right now trips come from the temporary "tripReports"
// collection in web/mock/data/compliance.json.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

// All trips, newest first. "_expand=vehicle" adds trip.vehicle when it exists.
export async function getTrips() {
  const { data } = await api.get('/tripReports', {
    params: { _expand: 'vehicle', _sort: 'startTime', _order: 'desc' },
  });
  return data;
}

// One trip by id.
export async function getTripById(id) {
  const { data } = await api.get(
    `/tripReports/${encodeURIComponent(id)}?_expand=vehicle`
  );
  return data;
}

// Alerts and incidents that belong to one trip (for "Related Alerts & Incidents").
export async function getTripAlerts(tripId) {
  const { data } = await api.get('/alerts', { params: { tripId } });
  return data;
}

// Minutes between expected and actual arrival. Positive = late, negative = early.
export function arrivalDelayMinutes(trip) {
  if (!trip.actualArrival) return null;
  return Math.round(
    (new Date(trip.actualArrival) - new Date(trip.expectedArrival)) / 60000
  );
}

// Trip length in minutes (start to actual arrival).
export function durationMinutes(trip) {
  if (!trip.actualArrival) return null;
  return Math.round(
    (new Date(trip.actualArrival) - new Date(trip.startTime)) / 60000
  );
}