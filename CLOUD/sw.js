/* FonoSmart · App de muestras · VERSIÓN CLOUD · v2 (cloud-21, 23-dic · N24)
   Va en la MISMA carpeta de GitHub que el index.html de la versión Cloud.
   Con internet, SIEMPRE abre la versión publicada (espera hasta 4 s a la red) y la guarda; sin internet, abre la guardada. */
const CACHE = "fonosmart-cloud-v2";
const APP = "./";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(APP, {cache: "reload"})))); });
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k.indexOf("fonosmart-cloud") === 0) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || r.mode !== "navigate") return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const red = fetch(new Request(APP, {cache: "no-store"})).then(resp => { if (resp && resp.ok) c.put(APP, resp.clone()); return resp; }).catch(() => null);
    const tope = new Promise(ok => setTimeout(() => ok(null), 4000));
    const resp = await Promise.race([red, tope]);
    if (resp && resp.ok) return resp;
    const guardada = await c.match(APP);
    if (guardada) return guardada;
    const tarde = await red;
    return tarde || new Response("<meta charset='utf-8'><p style='font:18px sans-serif;padding:24px'>Sin conexión y la app todavía no quedó guardada en este teléfono. Ábrala una vez con internet.</p>",
                                 {status: 503, headers: {"Content-Type": "text/html; charset=utf-8"}});
  })());
});
