// Offline support. The network comes first, so changes show up as soon as the phone is online.
// The saved copy is used when there is no connection or the network is slow.
const CACHE = 'tuin-v1';
const WAIT_MS = 3000;
const SHELL = ['./', 'index.html', 'styles.css', 'app.js', 'bloom.js', 'plants.json',
  'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

// Save artwork that is not stored yet, so plants never opened before also work offline.
async function saveArt(data) {
  const cache = await caches.open(CACHE);
  const paths = new Set(data.plants.flatMap((p) => [p.art.symbol, p.art.illustration]).filter(Boolean));
  await Promise.allSettled([...paths].map(async (path) => {
    if (!(await cache.match(path))) await cache.add(path);
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(SHELL.map((path) => new Request(path, { cache: 'reload' })));
    await saveArt(await (await cache.match('plants.json')).json());
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith('tuin-') && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

async function fromNetwork(event) {
  const { request } = event;
  const response = await fetch(request.url, { cache: 'no-cache' });
  if (response.ok) {
    const cache = await caches.open(CACHE);
    const url = new URL(request.url);
    await cache.put(url.origin + url.pathname, response.clone());
    if (url.pathname.endsWith('/plants.json')) event.waitUntil(response.clone().json().then(saveArt));
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const scope = self.registration.scope;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.url.startsWith(`${scope}tests/`)) return;
  const network = fromNetwork(event);
  event.waitUntil(network.catch(() => {}));
  event.respondWith((async () => {
    const saved = await caches.match(request, { ignoreSearch: true });
    if (!saved) return network;
    // Artwork rarely changes: show the saved copy at once and refresh it in the background.
    if (request.url.includes('/art/')) return saved;
    const slow = new Promise((resolve) => { setTimeout(resolve, WAIT_MS, saved); });
    return Promise.race([network.then((r) => (r.ok ? r : saved)).catch(() => saved), slow]);
  })());
});
