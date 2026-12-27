import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs/promises";
import { chromium } from "@playwright/test";
import { launchProjectBrowser } from "../lib/browser-launch.js";
import { createLocalSmokeServer } from "../localSmokeServer.js";

const staticHandler = createLocalSmokeServer().listeners("request")[0];
const shellHtml = '<!doctype html><title>GeoRisk offline fixture</title><main>Offline shell</main>';
const heavyPaths = ["countries_full.json", "conflict_details.generated.json", "conflict_dyadic_summary.json"];
const workerSource = await fs.readFile("sw.js", "utf8");
const appSource = await fs.readFile("script.js", "utf8");
const lifecycleSource = appSource.slice(appSource.indexOf("let offlineRegistrationEpoch ="), appSource.indexOf("async function init()"));
const indexHtml = await fs.readFile("index.html", "utf8");
const noticeHtml = indexHtml.match(/<aside id="offline-update-notice"[\s\S]*?<\/aside>/)[0];
let workerRevision = null;
let failInstallPath = null;
const failedResources = new Map();

// Real worker and local assets, with a minimal document to isolate CacheStorage from map/CDN loading.
const server = http.createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  const pathname = url.pathname.replace(/^\/GeoRisk\//, "/");
  response.setHeader("X-Test-Probe", url.searchParams.get("probe") || "initial");
  if (failedResources.has(pathname)) {
    response.writeHead(failedResources.get(pathname), { "Cache-Control": "no-store" });
    response.end("Test unavailable resource");
  } else if (pathname === failInstallPath) {
    response.writeHead(503, { "Cache-Control": "no-store" });
    response.end("Test incomplete release");
  } else if (pathname === "/sw.js" && workerRevision) {
    response.writeHead(200, { "Content-Type": "text/javascript", "Cache-Control": "no-store" });
    response.end(workerSource.replace(/const CACHE_VERSION = "[^"]+"/, `const CACHE_VERSION = "${workerRevision}"`));
  } else if (["/", "/index.html", "/sw-client.html"].includes(pathname)) {
    response.writeHead(200, { "Content-Type": "text/html", "Cache-Control": "no-store" });
    response.end(shellHtml);
  } else if (heavyPaths.some(name => pathname === `/data/${name}`) || pathname === "/outside-app/data/countries/ARG.json") {
    response.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    response.end('{"fixture":true}');
  } else {
    request.url = pathname + url.search;
    void staticHandler(request, response);
  }
});

async function launchBrowser() {
  return launchProjectBrowser(chromium);
}

async function readResource(page, url) {
  return page.evaluate(async target => {
    try {
      const response = await fetch(target);
      return { status: response.status, text: await response.text(), probe: response.headers.get("X-Test-Probe") };
    } catch {
      return { status: 0 };
    }
  }, url);
}

async function cacheInventory(page) {
  return page.evaluate(async () => {
    const inventory = {};
    for (const name of await caches.keys()) {
      inventory[name] = (await (await caches.open(name)).keys()).map(request => request.url);
    }
    return inventory;
  });
}

async function geoRiskCacheSizes(page) {
  return page.evaluate(async () => {
    const stats = [];
    for (const name of (await caches.keys()).filter(key => key.startsWith("geo-risk-"))) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      let responseBytes = 0;
      for (const key of keys) responseBytes += (await (await cache.match(key)).arrayBuffer()).byteLength;
      stats.push({ name, entries: keys.length, responseBytes });
    }
    return stats;
  });
}

async function checkOfflineCache(browser, origin, basePath) {
  const context = await browser.newContext({ serviceWorkers: "allow" });
  context.setDefaultTimeout(15000);
  try {
    const page = await context.newPage();
    const baseUrl = origin + basePath;
    await page.goto(baseUrl + "sw-client.html");
    await page.evaluate(async () => {
      await caches.open("geo-risk-obsolete-test");
      await caches.open("unrelated-application-test");
      await navigator.serviceWorker.register("./sw.js");
      await navigator.serviceWorker.ready;
    });
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    const worker = context.serviceWorkers()[0];
    assert.ok(worker, "debe existir un service worker real");
    await worker.evaluate(() => {
      self.testUnhandledRejections = [];
      self.addEventListener("unhandledrejection", event => {
        self.testUnhandledRejections.push(String(event.reason));
      });
    });

    let inventory = await cacheInventory(page);
    assert.ok(!inventory["geo-risk-obsolete-test"], "activar debe retirar versiones viejas de GeoRisk");
    assert.ok(inventory["unrelated-application-test"], "activar debe conservar caches ajenas");
    const shellCache = Object.keys(inventory).find(name => name.startsWith("geo-risk-app-"));
    assert.ok(shellCache);
    const installedShell = inventory[shellCache].sort();
    const installedSizes = await geoRiskCacheSizes(page);
    assert.ok(installedShell.includes(baseUrl + "index.html"));
    assert.ok(!Object.values(inventory).flat().some(url => /app-country-panel|\/data\/countries\/ARG|app-history-atlas|app-series-compare|timeline_index|\/data\/history\//.test(url)), "fichas, atlas y modulos diferidos no deben precargarse");

    const runtimePaths = [
      "app-country-panel.js?v=offline-test",
      "app-history-atlas.js?v=offline-test",
      "app-country-series.js?v=offline-test",
      "app-series-compare.js?v=offline-test",
      "style-polish.css?v=offline-test",
      "data/countries/ARG.json?v=offline-test",
      "data/countries/series/ARG.json?v=offline-test",
      "data/countries/series/BRA.json?v=offline-test",
      "data/countries/trade/ARG.json?v=offline-test",
      "data/countries/trade/ARG-BRA.json?v=offline-test",
      "vendor/cesium/Workers/createGeometry.js",
      "data/runtime_supplemental.json?v=offline-test",
      "data/timeline_index.json?v=offline-test",
      "data/countries/conflicts/USA.json?v=offline-test",
      "data/conflicts_index.json?v=offline-test",
      "data/conflicts/details_index.json?v=offline-test",
      "data/conflicts/details/ataque-a-pearl-harbor-xqqgi.json?v=offline-test",
      "data/conflicts/details/batalla-de-joybar-tk5e1f.json?v=offline-test",
      "data/conflicts/details/batalla-de-khaz-oruzgan-7wisom.json?v=offline-test",
      "data/history/catalog.json?v=offline-test",
      "data/history/czechoslovakia.json?v=offline-test",
      "data/world_countries_simplified.geo.json?v=offline-test",
      "assets/flags/ARG.svg",
      "assets/coats/ARG.svg"
    ];
    await context.setOffline(true);
    for (const resource of runtimePaths) assert.equal((await readResource(page, baseUrl + resource)).status, 0, `${resource} no consultado`);
    assert.equal((await readResource(page, baseUrl + "data/countries_index.json")).status, 200);
    assert.ok(installedShell.includes(baseUrl + "app-theme.js"));
    assert.equal((await readResource(page, baseUrl + "app-theme.js?v=offline-test")).status, 200);
    for (const module of ["app-text.js", "app-ui-polish.js"]) assert.ok(!installedShell.includes(baseUrl + module));
    await context.setOffline(false);
    const expectedBodies = new Map();
    for (const resource of runtimePaths) {
      const result = await readResource(page, baseUrl + resource);
      assert.equal(result.status, 200, resource);
      expectedBodies.set(resource, result.text);
    }
    inventory = await cacheInventory(page);
    const runtimeCache = Object.keys(inventory).find(name => name.startsWith("geo-risk-runtime-"));
    assert.ok(runtimeCache, basePath + " debe cachear modulos y fichas bajo demanda");
    for (const resource of runtimePaths) {
      assert.ok(inventory[runtimeCache].includes(baseUrl + resource), resource + " debe estar en cache");
    }

    const countryUrl = baseUrl + "data/countries/ARG.json?v=offline-test";
    const historyPath = "data/conflicts/details/batalla-de-joybar-tk5e1f.json";
    const detail = baseUrl + historyPath + "?v=offline-test";
    await context.setOffline(true);
    assert.equal((await readResource(page, baseUrl + historyPath + "?v=other")).status, 0);
    await context.setOffline(false);
    for (const status of [404, 502, 503, 504]) {
      failedResources.set("/" + historyPath, status);
      assert.equal(await page.evaluate(async url => (await fetch(url, {cache:"reload"})).status, detail), status);
      failedResources.delete("/" + historyPath);
      assert.equal((await readResource(page, detail)).text, expectedBodies.get(historyPath + "?v=offline-test"));
    }
    await page.evaluate(async ({ cacheName, url }) => {
      await (await caches.open(cacheName)).put(url, new Response("{}", { headers: { "Content-Type": "application/json" } }));
    }, { cacheName: runtimeCache, url: countryUrl });
    assert.equal((await readResource(page, countryUrl)).text, "{}", "simula una respuesta corrupta guardada anteriormente");
    const recoveredBody = await page.evaluate(async url => (await fetch(url, { cache: "reload" })).text(), countryUrl);
    assert.equal(recoveredBody, expectedBodies.get("data/countries/ARG.json?v=offline-test"));
    assert.equal((await readResource(page, countryUrl)).text, recoveredBody, "reintentar reemplaza el cache corrupto y conserva el modo offline");

    for (let i = 0; i < 25; i += 1) {
      assert.equal((await readResource(page, baseUrl + "script.js?v=query-" + i)).status, 200);
    }
    assert.equal((await readResource(page, baseUrl + "?probe=root")).status, 200);
    inventory = await cacheInventory(page);
    assert.deepEqual(inventory[shellCache].sort(), installedShell, "variar parametros no debe duplicar ni expulsar el shell");

    for (const status of [502, 503, 504]) {
      failedResources.set("/", status);
      const rootWithOriginFailure = await page.goto(baseUrl + "?probe=root-error-" + status);
      assert.equal(rootWithOriginFailure.status(), 200, "la raíz instalada debe abrir ante " + status);
      assert.equal(await page.title(), "GeoRisk offline fixture");
    }
    failedResources.delete("/");
    failedResources.set("/index.html", 503);
    failedResources.set("/script.js", 503);
    const recovered = await page.goto(baseUrl + "index.html?probe=503");
    assert.equal(recovered.status(), 200, "el shell instalado debe abrir ante un 503 temporal");
    assert.equal((await readResource(page, baseUrl + "script.js?v=query-24")).status, 200, "conservar un script instalado durante una falla temporal");
    failedResources.set("/index.html", 404);
    assert.equal((await page.goto(baseUrl + "index.html?probe=404")).status(), 404, "conservar la respuesta real para archivos ausentes");
    failedResources.clear();
    await page.goto(baseUrl + "sw-client.html");
    const coldFailure = baseUrl + "data/countries/trade/BRA.json?v=cold-503";
    failedResources.set("/data/countries/trade/BRA.json", 503);
    assert.equal((await readResource(page, coldFailure)).status, 503);
    assert.ok(!(await cacheInventory(page))[runtimeCache].includes(coldFailure));
    failedResources.clear();
    assert.equal((await readResource(page, coldFailure)).status, 200, "un fragmento recupera al volver el servidor");

    for (const resource of heavyPaths) {
      assert.equal((await readResource(page, baseUrl + "data/" + resource)).status, 200);
    }
    assert.equal((await readResource(page, baseUrl + "vendor/cesium/engine.js?v=test-release")).status, 200);
    assert.equal((await readResource(page, baseUrl + "data/countries/NOT_A_COUNTRY.json")).status, 404);
    if (basePath !== "/") {
      assert.equal((await readResource(page, origin + "/outside-app/data/countries/ARG.json")).status, 200);
    }
    inventory = await cacheInventory(page);
    assert.ok(!Object.values(inventory).flat().some(url => /countries_full|conflict_details\.generated|conflict_dyadic_summary|vendor\/cesium\/engine\.js|NOT_A_COUNTRY|outside-app/.test(url)), "motor, datos pesados, errores y rutas ajenas no deben cachearse");

    // Simulate full storage without filling the user's disk.
    await worker.evaluate(() => {
      self.testOriginalCachePut = Cache.prototype.put;
      Cache.prototype.put = async () => { throw new DOMException("Test quota", "QuotaExceededError"); };
    });
    try {
      for (const resource of ["data/countries/BRA.json?probe=quota", "script.js?probe=quota"]) {
        const result = await readResource(page, baseUrl + resource);
        assert.equal(result.status, 200, "falta de espacio no debe romper una respuesta disponible");
        assert.equal(result.probe, "quota", "debe devolver la respuesta de red aunque no pueda guardarla");
      }
    } finally {
      await worker.evaluate(() => { Cache.prototype.put = self.testOriginalCachePut; });
    }

    await context.setOffline(true);
    for (const resource of runtimePaths) {
      const result = await readResource(page, baseUrl + resource);
      assert.equal(result.status, 200, basePath + resource + " debe abrir sin red");
      assert.equal(result.text, expectedBodies.get(resource));
    }
    for (const resource of ["script.js?v=offline-query", "style.css?v=offline-query", "data/countries_index.json?v=offline-query"]) {
      assert.equal((await readResource(page, baseUrl + resource)).status, 200, "el shell debe tolerar parametros offline");
    }
    assert.equal((await readResource(page, baseUrl + "data/countries/BRA.json?probe=quota")).status, 0, "la escritura fallida no debe simular disponibilidad offline");
    for (const resource of heavyPaths) {
      assert.equal((await readResource(page, baseUrl + "data/" + resource)).status, 0, "dataset pesado debe seguir necesitando red");
    }
    const navigation = await page.goto(baseUrl + "?offline-reload=1");
    assert.equal(navigation.status(), 200);
    assert.equal(await page.title(), "GeoRisk offline fixture");
    assert.deepEqual(await worker.evaluate(() => self.testUnhandledRejections), [], "el worker no debe dejar rechazos sin manejar");
    const consultedSizes = await geoRiskCacheSizes(page);
    console.log("service-worker-resources: " + JSON.stringify({ basePath, installedSizes, consultedSizes, coldMisses: runtimePaths.length,
      previouslyReadOffline: runtimePaths, excludedFromCache: [...heavyPaths, "vendor/cesium/engine.js"] }));
    console.log("service-worker-browser: " + basePath + " ok");
  } finally {
    failedResources.clear();
    await context.close();
  }
}

async function checkWorkerUpdates(browser, origin, basePath) {
  const context = await browser.newContext({ serviceWorkers: "allow", viewport: { width: 390, height: 844 } });
  context.setDefaultTimeout(15000);
  workerRevision = "fixture-initial";
  try {
    const page = await context.newPage();
    await page.goto(origin + basePath + "sw-client.html");
    await page.addStyleTag({ url: "./style.css" });
    await page.evaluate(html => document.body.insertAdjacentHTML("beforeend", html), noticeHtml);
    await page.evaluate(async source => {
      const lifecycle = new Function("APP_VERSION", "currentLanguage", "updateAppStatusPanel", "updateOfflineCacheSizeLabel",
        source + "; return { watchServiceWorkerRegistration };"
      )("base", "es", () => {}, async () => {});
      window.testRegistration = await navigator.serviceWorker.register("./sw.js?v=base", { updateViaCache: "none" });
      window.testStopWatch = lifecycle.watchServiceWorkerRegistration(window.testRegistration);
      window.testWatch = lifecycle.watchServiceWorkerRegistration;
      await navigator.serviceWorker.ready;
    }, lifecycleSource);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await page.evaluate(() => { window.testInitialController = navigator.serviceWorker.controller; });
    const originalCache = "geo-risk-app-fixture-initial";

    workerRevision = "fixture-incomplete";
    failInstallPath = "/style.css";
    const failedState = await page.evaluate(async () => {
      const registration = window.testRegistration;
      const terminal = new Promise(resolve => registration.addEventListener("updatefound", () => {
        const installing = registration.installing;
        installing.addEventListener("statechange", () => {
          if (["redundant", "installed"].includes(installing.state)) resolve(installing.state);
        });
      }, { once: true }));
      await registration.update();
      return terminal;
    });
    assert.equal(failedState, "redundant", "una descarga esencial fallida debe rechazar la instalacion");
    assert.equal(await page.evaluate(() => navigator.serviceWorker.controller === window.testInitialController), true);
    let inventory = await cacheInventory(page);
    assert.ok(inventory[originalCache].includes(origin + basePath + "style.css"), "el fallo no debe borrar el shell anterior");
    assert.equal(await page.locator("#offline-update-notice").isVisible(), false);

    workerRevision = "fixture-ready";
    failInstallPath = null;
    await page.evaluate(() => window.testRegistration.update());
    await page.waitForFunction(() => Boolean(window.testRegistration.waiting));
    await page.locator("#offline-update-notice").waitFor({ state: "visible" });
    assert.equal(await page.evaluate(() => navigator.serviceWorker.controller === window.testInitialController), true, "la nueva version debe esperar");
    inventory = await cacheInventory(page);
    assert.ok(inventory[originalCache], "la version en espera no limpia caches anteriores");
    const bounds = await page.locator("#offline-update-notice").boundingBox();
    assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= 390 && bounds.y + bounds.height <= 844);
    assert.equal(await page.locator("#offline-update-notice").evaluate(element => element.scrollWidth <= element.clientWidth), true);
    await fs.mkdir("tmp", { recursive: true });
    await page.screenshot({ path: "tmp/offline-update-mobile.png" });
    await page.locator("#offline-update-dismiss").click();
    assert.equal(await page.locator("#offline-update-notice").isVisible(), false);
    assert.equal(await page.evaluate(() => navigator.serviceWorker.controller === window.testInitialController), true);
    await page.evaluate(() => { window.testStopWatch(); window.testStopWatch = window.testWatch(window.testRegistration); });
    await Promise.all([
      page.waitForEvent("domcontentloaded"),
      page.locator("#offline-update-apply").click()
    ]);
    inventory = await cacheInventory(page);
    assert.ok(inventory["geo-risk-app-fixture-ready"]);
    assert.ok(!inventory[originalCache], "solo la activacion confirmada retira el cache anterior");
    assert.ok(!inventory["geo-risk-app-fixture-incomplete"], "la siguiente activacion limpia descargas incompletas");
    console.log("service-worker-updates: " + basePath + " ok");
  } finally {
    workerRevision = null;
    failInstallPath = null;
    await context.close();
  }
}

let browser;
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
try {
  browser = await launchBrowser();
  const origin = "http://127.0.0.1:" + server.address().port;
  for (const basePath of ["/GeoRisk/", "/"]) {
    await checkOfflineCache(browser, origin, basePath);
    await checkWorkerUpdates(browser, origin, basePath);
  }
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
}

console.log("service-worker-browser.test.js ok");
