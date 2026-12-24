// Dour offline support. offlinePlugin.ts fills in the version and the file list at build time.
const PREFIX = 'dour-turn-';
const CACHE = PREFIX + '__VERSION__';
const FILES = __FILES__;
const NETWORK_TIMEOUT_MS = 3000;

const fillCache = async () => {
  const cache = await caches.open(CACHE);
  const missing = [];
  for (const file of FILES) {
    if (!(await cache.match(file))) missing.push(new Request(file, { cache: 'reload' }));
  }
  if (missing.length > 0) await cache.addAll(missing);
};

self.addEventListener('install', event => {
  event.waitUntil(fillCache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  // The other games on this site keep their own caches: remove only old ones of this game
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const cachedPage = async request => {
  const cache = await caches.open(CACHE);
  return (await cache.match(request, { ignoreSearch: true })) || cache.match('./index.html');
};

// Pages come from the network first, so an update shows on the next visit
const pageResponse = async request => {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), NETWORK_TIMEOUT_MS); });
  const network = fetch(request);
  try {
    const response = await Promise.race([network, timeout]);
    if (response.status >= 500) throw new Error('server error');
    return response;
  } catch {
    return (await cachedPage(request)) || network;
  } finally {
    clearTimeout(timer);
  }
};

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  if (request.mode === 'navigate') {
    event.respondWith(pageResponse(request));
    // Another game on this site may have cleared the storage: fill it again
    event.waitUntil(fillCache().catch(() => {}));
    return;
  }

  event.respondWith(
    caches.open(CACHE).then(cache => cache.match(request, { ignoreSearch: true })).then(hit => hit || fetch(request))
  );
});
