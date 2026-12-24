// Keeps the games playable offline. Online visits always get the newest files.
const CACHE = 'meadow-5';
const FILES = ['./', 'index.html', 'css/style.css', 'fonts/itim.woff2', 'fonts/quicksand.woff2', 'manifest.webmanifest', 'icons/icon-192.png',
  ...['main', 'art', 'state', 'sound', 'ui', 'fx', 'games/bake', 'games/garden', 'games/shop', 'games/rainbow', 'games/puddle', 'games/picnic', 'games/train', 'games/bees'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('meadow-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(e.request, { cache: 'no-cache' });
      if (r.ok) e.waitUntil(cache.put(e.request, r.clone()));
      return r;
    } catch { return (await cache.match(e.request, { ignoreSearch: true })) || Response.error(); }
  })());
});
