/* Proljetni Trč-Trk Tuzla 2027 — refreshed shell cache */
const CACHE_NAME = "trc-trk-shell-v5";
const SHELL = ["./", "./styles.css", "./medal-fix.css"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map(path => new Request(new URL(path, self.registration.scope), {cache:"reload"})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("trc-trk-shell-") && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Always request video and CSS from the network so old cached versions cannot hide the hero.
  if (request.destination === "video" || /\/styles\.css$/.test(url.pathname)) {
    event.respondWith(fetch(request, {cache:"no-store"}));
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, {ignoreSearch:true});
    const refresh = fetch(request).then(response => {
      if (response && response.ok && (response.type === "basic" || response.type === "default")) {
        cache.put(request, response.clone());
      }
      return response;
    }).catch(() => cached);
    return cached || await refresh;
  })());
});
