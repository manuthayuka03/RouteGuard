import api from '../../../services/api';

// All vehicle data goes through this file. When the real Spring Boot API
// arrives, only this file needs to change.
export const getVehicles = () => api.get('/vehicles').then((res) => res.data);

export const getVehicle = (id) =>
  api.get(`/vehicles/${encodeURIComponent(id)}`).then((res) => res.data);
