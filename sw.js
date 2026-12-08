// Deal Land service worker: makes the site installable and readable offline. Network first, always: with a
// connection the pages and offers.json are the fresh ones; the cached copy is used only when the network fails.
const CACHE = 'dealland-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;  // Amazon photos etc.
  // Pages are asked to the server every time (no-cache: a quick check, the page comes again only if it changed);
  // without it the browser would reuse its own copy for up to 10 minutes (GitHub Pages' cache time).
  const fresh = request.mode === 'navigate' ? fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(request);
  event.respondWith(fresh
    .then((response) => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    })
    .catch(() => caches.match(request, { ignoreSearch: true })
      .then((cached) => cached || (request.mode === 'navigate' ? caches.match('/', { ignoreSearch: true }) : undefined))
      .then((cached) => cached || Response.error())));
});
