/* İnternet yokken de açılsın diye uygulamanın dosyalarını telefonda tutar. Kayıtlara dokunmaz. */
const SURUM = 'nakliye-589167b04b38';
const DOSYA = ['./', 'index.html', 'stil.css', 'iller.js', 'cekirdek.js', 'depo.js', 'ornek.js', 'ekranlar.js', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYA.map(d => new Request(d, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('nakliye-') && k !== SURUM).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', location).pathname)) return;
  e.respondWith(caches.open(SURUM).then(c => c.match(e.request, { ignoreSearch: true }).then(k => k || (e.request.mode === 'navigate' ? c.match('index.html') : null) || fetch(e.request))));
});
