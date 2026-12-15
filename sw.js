// Guarda os arquivos do app pra abrir rápido e funcionar sem internet (os dados do servidor continuam online).
const CACHE = 'myhybw-v25';
const FILES = ['./', './index.html', './styles.css', './app.js', './avatar.js', './data.js', './plan.js', './diet.js', './config.js', './manifest.webmanifest', './icons/icon.svg', './icons/icon-192.png', './img/capa-forca.jpg', './img/capa-corrida.jpg', './img/capa-hibrida.jpg', './img/capa-login.jpg'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
