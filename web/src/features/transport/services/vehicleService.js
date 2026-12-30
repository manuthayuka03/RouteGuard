import api from '../../../services/api';

// All vehicle data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.

// Allowed status values (see docs/data-contract.md)
export const VEHICLE_STATUSES = ['Active', 'Maintenance', 'Inactive'];

export const VEHICLE_TYPES = [
  'Lorry',
  'Delivery van',
  'Light truck',
  'Goods truck',
  'Passenger bus',
  'Passenger van',
];

export const getVehicles = () => api.get('/vehicles').then((res) => res.data);

export const getVehicle = (id) =>
  api.get(`/vehicles/${encodeURIComponent(id)}`).then((res) => res.data);

export const createVehicle = (vehicle) =>
  api.post('/vehicles', vehicle).then((res) => res.data);

export const updateVehicle = (id, vehicle) =>
  api.put(`/vehicles/${encodeURIComponent(id)}`, vehicle).then((res) => res.data);
