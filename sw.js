// Keeps a copy of the shop on the visitor's device, so it opens at once and without internet.
// Every visit is served from that copy. After the page has opened it asks for a restock,
// and anything that changed online is there the next time.

const CUPBOARD = 'forty-dips';
const FILES = ['./', 'days.js', 'room.js', 'wax.js', 'dip.js', 'shop.js', 'logo.svg', 'manifest.webmanifest', '404.html',
  'art/trim.svg', 'art/pool.svg', 'art/still.svg', 'art/stop.svg', 'icon-192.png',
  'fonts/shrikhand.woff2', 'fonts/hind-500.woff2', 'fonts/hind-700.woff2'];

self.addEventListener('install', e => e.waitUntil(caches.open(CUPBOARD).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const { method, url, mode } = e.request;
  if (method !== 'GET' || new URL(url).origin !== location.origin) return;
  const home = new URL('./', location).pathname, path = new URL(url).pathname;
  if (mode === 'navigate' && path !== home && path !== home + 'index.html') {
    e.respondWith(fetch(e.request).catch(() => caches.match('404.html')));   // some other address: ask, or say it's gone
    return;
  }
  e.respondWith(caches.open(CUPBOARD).then(c => c.match(mode === 'navigate' ? './' : e.request)).then(kept => kept || fetch(e.request)));
});

// All or nothing, so the page never ends up with half of an old version and half of a new one.
self.addEventListener('message', e => {
  if (e.data !== 'restock') return;
  e.waitUntil((async () => {
    const fresh = await Promise.all(FILES.map(f => fetch(f, { cache: 'no-cache' })));
    if (!fresh.every(r => r.ok)) return;
    const c = await caches.open(CUPBOARD);
    await Promise.all(FILES.map((f, i) => c.put(f, fresh[i])));
  })().catch(() => { /* no internet: keep what we have */ }));
});
