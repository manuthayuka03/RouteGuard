export const clock = (iso) =>
    new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  
  export const label12 = (hhmm) => clock(`2026-01-01T${hhmm}:00`);
  
  export const movementOf = (v) => (v.gps === 'Online' ? v.movement : 'GPS Unavailable');
  
  export const toneOf = {
    'On Route': 'success',
    Stopped: 'warning',
    'Route Deviation': 'error',
    'GPS Unavailable': 'neutral',
  };