export type TripStatus = 'Scheduled' | 'Active';

export type Trip = {
  id: string;
  title: string;
  pickup: string;
  destination: string;
  departure: string;
  vehicle: string;
  status: TripStatus;
};

// Temporary assigned trip data
export const TRIPS: Trip[] = [
  {
    id: 'TRIP-2026-001',
    title: 'Colombo to Kandy',
    pickup: 'Colombo Warehouse',
    destination: 'Kandy Distribution Centre',
    departure: '09:00 AM',
    vehicle: 'WP NC-4582',
    status: 'Scheduled',
  },
  {
    id: 'TRIP-2026-002',
    title: 'Kandy to Kurunegala',
    pickup: 'Kandy Distribution Centre',
    destination: 'Kurunegala Warehouse',
    departure: '01:30 PM',
    vehicle: 'WP NC-4582',
    status: 'Scheduled',
  },
  {
    id: 'TRIP-2026-003',
    title: 'Kurunegala to Colombo',
    pickup: 'Kurunegala Warehouse',
    destination: 'Colombo Warehouse',
    departure: '04:00 PM',
    vehicle: 'WP NC-4582',
    status: 'Scheduled',
  },
];