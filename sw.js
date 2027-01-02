/* Proljetni Trč-Trk Tuzla 2027 — reliable network-first cache, offline fallback. */
const CACHE_NAME = "trc-trk-shell-v13";
const CACHE_PREFIX = "trc-trk-shell-";
const SHELL_URLS = ["./", "./styles.css", "./medal-fix.css"];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.all(SHELL_URLS.map(async path => {
      try {
        const url = new URL(path, self.registration.scope);
        const response = await fetch(new Request(url.href, { cache: "no-store" }));
        if (response.ok && (response.type === "basic" || response.type === "default")) {
          await cache.put(url.href, response.clone());
        }
      } catch (_) {
        // A missing optional shell asset must not prevent the new worker installing.
      }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Let media streams and range requests go directly to the network.
  if (request.headers.has("range") || request.destination === "video" || request.destination === "audio") {
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  // Network-first for EVERY same-origin page and asset. Cached copies are
  // used only when offline; online visitors always receive the latest release.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const response = await fetch(request, { cache: "no-store" });
      if (response && response.ok && (response.type === "basic" || response.type === "default")) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const exact = await cache.match(request);
      if (exact) return exact;

      // Offline fallback for versioned URLs such as styles.css?v=release-id.
      const cleanUrl = new URL(request.url);
      cleanUrl.search = "";
      cleanUrl.hash = "";
      const unversioned = await cache.match(cleanUrl.href);
      if (unversioned) return unversioned;

      if (request.mode === "navigate") {
        return (await cache.match(new URL("./", self.registration.scope).href)) ||
          new Response("Trenutno nema internet veze. Pokušajte ponovo kada veza bude dostupna.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      }
      throw error;
    }
  })());
});
