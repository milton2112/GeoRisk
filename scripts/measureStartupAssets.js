import fs from "fs-extra";
import path from "node:path";
import { readFileWithRetry, statWithRetry, writeJsonWithRetry } from "./lib/resilient-fs.js";

const projectRoot = path.resolve(process.cwd());
const reportPath = path.join(projectRoot, "reports", "startup-assets.json");
const MAP_ENGINE_PATH = "vendor/cesium/engine.js";

const LOCAL_ASSETS = [
  "index.html",
  "script.js",
  "style.css",
  "style-polish.css",
  "app-runtime.js",
  "app-theme.js",
  "app-text.js",
  "app-country-panel.js",
  "app-country-series.js",
  "app-timeline-conflicts.js",
  "app-history-atlas.js",
  "app-search.js",
  "app-rankings.js",
  "app-boot-scheduler.js",
  "app-map.js",
  "app-map-engine.js",
  "app-map-styles.js",
  "app-map-interactions.js",
  "app-news-ui.js",
  "app-compare-ui.js",
  "app-relations.js",
  "app-relations-ui.js",
  "app-relations.css",
  "app-analytics.js",
  "app-analytics-ui.js",
  "app-analytics.css",
  "app-regions.js",
  "app-regions-ui.js",
  "app-regions.css",
  "app-quiz-ui.js",
  "app-performance-ui.js",
  "app-ui-polish.js",
  "app-export-share.js",
  "app-conflict-aliases.js",
  "app-rankings-worker.js",
  "app-search-worker.js",
  "data/countries_index.json",
  "data/geo_aliases.json",
  "data/runtime_supplemental.json",
  "data/timeline_index.json",
  "data/world_countries.geo.json",
  "data/world_countries_simplified.geo.json",
  "data/conflict_details.generated.json"
];

const CESIUM_ASSETS = [
  "https://cesium.com/downloads/cesiumjs/releases/1.127/Build/Cesium/Widgets/widgets.css"
];

function formatBytes(bytes) {
  if (bytes > 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  if (bytes > 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${bytes} B`;
}

async function readServiceWorkerShell() {
  const swPath = path.join(projectRoot, "sw.js");
  if (!(await fs.pathExists(swPath))) {
    return new Set();
  }

  const source = await readFileWithRetry(swPath, "utf8");
  const match = source.match(/const APP_SHELL = \[([\s\S]*?)\];/);
  if (!match) {
    return new Set();
  }

  return new Set(
    [...match[1].matchAll(/"([^"]+)"/g)]
      .map(item => item[1])
      .filter(resource => resource.startsWith("./"))
      .map(resource => resource.replace(/^\.\//, ""))
      .filter(resource => resource && resource !== "/")
  );
}

async function readInitialLocalScripts() {
  const htmlPath = path.join(projectRoot, "index.html");
  if (!(await fs.pathExists(htmlPath))) {
    return new Set();
  }

  const source = await readFileWithRetry(htmlPath, "utf8");
  return new Set(
    [...source.matchAll(/<script\s+src="([^"]+)"/g)]
      .map(match => match[1].split("?")[0])
      .filter(src => src && !/^https?:\/\//i.test(src))
  );
}

const appShell = await readServiceWorkerShell();
const initialLocalScripts = await readInitialLocalScripts();
const startupCriticalAssets = new Set([...appShell, ...initialLocalScripts]);
const localAssetPaths = [...new Set([...LOCAL_ASSETS, ...startupCriticalAssets, MAP_ENGINE_PATH])];
const assets = [];
for (const relativePath of localAssetPaths) {
  const absolutePath = path.join(projectRoot, relativePath);
  if (!(await fs.pathExists(absolutePath))) {
    assets.push({ path: relativePath, exists: false, bytes: 0, human: "faltante" });
    continue;
  }
  const stat = await statWithRetry(absolutePath);
  assets.push({
    path: relativePath,
    exists: true,
    bytes: stat.size,
    human: formatBytes(stat.size),
    startupCritical: startupCriticalAssets.has(relativePath),
    category: relativePath === MAP_ENGINE_PATH ? "startup-map-engine" : startupCriticalAssets.has(relativePath) ? "startup-app-core" : "deferred-or-auxiliary"
  });
}

const startupBytes = assets
  .filter(asset => asset.exists && asset.startupCritical)
  .reduce((sum, asset) => sum + asset.bytes, 0);
const deferredBytes = assets
  .filter(asset => asset.exists && asset.category === "deferred-or-auxiliary")
  .reduce((sum, asset) => sum + asset.bytes, 0);
const mapEngine = assets.find(asset => asset.path === MAP_ENGINE_PATH);
if (!mapEngine?.exists) throw new Error("Missing startup map engine; run npm run build:map-engine.");
const fullCountriesAsset = assets.find(asset => asset.path === "data/countries_full.json") ||
  (await fs.pathExists(path.join(projectRoot, "data/countries_full.json"))
    ? {
        path: "data/countries_full.json",
        bytes: (await statWithRetry(path.join(projectRoot, "data/countries_full.json"))).size
      }
    : null);

const report = {
  generatedAt: new Date().toISOString(),
  startupBytes,
  startupHuman: formatBytes(startupBytes),
  startupScope: "App shell and eager local scripts only; excludes the separately budgeted map engine.",
  mapEngine: { path: MAP_ENGINE_PATH, bytes: mapEngine.bytes, human: mapEngine.human, precached: false },
  appCoreAndEngineBytes: startupBytes + mapEngine.bytes,
  appCoreAndEngineHuman: formatBytes(startupBytes + mapEngine.bytes),
  excludedStartupCosts: "External CSS, workers, imagery and geographic/data requests are not included in appCoreAndEngineBytes. This is not total network transfer or compressed size.",
  deferredBytes,
  deferredHuman: formatBytes(deferredBytes),
  estimatedRuntimeMemory: {
    countriesFullBytes: fullCountriesAsset?.bytes || 0,
    countriesFullHuman: formatBytes(fullCountriesAsset?.bytes || 0),
    estimatedParsedBytes: (fullCountriesAsset?.bytes || 0) * 3,
    estimatedParsedHuman: formatBytes((fullCountriesAsset?.bytes || 0) * 3),
    note: "Estimacion conservadora: JSON parseado puede ocupar alrededor de 3x el tamano del archivo en memoria."
  },
  largestAssets: assets
    .filter(asset => asset.exists)
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 12),
  assets,
  externalRuntimeAssets: CESIUM_ASSETS.map(url => ({ url, measuredLocally: false, note: "Se descarga/cachea desde Cesium en runtime." }))
};

await fs.ensureDir(path.dirname(reportPath));
await writeJsonWithRetry(reportPath, report, { spaces: 2 });

console.log(`Nucleo de app: ${report.startupHuman}; motor inicial: ${mapEngine.human}; nucleo + motor: ${report.appCoreAndEngineHuman}`);
console.log(`Diferido/local auxiliar: ${report.deferredHuman}`);
console.log(`Reporte: ${path.relative(projectRoot, reportPath)}`);
