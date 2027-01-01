const prefix = 'life-wise:' + self.registration.scope + ':';
const version = prefix + 'ed27853776ee6498f2537096c04a8cc83657b8442c3d36d409facf22a3bb531a';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll([
    './', './index.html', './app.js', './assistant.js', './core.js', './style.css',
    './web.js', './web.css', './app.webmanifest', './icon-192.png', './icon-512.png'
  ])));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== version)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(version).then(async cache =>
    await cache.match(event.request) || fetch(event.request)));
});
