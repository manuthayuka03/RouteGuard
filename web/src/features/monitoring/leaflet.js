 // Loads Leaflet (the library that draws OpenStreetMap) from a CDN, without adding any npm package.
const BASE = 'https://unpkg.com/leaflet@1.9.4/dist/';
let pending;

export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  pending ??= new Promise((resolve, reject) => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = `${BASE}leaflet.css`;
    css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    css.crossOrigin = '';
    document.head.appendChild(css);

    const script = document.createElement('script');
    script.src = `${BASE}leaflet.js`;
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.onload = () => resolve(window.L);
    script.onerror = () => reject(new Error('Could not load Leaflet'));
    document.head.appendChild(script);
  });
  return pending;
}