// Speichert die Seite auf dem Handy, damit sie nach dem ersten Laden auch ohne Internet startet.
// Kartenbilder und Suche (OpenStreetMap) werden bewusst NICHT gespeichert.
const VERSION = 'orte-v10';
const DATEIEN = ['./', 'index.html', 'catalog.json', 'places.json', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png', 'leaflet/leaflet.js', 'leaflet/leaflet.css'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // fremde Adressen (Karte, Suche) normal laden
  // Erst im Netz nachsehen (damit Updates ankommen), ohne Netz aus dem Speicher
  e.respondWith(
    fetch(e.request).then(res => {
      const kopie = res.clone();
      caches.open(VERSION).then(c => c.put(e.request, kopie));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
