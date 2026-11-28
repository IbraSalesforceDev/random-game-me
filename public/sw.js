/*
 * Service worker de Piques. Es deliberadamente corto: la app necesita red
 * para jugar —las partidas viven en el servidor—, así que no intenta
 * funcionar sin conexión. Hace dos cosas:
 *
 * - Guarda los ficheros estáticos de Next (llevan un hash en el nombre y no
 *   cambian nunca), para que la app instalada arranque rápido.
 * - Si se abre sin conexión, enseña una página que lo dice en vez del
 *   dinosaurio del navegador.
 *
 * Nunca toca las rutas de la API ni las páginas: siempre van a la red, así
 * que no puede servir una partida vieja ni dejar a nadie con una versión
 * antigua tras un despliegue.
 */
const CACHE = "piques-v1";
const OFFLINE = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add(OFFLINE)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copia = res.clone();
              caches.open(CACHE).then((c) => c.put(req, copia));
            }
            return res;
          }),
      ),
    );
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(fetch(req).catch(() => caches.match(OFFLINE)));
  }
});
