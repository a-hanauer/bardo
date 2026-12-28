const CACHE = 'bardo-v69';
const FILES = ['./', 'index.html', 'style.css', 'timbres.js', 'comandantes.js', 'historico.js', 'abas.js', 'som.js', 'ajuda.js', 'dados.js', 'comeco.js', 'inicio.js', 'musica.js', 'balada.js', 'cancao.js', 'estandarte.js', 'grupo.js', 'app.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-512.png',
  'fonts/bricolage-grotesque-latin-600-normal.woff2', 'fonts/bricolage-grotesque-latin-800-normal.woff2', 'fonts/fraunces-latin-900.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(
  // O domínio é dividido com outros apps: só apaga caches do próprio Bardo
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bardo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())
));

// Rede primeiro (atualizações aparecem na hora); sem internet, usa a cópia salva
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
