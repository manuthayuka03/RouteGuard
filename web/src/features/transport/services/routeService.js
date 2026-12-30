import api from '../../../services/api';

// All route data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.

// Allowed status values (see docs/data-contract.md)
export const ROUTE_STATUSES = ['Active', 'Draft', 'Inactive'];

export const getRoutes = () => api.get('/routes').then((res) => res.data);

export const getRoute = (id) =>
  api.get(`/routes/${encodeURIComponent(id)}`).then((res) => res.data);

export const createRoute = (route) =>
  api.post('/routes', route).then((res) => res.data);

export const updateRoute = (id, route) =>
  api.put(`/routes/${encodeURIComponent(id)}`, route).then((res) => res.data);
