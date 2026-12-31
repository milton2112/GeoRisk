const CACHE_VERSION = "2026-12-26-release-1";
const APP_CACHE = `geo-risk-app-${CACHE_VERSION}`;
const TILE_CACHE = `geo-risk-tiles-${CACHE_VERSION}`;
const RUNTIME_CACHE = `geo-risk-runtime-${CACHE_VERSION}`;
const APP_BASE_URL = new URL("./", self.location.href);
const APP_SHELL = [
  "./index.html",
  "./style.css",
  "./script.js",
  "./app-runtime.js",
  "./app-theme.js",
  "./app-boot-scheduler.js",
  "./app-map.js",
  "./app-map-engine.js",
  "./app-bootstrap.js",
  "./app-map-styles.js",
  "./app-map-interactions.js",
  "./app-store.js",
  "./favicon.ico",
  "./favicon.svg",
  "./data/countries_index.json",
  "./data/geo_aliases.json"
];

const HEAVY_RUNTIME_PATHS = [
  "/data/countries_full.json",
  "/data/conflict_details.generated.json",
  "/data/conflict_dyadic_summary.json"
];

const RUNTIME_CACHEABLE_PATHS = [
  "/data/countries/",
  "/data/conflicts/",
  "/data/conflicts_index.json",
  "/data/runtime_supplemental.json",
  "/data/data_manifest.json",
  "/data/timeline_index.json",
  "/data/history/",
  "/vendor/cesium/Workers/",
  "/data/world_countries_simplified.geo.json",
  "/assets/flags/",
  "/assets/coats/",
  "/app-",
  "/style-polish.css",
  "/reports/",
  "/USER_GUIDE.md",
  "/TECHNICAL.md",
  "/BACKEND_PLAN.md",
  "/CHANGELOG.md"
];

const RUNTIME_CACHEABLE_EXTENSIONS = [".svg", ".json", ".geojson", ".md", ".js", ".css"];
const MAX_RUNTIME_CACHE_ENTRIES = 80;
const MAX_TILE_CACHE_ENTRIES = 140;

function normalizePathname(url) {
  if (!url.pathname.startsWith(APP_BASE_URL.pathname)) return "";
  return "/" + url.pathname.slice(APP_BASE_URL.pathname.length).replace(/\/+$/, "");
}

const shellPaths = new Set(APP_SHELL.map(resource => resource.slice(1)));

function isRuntimeCacheable(path) {
  return RUNTIME_CACHEABLE_PATHS.some(prefix => path.startsWith(prefix)) &&
    RUNTIME_CACHEABLE_EXTENSIONS.some(ext => path.endsWith(ext));
}

async function runtimeResponse(request, path) {
  const reload = request.cache === "reload" &&
    (path.startsWith("/data/countries/") || path.startsWith("/data/history/") ||
      path.startsWith("/data/conflicts/") || path === "/data/conflicts_index.json" ||
      path === "/data/timeline_index.json");
  if (!reload) {
    const cached = await matchCached(RUNTIME_CACHE, request);
    if (cached) return cached;
  }
  return putIfOk(RUNTIME_CACHE, request, await fetch(request), MAX_RUNTIME_CACHE_ENTRIES);
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  await Promise.all(keys.slice(0, -maxEntries).map(key => cache.delete(key)));
}

async function putIfOk(cacheName, request, response, maxEntries) {
  if (!response?.ok) return response;
  try {
    const cache = await caches.open(cacheName);
    await cache.put(request, response.clone());
    await trimCache(cache, maxEntries);
  } catch (error) {
    console.warn("GeoRisk no pudo guardar cache offline:", error);
  }
  return response;
}

async function matchCached(cacheName, request) {
  try {
    return await (await caches.open(cacheName)).match(request);
  } catch {
    return null;
  }
}

async function appResponse(request, path, isNavigation, isShell) {
  // Query and release variants share the installed shell keys.
  const cacheKey = new URL(path === "/" ? "./index.html" : "." + path, APP_BASE_URL).href;
  let response;
  try {
    response = await fetch(request);
  } catch {
    const fallbackKey = isNavigation ? new URL("./index.html", APP_BASE_URL).href : cacheKey;
    return await matchCached(APP_CACHE, fallbackKey) || Response.error();
  }
  if (!isShell) return response;
  if ([502, 503, 504].includes(response.status)) {
    return await matchCached(APP_CACHE, cacheKey) || response;
  }
  return putIfOk(APP_CACHE, cacheKey, response, APP_SHELL.length);
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(APP_CACHE).then(async cache => {
      const results = await Promise.allSettled(APP_SHELL.map(resource => cache.add(resource)));
      const missing = APP_SHELL.filter((resource, index) =>
        results[index].status === "rejected" && !resource.startsWith("./favicon."));
      if (missing.length) {
        throw new Error(`GeoRisk cache inicial incompleto: ${missing.join(", ")}`);
      }
    })
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key.startsWith("geo-risk-") && ![APP_CACHE, TILE_CACHE, RUNTIME_CACHE].includes(key))
          .map(key => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", event => {
  if (event.data?.type === "SKIP_WAITING") {
    event.waitUntil(self.skipWaiting());
  }
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    const path = normalizePathname(url);
    if (!path) return;
    const isNavigation = request.mode === "navigate" || path === "/" || path === "/index.html";
    const isShell = path === "/" || shellPaths.has(path);

    if (HEAVY_RUNTIME_PATHS.some(suffix => path.endsWith(suffix))) {
      event.respondWith(fetch(request).catch(() => Response.error()));
      return;
    }

    if (isNavigation || isShell) {
      event.respondWith(appResponse(request, path, isNavigation, isShell));
      return;
    }

    if (isRuntimeCacheable(path)) {
      event.respondWith(runtimeResponse(request, path).catch(() => Response.error()));
    }
    return;
  }

  if (url.hostname === "tile.openstreetmap.org") {
    event.respondWith(
      caches.open(TILE_CACHE).then(async cache => {
        const cached = await cache.match(request);
        const networkFetch = fetch(request)
          .then(response => putIfOk(TILE_CACHE, request, response, MAX_TILE_CACHE_ENTRIES))
          .catch(() => cached || Response.error());

        event.waitUntil(networkFetch);
        return cached || networkFetch;
      }).catch(() => fetch(request).catch(() => Response.error()))
    );
    return;
  }

  if (url.hostname === "cesium.com") {
    event.respondWith(fetch(request).catch(() => Response.error()));
  }
});
