const prefix = 'life-wise:' + self.registration.scope + ':';
const version = prefix + '69f617ec6817dde52cace93963cb3e5fd963eeb4a39197ececbc185b13c18018';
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
