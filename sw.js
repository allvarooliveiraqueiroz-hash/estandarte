// Guarda o jogo no aparelho: abre rápido e funciona sem internet depois que os arquivos já foram baixados uma vez.
const V = 'estandarte-7a2aa3b4', PESADO = /\/(mod|voz|tex)\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('range') || !(u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  const rede = c => fetch(q).then(r => { if (r.ok && r.status === 200) c.put(q, r.clone()).catch(() => {}); return r; });
  e.respondWith(caches.open(V).then(async c => { const g = await c.match(q, { ignoreSearch: q.mode === 'navigate' }); if (g && (PESADO.test(u.pathname) || u.origin !== location.origin)) return g; try { return await rede(c); } catch (x) { if (g) return g; throw x; } }));
});
