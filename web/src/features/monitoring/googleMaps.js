// Loads the Google Maps JavaScript API once, without adding any npm package.
let pending;

export function loadGoogleMaps(key) {
  if (window.google?.maps) return Promise.resolve(window.google.maps);
  pending ??= new Promise((resolve, reject) => {
    window.__routeGuardMapsReady = () => resolve(window.google.maps);
    window.gm_authFailure = () => reject(new Error('Google Maps rejected the API key'));
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__routeGuardMapsReady&v=weekly`;
    script.async = true;
    script.onerror = () => reject(new Error('Could not load Google Maps'));
    document.head.appendChild(script);
  });
  return pending;
}