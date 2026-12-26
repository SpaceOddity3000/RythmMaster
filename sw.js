/* Rhythmus-App v1.5 – by Claude
   Speichert die App auf dem Gerät, damit sie ohne Internet startet.
   Bei jeder Revision VERSION hier und in index.html anpassen, sonst holen sich die Geräte kein Update. */
const VERSION = '1.5';
const PREFIX = 'rhythmus-app-';
const CACHE = PREFIX + VERSION;
const FILES = ['index.html', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
const urlOf = f => new URL(f, self.registration.scope).href;

self.addEventListener('install', e => {
  // 'reload' umgeht den Browser-Cache; fehlt eine Datei, bleibt die alte Version aktiv
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(urlOf(f), {cache: 'reload'}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url), clean = u.origin + u.pathname;
  const key = clean === self.registration.scope ? urlOf('index.html') : clean;
  if (!FILES.some(f => urlOf(f) === key)) return;   // alles andere normal aus dem Netz
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(r => r || fetch(e.request)));
});
