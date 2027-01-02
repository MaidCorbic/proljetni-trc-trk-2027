/* Proljetni Trč-Trk Tuzla 2027 — refreshed shell cache */
const CACHE_NAME = "trc-trk-shell-v6";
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

  // Navigation is network-first: do not serve a stale homepage ahead of the current hero.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request, {cache:"no-store"});
        if (response && response.ok && (response.type === "basic" || response.type === "default")) await cache.put(request, response.clone());
        return response;
      } catch (error) {
        return await cache.match(request) || await cache.match(new URL("./", self.registration.scope).href);
      }
    })());
    return;
  }
  if (request.destination === "video" || /\/styles\.css$/.test(url.pathname)) {
    event.respondWith(fetch(request, {cache:"no-store"}));
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response && response.ok && (response.type === "basic" || response.type === "default")) await cache.put(request, response.clone());
    return response;
  })());
});
