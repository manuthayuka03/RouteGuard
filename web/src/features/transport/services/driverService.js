import api from '../../../services/api';

// All driver data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.

// Allowed status values (see docs/data-contract.md)
export const DRIVER_STATUSES = ['Active', 'Inactive', 'Review'];

export const getDrivers = () => api.get('/drivers').then((res) => res.data);

export const getDriver = (id) =>
  api.get(`/drivers/${encodeURIComponent(id)}`).then((res) => res.data);

export const createDriver = (driver) =>
  api.post('/drivers', driver).then((res) => res.data);

export const updateDriver = (id, driver) =>
  api.put(`/drivers/${encodeURIComponent(id)}`, driver).then((res) => res.data);
