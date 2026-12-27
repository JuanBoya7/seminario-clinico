/* Solo para ficha.html: abre sin conexión una ficha que ya se abrió en ese teléfono.
   Siempre intenta primero la red, para que los cambios lleguen; la copia es el respaldo. */
const CAJA = "ficha-llenado-1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", ev => ev.waitUntil(self.clients.claim()));
self.addEventListener("fetch", ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== "GET" || u.origin !== location.origin) return;
  // La página se guarda una sola vez, sin el código del enlace.
  const llave = u.pathname.endsWith("/ficha.html") ? u.origin + u.pathname : ev.request;
  ev.respondWith(fetch(ev.request).then(r => {
    if (r.ok){ const c = r.clone(); ev.waitUntil(caches.open(CAJA).then(k => k.put(llave, c))); }
    return r;
  }).catch(() => caches.match(llave).then(r => r || Response.error())));
});
