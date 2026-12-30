/* Soya Russell Spotting Map — PWA Service Worker v3.1.1 */
const SHELL_CACHE = "soya-shell-v3.1.1";
const TILE_CACHE = "soya-tiles-v3.1.1";
const MAX_TILES = 180;

const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then(cache => Promise.allSettled(SHELL_ASSETS.map(url => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== SHELL_CACHE && k !== TILE_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

async function trimTileCache() {
  try {
    const cache = await caches.open(TILE_CACHE);
    const keys = await cache.keys();
    if (keys.length > MAX_TILES) {
      const excess = keys.length - MAX_TILES;
      for (let i = 0; i < excess; i++) {
        await cache.delete(keys[i]);
      }
    }
  } catch (e) {}
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Never cache Supabase Auth / REST / Storage API calls (app handles offline local cache)
  if (url.hostname.endsWith(".supabase.co")) return;
  // Never cache GSI real-time elevation API
  if (url.hostname === "cyberjapandata2.gsi.go.jp") return;

  // Map tiles: Cache-first with background refresh & bounded LRU cap
  if (
    url.hostname === "cyberjapandata.gsi.go.jp" ||
    url.hostname.endsWith(".basemaps.cartocdn.com")
  ) {
    event.respondWith(
      caches.open(TILE_CACHE).then(async cache => {
        const cached = await cache.match(req);
        if (cached) return cached;
        try {
          const netRes = await fetch(req);
          if (netRes && (netRes.ok || netRes.type === "opaque")) {
            cache.put(req, netRes.clone());
            trimTileCache();
          }
          return netRes;
        } catch (e) {
          return cached || new Response("", { status: 504 });
        }
      })
    );
    return;
  }

  // HTML Navigation: Network-first so GitHub Pages updates apply immediately, fallback to cache offline
  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(req)
        .then(netRes => {
          if (netRes && netRes.ok) {
            const copy = netRes.clone();
            caches.open(SHELL_CACHE).then(cache => cache.put("./index.html", copy));
          }
          return netRes;
        })
        .catch(() => caches.match(req).then(c => c || caches.match("./index.html")))
    );
    return;
  }

  // Static assets (manifest, icons, leaflet): Cache-first, network fallback
  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(netRes => {
        if (netRes && netRes.ok) {
          const copy = netRes.clone();
          caches.open(SHELL_CACHE).then(cache => cache.put(req, copy));
        }
        return netRes;
      });
    })
  );
});
