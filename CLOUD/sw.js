/* FonoSmart · App de muestras · VERSIÓN CLOUD · sw v3 (cloud-23t, 1-ene-2027 · ronda v22, punto 1)
   Va en la MISMA carpeta de GitHub que index.html y app.bin.
   - index.html (liviano, ~25 KB): con internet se trae la versión publicada (espera hasta 3 s); sin internet, la guardada.
   - app.bin?v=…: la app cifrada. Se guarda la primera vez; desde la 2.ª apertura sale al instante y sin red.
     Cuando se publica otra versión, cambia ?v= y se descarga la nueva; las anteriores se borran. */
const CACHE = "fonosmart-cloud-v3";
const APP = "./";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(APP, {cache: "reload"}))).catch(() => {})); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.indexOf("fonosmart-cloud") === 0) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const url = new URL(r.url);
  if (url.origin === location.origin && /\/app\.bin$/.test(url.pathname)){
    e.respondWith((async () => {
      const c = await caches.open(CACHE);
      const guardada = await c.match(r.url);
      if (guardada) return guardada;
      const resp = await fetch(r.url, {cache: "no-store"});
      if (resp && resp.ok){
        await c.put(r.url, resp.clone());
        for (const k of await c.keys()){ const u = new URL(k.url); if (/\/app\.bin$/.test(u.pathname) && k.url !== r.url) await c.delete(k); }
      }
      return resp;
    })());
    return;
  }
  if (r.mode !== "navigate") return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const red = fetch(new Request(APP, {cache: "no-store"})).then(resp => { if (resp && resp.ok) c.put(APP, resp.clone()); return resp; }).catch(() => null);
    const tope = new Promise(ok => setTimeout(() => ok(null), 3000));
    const resp = await Promise.race([red, tope]);
    if (resp && resp.ok) return resp;
    const guardada = await c.match(APP);
    if (guardada) return guardada;
    const tarde = await red;
    return tarde || new Response("<meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><p style='font:18px sans-serif;padding:24px'>No se pudo cargar. Revisa tu conexión.</p><p style='padding:0 24px'><button onclick='location.reload()' style='font:inherit;font-size:17px;padding:12px 24px;border-radius:12px;border:0;background:#4458F0;color:#fff'>Reintentar</button></p>",
                                 {status: 503, headers: {"Content-Type": "text/html; charset=utf-8"}});
  })());
});
