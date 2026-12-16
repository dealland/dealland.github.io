// The site is not an installable app any more (2026-12-16: no affiliate links inside installable apps). This replaces
// the old service worker in the browsers that have it: it empties its cache and removes itself. Keep it online.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.map((name) => caches.delete(name))))
    .then(() => self.registration.unregister()));
});
