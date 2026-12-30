import api from '../../../services/api';

// All trip authorization data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.

// Allowed status values (see docs/data-contract.md)
export const AUTHORIZATION_STATUSES = [
  'Pending',
  'Authorized',
  'Assigned',
  'Rejected',
  'Cancelled',
];

export const getTripAuthorizations = () =>
  api.get('/tripAuthorizations').then((res) => res.data);

export const getTripAuthorization = (id) =>
  api.get(`/tripAuthorizations/${encodeURIComponent(id)}`).then((res) => res.data);

export const createTripAuthorization = (authorization) =>
  api.post('/tripAuthorizations', authorization).then((res) => res.data);

export const updateTripAuthorization = (id, authorization) =>
  api.put(`/tripAuthorizations/${encodeURIComponent(id)}`, authorization).then((res) => res.data);
