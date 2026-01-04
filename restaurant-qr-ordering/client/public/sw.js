const CACHE = "qr-order-v4";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(["/", "/index.html", "/manifest.webmanifest"])
    )
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Cache menu for super fast repeat loads (stale-while-revalidate)
  if (url.pathname.startsWith("/api/menu")) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(event.request);
      const network = fetch(event.request).then((res) => {
        cache.put(event.request, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })());
    return;
  }

  // Default: cache-first for static assets
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    const res = await fetch(event.request);
    return res;
  })());
});
