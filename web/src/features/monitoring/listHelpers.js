export const dateLabel = (isoDate) =>
  new Date(`${isoDate.slice(0, 10)}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

export const tone = {
  Online: 'success', 'No signal': 'warning', Offline: 'neutral',
  Active: 'success', Maintenance: 'warning', Inactive: 'neutral',
  'In Progress': 'info', Delayed: 'warning', Scheduled: 'info', Unassigned: 'neutral', Completed: 'success',
  Authorized: 'success', Pending: 'warning',
};
