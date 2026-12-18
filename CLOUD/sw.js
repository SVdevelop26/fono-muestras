/* FonoSmart · App de muestras · VERSIÓN CLOUD · sw.js v2 (19-dic-2026, chat 2)
   Va en la carpeta CLOUD de GitHub, junto al index.html cifrado.
   Con internet: abre SIEMPRE la versión más nueva (espera la red hasta 4 segundos) y la deja guardada.
   Sin internet o con señal muy mala: abre la copia guardada, al instante. */
const CACHE = "fonosmart-cloud-v2";
const APP = "./";
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(APP, {cache: "reload"}))).catch(() => {}));
});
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
    const deRed = fetch(new Request(APP, {cache: "no-cache"}))
      .then(resp => { if (resp && resp.ok){ const copia = resp.clone(); c.put(APP, copia).catch(() => {}); } return resp; })
      .catch(() => null);
    const tope = new Promise(ok => setTimeout(() => ok(null), 4000));
    const red = await Promise.race([deRed, tope]);
    if (red && red.ok) return red;
    const guardada = await c.match(APP);
    if (guardada){ e.waitUntil(deRed); return guardada; }
    const tarde = await deRed;
    return tarde || new Response("<meta charset='utf-8'><p style='font:18px sans-serif;padding:24px'>Sin conexión y la app todavía no quedó guardada en este teléfono. Ábrela una vez con internet.</p>",
                                 {status: 503, headers: {"Content-Type": "text/html; charset=utf-8"}});
  })());
});
