// Guarda o jogo no aparelho: abre rápido e funciona sem internet depois que os arquivos já foram baixados uma vez.
const V = 'estandarte-__V__', PESADO = /\/(mod|voz|tex)\//;
const BASE = __BASE__; // tudo menos as vozes, que entram conforme tocam
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => Promise.all(BASE.map(async f => { if (!PESADO.test('/' + f) || !(await c.match(f))) await c.add(f).catch(() => {}); })))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || q.headers.has('range') || !(u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  const rede = c => fetch(q).then(r => { if (r.ok && r.status === 200) c.put(q, r.clone()).catch(() => {}); return r; });
  e.respondWith(caches.open(V).then(async c => { const g = await c.match(q, { ignoreSearch: q.mode === 'navigate' }); if (g && (PESADO.test(u.pathname) || u.origin !== location.origin)) return g; try { return await rede(c); } catch (x) { if (g) return g; throw x; } }));
});
