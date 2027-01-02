const fallbackGetDeviceProfile = ({ isMobile, currentMapMode, deviceMemory = 4, hardwareConcurrency = 4 }) => {
  const constrained = isMobile || deviceMemory <= 4 || hardwareConcurrency <= 4;
  const mode2d = currentMapMode === "2d";

  if (constrained) {
    return {
      constrained: true,
      targetFrameRate: mode2d ? (isMobile ? 18 : 26) : (isMobile ? 18 : 24),
      resolutionScale: mode2d ? (isMobile ? 0.48 : 0.66) : (isMobile ? 0.72 : 0.84),
      maximumScreenSpaceError: mode2d ? (isMobile ? 10.4 : 6.8) : (isMobile ? 6.2 : 3.6),
      tileCacheSize: mode2d ? (isMobile ? 28 : 82) : (isMobile ? 76 : 170),
      loadingDescendantLimit: mode2d ? (isMobile ? 3 : 7) : (isMobile ? 8 : 14),
      enableFxaa: false,
      msaaSamples: 4,
      preloadAncestors: false,
      preloadSiblings: false
    };
  }

  return {
    constrained: false,
    targetFrameRate: mode2d ? 32 : 32,
    resolutionScale: mode2d ? 0.72 : 0.96,
    maximumScreenSpaceError: mode2d ? 5.4 : 2.6,
    tileCacheSize: mode2d ? 108 : 220,
    loadingDescendantLimit: mode2d ? 8 : 18,
    enableFxaa: true,
    msaaSamples: 1,
    preloadAncestors: true,
    preloadSiblings: true
  };
};

const fallbackGetRenderProfileText = ({ language = "es", isMobile, currentMapMode, resolutionScale }) => {
  if (isMobile) {
    return language === "en"
      ? `Mobile ${currentMapMode.toUpperCase()} - optimized`
      : `Mobile ${currentMapMode.toUpperCase()} - optimizado`;
  }

  if (resolutionScale >= 0.9) {
    return language === "en"
      ? `${currentMapMode.toUpperCase()} - high quality`
      : `${currentMapMode.toUpperCase()} - alta calidad`;
  }

  if (resolutionScale >= 0.72) {
    return language === "en"
      ? `${currentMapMode.toUpperCase()} - balanced`
      : `${currentMapMode.toUpperCase()} - balanceado`;
  }

  return language === "en"
    ? `${currentMapMode.toUpperCase()} - performance`
    : `${currentMapMode.toUpperCase()} - rendimiento`;
};

const {
  getDeviceProfile: runtimeGetDeviceProfile = fallbackGetDeviceProfile,
  getRenderProfileText: runtimeGetRenderProfileText = fallbackGetRenderProfileText,
  numberFormats: runtimeNumberFormats = {}
} = window.GeoRiskRuntime || {};
let {
  EXTRA_CONFLICT_DETAIL_OVERRIDES: curatedConflictDetailOverrides = {},
  EXTRA_CURATED_TIMELINE_EXTRAS: curatedTimelineExtras = {},
  EXTRA_TIMELINE_DETAIL_OVERRIDES: curatedTimelineDetailOverrides = {},
  COUNTRY_CURATION_OVERRIDES: curatedCountryOverrides = {}
} = window.GeoRiskCuration || {};
let newsUi = window.GeoRiskNewsUI || {};
let compareUi = window.GeoRiskCompareUI || {};
let quizUi = window.GeoRiskQuizUI || {};
let riskRadarUi = window.GeoRiskRiskRadarUi || {};
let conflictAuditUi = window.GeoRiskConflictAuditUi || {};
let projectAuditUi = window.GeoRiskProjectAuditUi || {};
let countryPanelUi = window.GeoRiskCountryPanel || {};
let timelineConflictUi = window.GeoRiskTimelineConflicts || {};
let searchCore = window.GeoRiskSearch || {};
let rankingsCore = window.GeoRiskRankings || {};
let textUi = window.GeoRiskText || {};
let helpUi = window.GeoRiskHelpUi || {};
let exportShareUi = window.GeoRiskExportShare || {};
const sharedTheme = window.GeoRiskTheme || {};
const bootScheduler = window.GeoRiskBootScheduler || {};
const mapCore = window.GeoRiskMap || {};
const mapStyleCore = window.GeoRiskMapStyles || {};
const mapInteractionCore = window.GeoRiskMapInteractions || {};
const globeQuality = mapInteractionCore.createGlobeQualityController();
const appStore = window.GeoRiskStore?.store || null;
let uiPolish = window.GeoRiskUiPolish || {};
const APP_VERSION = "2027-01-01-release-1";
window.GeoRiskAppVersion = APP_VERSION;
function createFallbackCache() {
  return { isFallback: true, get(key, revision, build) { return build(); }, invalidate() {}, size() { return 0; } };
}

function createFallbackSearchCache() {
  return { isFallback: true, get() {}, set(key, value) { return value; }, clear() {}, size() { return 0; } };
}

const DEFERRED_UI_MODULES = {
  countrySeries: `./app-country-series.js?v=${APP_VERSION}`,
  trade: `./app-trade-ui.js?v=${APP_VERSION}`,
  research: `./app-research-ui.js?v=${APP_VERSION}`,
  researchReport: `./app-research-report.js?v=${APP_VERSION}`,
  seriesCompare: `./app-series-compare.js?v=${APP_VERSION}`,
  historyAtlas: `./app-history-atlas.js?v=${APP_VERSION}`,
  news: `./app-news-ui.js?v=${APP_VERSION}`,
  compare: `./app-compare-ui.js?v=${APP_VERSION}`,
  quiz: `./app-quiz-ui.js?v=${APP_VERSION}`,
  riskRadar: `./app-risk-radar-ui.js?v=${APP_VERSION}`,
  conflictAudit: `./app-conflict-audit-ui.js?v=${APP_VERSION}`,
  projectAudit: `./app-project-audit-ui.js?v=${APP_VERSION}`,
  help: `./app-help-ui.js?v=${APP_VERSION}`,
  uiPolish: `./app-ui-polish.js?v=${APP_VERSION}`,
  countryPanel: `./app-country-panel.js?v=${APP_VERSION}`,
  timelineConflicts: `./app-timeline-conflicts.js?v=${APP_VERSION}`,
  search: `./app-search.js?v=${APP_VERSION}`,
  rankings: `./app-rankings.js?v=${APP_VERSION}`,
  text: `./app-text.js?v=${APP_VERSION}`,
  exportShare: `./app-export-share.js?v=${APP_VERSION}`
};
const deferredUiModulePromises = new Map();
const deferredUiModuleFailures = new Map();
const deferredUiModuleLoads = new Map();
const DEFERRED_UI_WAIT_MS = 20000;

function refreshDeferredUiGlobals() {
  newsUi = window.GeoRiskNewsUI || newsUi || {};
  compareUi = window.GeoRiskCompareUI || compareUi || {};
  quizUi = window.GeoRiskQuizUI || quizUi || {};
  riskRadarUi = window.GeoRiskRiskRadarUi || riskRadarUi || {};
  conflictAuditUi = window.GeoRiskConflictAuditUi || conflictAuditUi || {};
  projectAuditUi = window.GeoRiskProjectAuditUi || projectAuditUi || {};
  helpUi = window.GeoRiskHelpUi || helpUi || {};
  uiPolish = window.GeoRiskUiPolish || uiPolish || {};
  countryPanelUi = window.GeoRiskCountryPanel || countryPanelUi || {};
  timelineConflictUi = window.GeoRiskTimelineConflicts || timelineConflictUi || {};
  searchCore = window.GeoRiskSearch || searchCore || {};
  rankingsCore = window.GeoRiskRankings || rankingsCore || {};
  textUi = window.GeoRiskText || textUi || {};
  exportShareUi = window.GeoRiskExportShare || exportShareUi || {};
  if (advancedRankingCache?.isFallback && typeof rankingsCore.createRankingsCache === "function") {
    advancedRankingCache = rankingsCore.createRankingsCache();
  }
  if (searchResultCache?.isFallback && typeof searchCore.createRecentSearchCache === "function") {
    searchResultCache = searchCore.createRecentSearchCache(18);
  }
}

async function ensureDeferredUiModule(moduleName) {
  const moduleUrl = Object.hasOwn(DEFERRED_UI_MODULES, moduleName) ? DEFERRED_UI_MODULES[moduleName] : null;
  if (!moduleUrl) {
    return;
  }

  if (!deferredUiModulePromises.has(moduleName)) {
    const failures = deferredUiModuleFailures.get(moduleName) || 0;
    if (failures >= 3) {
      uiPolish.showToast?.(currentLanguage === "en"
        ? "Could not load this feature. Reload the page to try again."
        : "No se pudo cargar esta funcion. Recarga la pagina para volver a intentarlo.");
      return false;
    }
    let load = deferredUiModuleLoads.get(moduleName);
    if (!load) {
      // A waiting deadline cannot cancel import(). Rejoin it instead of evaluating another URL.
      // Chromium retains failed module URLs; only actual failures use bounded retry variants.
      const loadUrl = failures ? `${moduleUrl}&retry=${failures}` : moduleUrl;
      load = { finish: null };
      import(loadUrl)
        .then(() => true)
        .catch(error => {
          const exhausted = failures >= 2 || error?.name !== "TypeError" ||
            !/^(Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed)/i.test(error?.message || "");
          deferredUiModuleFailures.set(moduleName, exhausted ? 3 : failures + 1);
          console.warn(`No se pudo cargar modulo diferido ${moduleName}:`, error);
          return false;
        })
        .finally(() => {
          refreshDeferredUiGlobals();
        })
        .then(loaded => {
          deferredUiModuleLoads.delete(moduleName);
          if (loaded) deferredUiModulePromises.set(moduleName, Promise.resolve(true));
          load.finish?.(loaded);
        }, () => {
          deferredUiModuleLoads.delete(moduleName);
          load.finish?.(false);
        });
      deferredUiModuleLoads.set(moduleName, load);
    }
    const wait = new Promise(resolve => {
      let settled = false;
      const finish = (loaded, timedOut = false) => {
        if (settled) return;
        settled = true;
        load.finish = null;
        clearTimeout(timer);
        if (!loaded) {
          if (deferredUiModulePromises.get(moduleName) === wait) deferredUiModulePromises.delete(moduleName);
          const exhausted = (deferredUiModuleFailures.get(moduleName) || 0) >= 3;
          uiPolish.showToast?.(timedOut
            ? (currentLanguage === "en" ? "This feature is taking too long to load. Try again."
              : "Esta funcion tarda demasiado en cargar. Vuelve a intentarlo.")
            : exhausted
              ? (currentLanguage === "en" ? "Could not load this feature. Reload the page to try again."
                : "No se pudo cargar esta funcion. Recarga la pagina para volver a intentarlo.")
              : (currentLanguage === "en" ? "Could not load this feature. Check your connection and try again."
                : "No se pudo cargar esta funcion. Revisa tu conexion y vuelve a intentarlo."));
        }
        resolve(loaded);
      };
      const timer = setTimeout(function onDeferredUiTimeout() { finish(false, true); }, DEFERRED_UI_WAIT_MS);
      load.finish = finish;
    });
    deferredUiModulePromises.set(moduleName, wait);
  }

  return deferredUiModulePromises.get(moduleName);
}

const QUALITY_PRESET_OVERRIDES = {
  auto: null,
  high: {
    targetFrameRate: 34,
    resolutionScale: { "3d": { desktop: 1.18, mobile: 0.92 }, "2d": { desktop: 0.94, mobile: 0.62 } },
    maximumScreenSpaceError: { "3d": { desktop: 1.45, mobile: 3.2 }, "2d": { desktop: 3.4, mobile: 7.4 } },
    tileCacheSize: { "3d": { desktop: 360, mobile: 160 }, "2d": { desktop: 160, mobile: 54 } },
    loadingDescendantLimit: { "3d": { desktop: 28, mobile: 14 }, "2d": { desktop: 10, mobile: 4 } },
    enableFxaa: true,
    msaaSamples: 4,
    preloadAncestors: true,
    preloadSiblings: true
  },
  balanced: {
    targetFrameRate: 30,
    resolutionScale: { "3d": { desktop: 1.04, mobile: 0.84 }, "2d": { desktop: 0.82, mobile: 0.56 } },
    maximumScreenSpaceError: { "3d": { desktop: 2.05, mobile: 4.5 }, "2d": { desktop: 4.6, mobile: 8.8 } },
    tileCacheSize: { "3d": { desktop: 260, mobile: 120 }, "2d": { desktop: 124, mobile: 42 } },
    loadingDescendantLimit: { "3d": { desktop: 20, mobile: 10 }, "2d": { desktop: 8, mobile: 3 } },
    enableFxaa: true,
    msaaSamples: 1,
    preloadAncestors: true,
    preloadSiblings: true
  },
  performance: {
    targetFrameRate: 26,
    resolutionScale: { "3d": { desktop: 0.9, mobile: 0.7 }, "2d": { desktop: 0.64, mobile: 0.44 } },
    maximumScreenSpaceError: { "3d": { desktop: 3.1, mobile: 6.2 }, "2d": { desktop: 6.5, mobile: 10.5 } },
    tileCacheSize: { "3d": { desktop: 180, mobile: 84 }, "2d": { desktop: 84, mobile: 30 } },
    loadingDescendantLimit: { "3d": { desktop: 12, mobile: 6 }, "2d": { desktop: 5, mobile: 2 } },
    enableFxaa: false,
    msaaSamples: 1,
    preloadAncestors: false,
    preloadSiblings: false
  }
};

const MAP_LABEL_SETS = {
  continents: [
    { id: "continent-america", text: "America", lon: -95, lat: 13 },
    { id: "continent-europe", text: "Europa", lon: 15, lat: 53 },
    { id: "continent-asia", text: "Asia", lon: 92, lat: 35 },
    { id: "continent-africa", text: "Africa", lon: 22, lat: 4 },
    { id: "continent-oceania", text: "Oceania", lon: 142, lat: -24 },
    { id: "continent-antarctica", text: "Antartida", lon: 0, lat: -78 }
  ],
  oceans: [
    { id: "ocean-atlantic", text: "Atlantico", lon: -28, lat: 5 },
    { id: "ocean-pacific", text: "Pacifico", lon: -155, lat: -3 },
    { id: "ocean-indian", text: "Indico", lon: 82, lat: -18 },
    { id: "ocean-arctic", text: "Artico", lon: 0, lat: 84 },
    { id: "ocean-southern", text: "Oceano Austral", lon: 40, lat: -58 }
  ]
};

const DEFAULT_STYLE = {
  color: "#184b74",
  weight: 1.8,
  fillColor: "#2a3f5f",
  fillOpacity: 0.1
};

const COUNTRY_HIGHLIGHT_STYLE = {
  color: "#c9eeff",
  weight: 3.4,
  fillColor: "#49b3ff",
  fillOpacity: 0.28
};

const CONTINENT_HIGHLIGHT_STYLE = {
  color: "#f0ffb8",
  weight: 3.2,
  fillColor: "#8ddb48",
  fillOpacity: 0.3
};

const RELIGION_HIGHLIGHT_STYLE = {
  color: "#ffd2d2",
  weight: 3.2,
  fillColor: "#ff6464",
  fillOpacity: 0.3
};

const THEME_STYLES = {
  continent: {
    America: "#8ecae6",
    Europe: "#ffb703",
    Asia: "#fb8500",
    Africa: "#90be6d",
    Oceania: "#b388eb",
    Antarctica: "#adb5bd",
    Unknown: "#6c757d"
  },
  religion: {
    cristianismo: "#60a5fa",
    islam: "#f28482",
    hinduismo: "#f6bd60",
    budismo: "#84a59d",
    judaismo: "#cdb4db",
    sijismo: "#ffd166",
    sintoismo: "#43aa8b",
    zoroastrismo: "#bc6c25",
    animismo: "#6a994e",
    "no afiliados": "#8d99ae",
    vudu: "#b56576",
    otras: "#8ecae6"
  },
  politics: {
    presidencialismo: "#577590",
    semipresidencialismo: "#4cc9f0",
    parlamentarismo: "#a8dadc",
    teocracia: "#f3722c",
    monarquia_constitucional: "#ffd166",
    monarquia_absoluta: "#f94144",
    otros: "#7b8ea8"
  },
  historyType: {
    independencia: "#3a86ff",
    union: "#8338ec",
    "disolucion de otro estado": "#ff006e",
    revolucion: "#fb5607",
    "guerra civil": "#ef476f",
    "territorio dependiente": "#4d96ff",
    "territorio disputado": "#f8961e",
    "territorio no incorporado": "#90be6d",
    "tratado internacional": "#6c757d",
    "legal y pacifica": "#06d6a0",
    otros: "#8d99ae"
  },
  exportBreadth: [
    { min: 12, color: "#14213d", label: "12 sectores o mas" },
    { min: 8, color: "#1d3557", label: "8 a 11 sectores" },
    { min: 5, color: "#457b9d", label: "5 a 7 sectores" },
    { min: 3, color: "#7fb3d5", label: "3 a 4 sectores" },
    { min: 1, color: "#bde0fe", label: "1 a 2 sectores" },
    { min: 0, color: "#e9f5ff", label: "Sin datos" }
  ],
  industryBreadth: [
    { min: 12, color: "#283618", label: "12 ramas o mas" },
    { min: 8, color: "#4f772d", label: "8 a 11 ramas" },
    { min: 5, color: "#7aa95c", label: "5 a 7 ramas" },
    { min: 3, color: "#a7c957", label: "3 a 4 ramas" },
    { min: 1, color: "#d4e09b", label: "1 a 2 ramas" },
    { min: 0, color: "#eef5d2", label: "Sin datos" }
  ],
  capitalShare: [
    { min: 30, color: "#4a0d67", label: "30% o mas" },
    { min: 20, color: "#7b2cbf", label: "20% a 29,9%" },
    { min: 10, color: "#9d4edd", label: "10% a 19,9%" },
    { min: 5, color: "#c77dff", label: "5% a 9,9%" },
    { min: 1, color: "#e0aaff", label: "1% a 4,9%" },
    { min: 0, color: "#f5e9ff", label: "Sin datos" }
  ],
  population: [
    { min: 200000000, color: "#081c15", label: "200 M o mas" },
    { min: 100000000, color: "#1b4332", label: "100 M a 199,9 M" },
    { min: 50000000, color: "#2d6a4f", label: "50 M a 99,9 M" },
    { min: 10000000, color: "#40916c", label: "10 M a 49,9 M" },
    { min: 1000000, color: "#74c69d", label: "1 M a 9,9 M" },
    { min: 0, color: "#b7e4c7", label: "Menos de 1 M" }
  ],
  gdp: [
    { min: 5000000000000, color: "#081c15", label: "US$ 5 B o mas" },
    { min: 1000000000000, color: "#1b4332", label: "US$ 1 B a 4,9 B" },
    { min: 250000000000, color: "#2d6a4f", label: "US$ 250 mil M a 999 mil M" },
    { min: 50000000000, color: "#40916c", label: "US$ 50 mil M a 249 mil M" },
    { min: 10000000000, color: "#74c69d", label: "US$ 10 mil M a 49 mil M" },
    { min: 0, color: "#b7e4c7", label: "Menos de US$ 10 mil M" }
  ],
  gdpPerCapita: [
    { min: 60000, color: "#03045e", label: "US$ 60.000 o mas" },
    { min: 30000, color: "#0077b6", label: "US$ 30.000 a 59.999" },
    { min: 15000, color: "#00b4d8", label: "US$ 15.000 a 29.999" },
    { min: 5000, color: "#48cae4", label: "US$ 5.000 a 14.999" },
    { min: 1000, color: "#90e0ef", label: "US$ 1.000 a 4.999" },
    { min: 0, color: "#caf0f8", label: "Menos de US$ 1.000" }
  ],
  inflation: [
    { min: 100, color: "#7f0000", label: "100% o mas" },
    { min: 20, color: "#c1121f", label: "20% a 99,9%" },
    { min: 10, color: "#e85d04", label: "10% a 19,9%" },
    { min: 5, color: "#f48c06", label: "5% a 9,9%" },
    { min: 0, color: "#ffba08", label: "0% a 4,9%" },
    { min: -1000, color: "#adb5bd", label: "Deflacion" }
  ],
  militaryActive: [
    { min: 1000000, color: "#3d0c02", label: "1 M o mas" },
    { min: 500000, color: "#7f1d1d", label: "500 mil a 999 mil" },
    { min: 250000, color: "#b91c1c", label: "250 mil a 499 mil" },
    { min: 100000, color: "#dc2626", label: "100 mil a 249 mil" },
    { min: 10000, color: "#f87171", label: "10 mil a 99 mil" },
    { min: 0, color: "#fecaca", label: "Menos de 10 mil" }
  ],
  formationYear: [
    { min: 2000, color: "#5f0f40", label: "2000 en adelante" },
    { min: 1950, color: "#9a031e", label: "1950 a 1999" },
    { min: 1900, color: "#fb8b24", label: "1900 a 1949" },
    { min: 1800, color: "#e36414", label: "1800 a 1899" },
    { min: 1500, color: "#0f4c5c", label: "1500 a 1799" },
    { min: 0, color: "#6c757d", label: "Antes de 1500" }
  ],
  conflicts: [
    { min: 80, color: "#4a0404", label: "80 o mas" },
    { min: 40, color: "#7f1d1d", label: "40 a 79" },
    { min: 20, color: "#b91c1c", label: "20 a 39" },
    { min: 10, color: "#dc2626", label: "10 a 19" },
    { min: 1, color: "#f87171", label: "1 a 9" },
    { min: 0, color: "#fecaca", label: "Sin conflictos" }
  ],
  organizations: [
    { min: 40, color: "#1d3557", label: "40 o mas" },
    { min: 25, color: "#2a6f97", label: "25 a 39" },
    { min: 15, color: "#468faf", label: "15 a 24" },
    { min: 8, color: "#61a5c2", label: "8 a 14" },
    { min: 1, color: "#89c2d9", label: "1 a 7" },
    { min: 0, color: "#d9ed92", label: "Sin organizaciones" }
  ],
  rivals: [
    { min: 20, color: "#6a040f", label: "20 o mas" },
    { min: 10, color: "#9d0208", label: "10 a 19" },
    { min: 5, color: "#d00000", label: "5 a 9" },
    { min: 2, color: "#dc2f02", label: "2 a 4" },
    { min: 1, color: "#f48c06", label: "1" },
    { min: 0, color: "#ffd6a5", label: "Sin rivales" }
  ],
  religionDiversity: [
    { min: 8, color: "#3a0ca3", label: "8 o mas grupos" },
    { min: 6, color: "#7209b7", label: "6 a 7 grupos" },
    { min: 4, color: "#b5179e", label: "4 a 5 grupos" },
    { min: 2, color: "#f72585", label: "2 a 3 grupos" },
    { min: 1, color: "#ff99c8", label: "1 grupo" },
    { min: 0, color: "#ffc8dd", label: "Sin datos" }
  ],
  religionBranch: {
    cristianismo: "#60a5fa",
    islam: "#f28482",
    hinduismo: "#f6bd60",
    budismo: "#84a59d",
    judaismo: "#cdb4db",
    noafiliados: "#8d99ae",
    otras: "#8ecae6"
  },
  exMetropole: {
    "Reino Unido": "#4cc9f0",
    "Francia": "#577590",
    "España": "#ffb703",
    "Portugal": "#f3722c",
    "Países Bajos": "#fb8500",
    "Estados Unidos": "#8d99ae",
    "Sin datos": "#6c757d"
  },
  bloc: {
    OTAN: "#1d3557",
    "Union Europea": "#ffb703",
    Mercosur: "#2a9d8f",
    ASEAN: "#e76f51",
    Commonwealth: "#8ecae6",
    BRICS: "#6a994e",
    ONU: "#adb5bd",
    Otros: "#7b8ea8"
  }
};

Object.assign(THEME_STYLES, {
  density: [
    { min: 500, color: "#3d0c02", label: "500 hab/km2 o mas" },
    { min: 250, color: "#7f1d1d", label: "250 a 499 hab/km2" },
    { min: 100, color: "#b91c1c", label: "100 a 249 hab/km2" },
    { min: 50, color: "#e85d04", label: "50 a 99 hab/km2" },
    { min: 10, color: "#f6aa1c", label: "10 a 49 hab/km2" },
    { min: 0, color: "#ffe6a7", label: "Menos de 10 hab/km2" }
  ],
  urbanization: [
    { min: 60, color: "#14213d", label: "Muy urbanizado" },
    { min: 40, color: "#274c77", label: "Urbanizacion alta" },
    { min: 25, color: "#468faf", label: "Urbanizacion media" },
    { min: 15, color: "#89c2d9", label: "Urbanizacion moderada" },
    { min: 5, color: "#cae9ff", label: "Urbanizacion baja" },
    { min: 0, color: "#edf6ff", label: "Sin datos" }
  ],
  lifeExpectancy: [
    { min: 80, color: "#0b3d20", label: "80 anos o mas" },
    { min: 75, color: "#2d6a4f", label: "75 a 79,9 anos" },
    { min: 70, color: "#52b788", label: "70 a 74,9 anos" },
    { min: 65, color: "#95d5b2", label: "65 a 69,9 anos" },
    { min: 60, color: "#d8f3dc", label: "60 a 64,9 anos" },
    { min: 0, color: "#eff7f1", label: "Menos de 60 anos" }
  ],
  populationGrowth: [
    { min: 3, color: "#6a040f", label: "3% o mas" },
    { min: 2, color: "#9d0208", label: "2% a 2,9%" },
    { min: 1, color: "#dc2f02", label: "1% a 1,9%" },
    { min: 0, color: "#f48c06", label: "0% a 0,9%" },
    { min: -1, color: "#adb5bd", label: "-1% a -0,1%" },
    { min: -100, color: "#6c757d", label: "Caida mayor a 1%" }
  ],
  unemployment: [
    { min: 20, color: "#7f0000", label: "20% o mas" },
    { min: 15, color: "#c1121f", label: "15% a 19,9%" },
    { min: 10, color: "#e85d04", label: "10% a 14,9%" },
    { min: 6, color: "#f4a261", label: "6% a 9,9%" },
    { min: 3, color: "#ffd6a5", label: "3% a 5,9%" },
    { min: 0, color: "#fff4e6", label: "Menos de 3%" }
  ],
  debt: [
    { min: 120, color: "#3c096c", label: "120% del PBI o mas" },
    { min: 90, color: "#5a189a", label: "90% a 119%" },
    { min: 60, color: "#7b2cbf", label: "60% a 89%" },
    { min: 40, color: "#9d4edd", label: "40% a 59%" },
    { min: 20, color: "#c77dff", label: "20% a 39%" },
    { min: 0, color: "#efe2ff", label: "Menos de 20%" }
  ],
  militarySpending: [
    { min: 6, color: "#4a0404", label: "6% del PBI o mas" },
    { min: 4, color: "#7f1d1d", label: "4% a 5,9%" },
    { min: 2.5, color: "#b91c1c", label: "2,5% a 3,9%" },
    { min: 1.5, color: "#dc2626", label: "1,5% a 2,4%" },
    { min: 0.8, color: "#f87171", label: "0,8% a 1,4%" },
    { min: 0, color: "#fecaca", label: "Menos de 0,8%" }
  ],
  exportVolume: [
    { min: 1000000000000, color: "#14213d", label: "US$ 1 B o mas" },
    { min: 250000000000, color: "#1d3557", label: "US$ 250 mil M a 999 mil M" },
    { min: 100000000000, color: "#2a6f97", label: "US$ 100 mil M a 249 mil M" },
    { min: 25000000000, color: "#468faf", label: "US$ 25 mil M a 99 mil M" },
    { min: 5000000000, color: "#89c2d9", label: "US$ 5 mil M a 24 mil M" },
    { min: 0, color: "#dff3fb", label: "Menos de US$ 5 mil M" }
  ],
  gdpPpp: [
    { min: 10000000000000, color: "#081c15", label: "US$ 10 B o mas" },
    { min: 3000000000000, color: "#1b4332", label: "US$ 3 B a 9,9 B" },
    { min: 1000000000000, color: "#2d6a4f", label: "US$ 1 B a 2,9 B" },
    { min: 250000000000, color: "#40916c", label: "US$ 250 mil M a 999 mil M" },
    { min: 50000000000, color: "#74c69d", label: "US$ 50 mil M a 249 mil M" },
    { min: 0, color: "#d8f3dc", label: "Menos de US$ 50 mil M" }
  ],
  inflationHistory: [
    { min: 40, color: "#7f0000", label: "Inflacion historica alta" },
    { min: 20, color: "#c1121f", label: "Persistencia alta" },
    { min: 10, color: "#e85d04", label: "Persistencia media" },
    { min: 5, color: "#f48c06", label: "Presion moderada" },
    { min: 0, color: "#ffba08", label: "Estabilidad relativa" },
    { min: -100, color: "#adb5bd", label: "Deflacion estructural" }
  ],
  naturalResources: {
    energeticos: "#0f4c5c",
    mineros: "#bc6c25",
    agropecuarios: "#6a994e",
    maritimos: "#277da1",
    industriales: "#5e548e",
    diversificados: "#2a9d8f",
    escasos: "#adb5bd"
  },
  geopoliticalIndex: [
    { min: 75, color: "#240046", label: "Potencia global" },
    { min: 55, color: "#5a189a", label: "Potencia mayor" },
    { min: 40, color: "#7b2cbf", label: "Influencia alta" },
    { min: 25, color: "#9d4edd", label: "Influencia media" },
    { min: 10, color: "#c77dff", label: "Influencia limitada" },
    { min: 0, color: "#efe2ff", label: "Influencia baja" }
  ],
  riskRadar: [
    { min: 80, color: "#6a040f", label: "Proxy ≥ 80" },
    { min: 65, color: "#9d0208", label: "Proxy 65–79" },
    { min: 50, color: "#dc2f02", label: "Proxy 50–64" },
    { min: 35, color: "#f48c06", label: "Proxy 35–49" },
    { min: 20, color: "#ffba08", label: "Proxy 20–34" },
    { min: 0, color: "#d9ed92", label: "Proxy < 20" }
  ],
  riskDimension: [
    { min: 80, color: "#7f1d1d", label: "Muy alto" },
    { min: 60, color: "#b91c1c", label: "Alto" },
    { min: 40, color: "#ea580c", label: "Medio" },
    { min: 20, color: "#facc15", label: "Bajo" },
    { min: 0, color: "#bbf7d0", label: "Contenido" }
  ]
});

const THEME_PROXY_KEYS = new Set([
  "urbanization",
  "lifeExpectancy",
  "unemployment",
  "debt",
  "militarySpending",
  "exportVolume",
  "gdpPpp",
  "inflationHistory",
  "geopoliticalIndex",
  "riskRadar",
  "riskMilitary",
  "riskEconomic",
  "riskDiplomatic",
  "riskTerritorial"
]);

if (sharedTheme.MAP_LABEL_SETS) {
  Object.assign(MAP_LABEL_SETS, sharedTheme.MAP_LABEL_SETS);
}
if (sharedTheme.DEFAULT_STYLE) {
  Object.assign(DEFAULT_STYLE, sharedTheme.DEFAULT_STYLE);
}
if (sharedTheme.COUNTRY_HIGHLIGHT_STYLE) {
  Object.assign(COUNTRY_HIGHLIGHT_STYLE, sharedTheme.COUNTRY_HIGHLIGHT_STYLE);
}
if (sharedTheme.CONTINENT_HIGHLIGHT_STYLE) {
  Object.assign(CONTINENT_HIGHLIGHT_STYLE, sharedTheme.CONTINENT_HIGHLIGHT_STYLE);
}
if (sharedTheme.RELIGION_HIGHLIGHT_STYLE) {
  Object.assign(RELIGION_HIGHLIGHT_STYLE, sharedTheme.RELIGION_HIGHLIGHT_STYLE);
}
if (sharedTheme.THEME_STYLES) {
  Object.keys(sharedTheme.THEME_STYLES).forEach(key => {
    THEME_STYLES[key] = sharedTheme.THEME_STYLES[key];
  });
}
if (sharedTheme.THEME_PROXY_KEYS instanceof Set) {
  THEME_PROXY_KEYS.clear();
  sharedTheme.THEME_PROXY_KEYS.forEach(key => THEME_PROXY_KEYS.add(key));
}

function cssColorToCesiumColor(cssColor, alpha = 1) {
  return Cesium.Color.fromCssColorString(cssColor).withAlpha(alpha);
}

class CesiumCountryLayer {
  constructor(code, entities = [], featureName = "") {
    this.code = code;
    this.entities = entities;
    this.entities.forEach(entity => {
      if (!entity.__geoRiskPolylinePositions && entity.polygon?.hierarchy?.getValue) {
        const hierarchy = entity.polygon.hierarchy.getValue(Cesium.JulianDate.now());
        const positions = hierarchy?.positions || [];
        if (positions.length > 2) {
          entity.__geoRiskPolylinePositions = [...positions, positions[0]];
        }
      }
    });
    this.featureName = featureName;
    this.rectangle = this.computeRectangle();
    this.currentStyleKey = "";
  }

  computeRectangle() {
    const rectangles = this.entities
      .map(entity => entity.polygon?.hierarchy?.getValue(Cesium.JulianDate.now()))
      .filter(Boolean)
      .map(hierarchy => Cesium.Rectangle.fromCartesianArray(hierarchy.positions))
      .filter(Boolean);

    if (!rectangles.length) {
      return null;
    }

    return rectangles.reduce((acc, rect) => acc ? Cesium.Rectangle.union(acc, rect, new Cesium.Rectangle()) : rect, null);
  }

  setStyle(style) {
    const borderScale = getDynamicBorderScale();
    const scaledWeight = Math.max(1.2, Math.min((style.weight || 1.4) * borderScale, currentMapMode === "3d" ? 4.8 : 3.6));
    const styleKey = JSON.stringify({
      color: style.color,
      weight: scaledWeight,
      fillColor: style.fillColor,
      fillOpacity: style.fillOpacity
    });

    if (this.currentStyleKey === styleKey) {
      return;
    }

    const previousStyle = this.currentStyleKey ? JSON.parse(this.currentStyleKey) : null;
    const fillChanged = !previousStyle || previousStyle.fillColor !== style.fillColor || previousStyle.fillOpacity !== style.fillOpacity;
    const borderChanged = !previousStyle || previousStyle.color !== style.color;
    const widthChanged = !previousStyle || previousStyle.weight !== scaledWeight;
    const fillColor = fillChanged ? cssColorToCesiumColor(style.fillColor, style.fillOpacity) : null;
    let borderColor = borderChanged ? cssColorToCesiumColor(style.color, 1) : null;
    // A partial failure must not mark this style complete or prevent a later repair.
    this.currentStyleKey = "";
    this.entities.forEach(entity => {
      if (entity.polygon) {
        if (fillChanged) entity.polygon.material = fillColor;
        const outline = entity.polygon.outline;
        if (outline !== false && (!outline?.isConstant || outline.getValue() !== false)) {
          entity.polygon.outline = false;
        }
      }
      if (!entity.polyline && entity.polygon) {
        const positions = entity.__geoRiskPolylinePositions || [];
        if (positions.length > 2) {
          entity.polyline = new Cesium.PolylineGraphics({
            positions,
            clampToGround: false,
            width: scaledWeight,
            material: borderColor ||= cssColorToCesiumColor(style.color, 1)
          });
        }
      } else if (entity.polyline) {
        if (borderChanged) entity.polyline.material = borderColor;
        if (widthChanged) entity.polyline.width = scaledWeight;
      }
    });
    this.currentStyleKey = styleKey;
  }

  getBounds() {
    return this.rectangle;
  }
}

function createLayerGroup(layers = []) {
  return {
    layers,
    getBounds() {
      const rectangles = layers.map(layer => layer?.getBounds?.()).filter(Boolean);
      if (!rectangles.length) {
        return null;
      }
      return rectangles.reduce((acc, rect) => acc ? Cesium.Rectangle.union(acc, rect, new Cesium.Rectangle()) : rect, null);
    }
  };
}

function getCountryLabelData() {
  const zoomBucket = get3DZoomBucket();
  const minScore = zoomBucket === "near"
    ? (isMobileLayout() ? 0.0016 : 0.00075)
    : zoomBucket === "mid"
      ? (isMobileLayout() ? 0.0026 : 0.00105)
      : (isMobileLayout() ? 0.0052 : 0.0022);
  return [...countryLayers.values()]
    .map(layer => {
      const bounds = layer.getBounds();
      if (!bounds) {
        return null;
      }
      const center = Cesium.Rectangle.center(bounds);
      const width = bounds.width;
      const height = bounds.height;
      return {
        id: `country-label-${layer.code}`,
        text: countriesData[layer.code]?.name || layer.featureName || layer.code,
        lon: Cesium.Math.toDegrees(center.longitude),
        lat: Cesium.Math.toDegrees(center.latitude),
        sizeScore: width * height
      };
    })
    .filter(Boolean)
    .filter(item => item.sizeScore >= minScore)
    .sort((a, b) => b.sizeScore - a.sizeScore);
}

function clearMapLabels() {
  if (!viewer || (!labelEntities.length && !hiddenLabelEntities.length)) return false;
  return mapStyleCore.withEntityEventsSuspended(viewer.entities, () => {
    [...labelEntities, ...hiddenLabelEntities].forEach(entity => viewer.entities.remove(entity));
    labelEntities = [];
    hiddenLabelEntities = [];
    return true;
  });
}

function hideMapLabels() {
  if (!labelEntities.length) return false;
  return mapStyleCore.withEntityEventsSuspended(viewer.entities, () => {
    labelEntities.forEach(entity => { entity.show = false; });
    hiddenLabelEntities = labelEntities;
    labelEntities = [];
    return true;
  });
}

function getMapLabelMaxDistance(category) {
  return category === "country" ? 18000000 : 30000000;
}

function isMapLabelVisible(position, maximumDistance) {
  const scene = viewer.scene;
  const offset = Cesium.Cartesian3.subtract(viewer.camera.positionWC, position, new Cesium.Cartesian3());
  if (Cesium.Cartesian3.magnitudeSquared(offset) > maximumDistance * maximumDistance) return false;
  // Surface labels ignore the depth buffer to remain legible over country fills.
  // Cull the far side explicitly using the ellipsoid's tangent plane.
  const normal = scene.globe.ellipsoid.geodeticSurfaceNormal(position, new Cesium.Cartesian3());
  if (Cesium.Cartesian3.dot(normal, offset) <= 0) return false;
  const point = scene.cartesianToCanvasCoordinates(position);
  return Boolean(point && point.x >= 0 && point.y >= 0 &&
    point.x <= scene.canvas.clientWidth && point.y <= scene.canvas.clientHeight);
}

function getMapLabelFont(category) {
  const isContext = category !== "country";
  const zoomBucket = get3DZoomBucket();
  const countryFont = zoomBucket === "near" ? "700 14px Segoe UI, sans-serif" : zoomBucket === "mid" ? "600 13px Segoe UI, sans-serif" : "600 12px Segoe UI, sans-serif";
  const contextFont = zoomBucket === "near" ? "700 16px Segoe UI, sans-serif" : zoomBucket === "mid" ? "600 15px Segoe UI, sans-serif" : "600 14px Segoe UI, sans-serif";
  return isContext ? contextFont : countryFont;
}

function buildLabelEntityConfig(item, category = "country", position = Cesium.Cartesian3.fromDegrees(item.lon, item.lat, 0)) {
  const isContext = category !== "country";
  return {
    id: item.id,
    position,
    label: {
      text: item.text,
      font: getMapLabelFont(category),
      fillColor: isContext
        ? cssColorToCesiumColor("#e8f6ff", 0.96)
        : cssColorToCesiumColor("#f3fbff", 0.92),
      outlineColor: cssColorToCesiumColor("#04101c", 0.96),
      outlineWidth: isContext ? 4 : 3,
      style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      showBackground: true,
      backgroundColor: isContext
        ? cssColorToCesiumColor("rgba(4,16,28,0.52)", 0.52)
        : cssColorToCesiumColor("rgba(4,16,28,0.42)", 0.42),
      pixelOffset: new Cesium.Cartesian2(0, 0),
      scaleByDistance: new Cesium.NearFarScalar(1500000, isContext ? 1.0 : 0.92, 24000000, isContext ? 0.62 : 0.45),
      translucencyByDistance: new Cesium.NearFarScalar(2500000, 1, 26000000, 0),
      distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, getMapLabelMaxDistance(category)),
      horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
      verticalOrigin: Cesium.VerticalOrigin.CENTER,
      disableDepthTestDistance: Number.POSITIVE_INFINITY
    }
  };
}

function renderMapLabels() {
  if (!viewer) {
    return;
  }
  if (historicalMap || labelMode === "none" || currentMapMode !== "3d" || cancelPendingMapTransition) {
    if (clearMapLabels()) viewer.scene.requestRender();
    return;
  }
  if (isCameraNavigating) {
    if (hideMapLabels()) viewer.scene.requestRender();
    return;
  }

  mapStyleCore.withEntityEventsSuspended(viewer.entities, () => {
    // Retain only the previous view, never a cache of every visited country.
    const previousLabels = new Map([...labelEntities, ...hiddenLabelEntities].map(entity => [entity.id, entity]));
    const nextLabels = [];
    let changed = false;
    const time = viewer.clock.currentTime;
    const zoomBucket = get3DZoomBucket();
    const countries = getCountryLabelData();
    const maxCountries = zoomBucket === "near"
      ? (isMobileLayout() ? 58 : 120)
      : zoomBucket === "mid"
        ? (isMobileLayout() ? 38 : 88)
        : (isMobileLayout() ? 20 : 52);
    const addVisibleLabel = (item, category) => {
      const position = Cesium.Cartesian3.fromDegrees(item.lon, item.lat, 0);
      if (isMapLabelVisible(position, getMapLabelMaxDistance(category))) {
        let entity = previousLabels.get(item.id);
        if (entity) {
          previousLabels.delete(item.id);
          if (!Cesium.Cartesian3.equals(entity.position.getValue(time), position)) { entity.position = position; changed = true; }
          if (entity.label.text.getValue(time) !== item.text) { entity.label.text = item.text; changed = true; }
          const font = getMapLabelFont(category);
          if (entity.label.font.getValue(time) !== font) { entity.label.font = font; changed = true; }
          if (!entity.show) { entity.show = true; changed = true; }
        } else {
          entity = viewer.entities.add(buildLabelEntityConfig(item, category, position));
          changed = true;
        }
        nextLabels.push(entity);
      }
    };
    countries.slice(0, maxCountries).forEach(item => addVisibleLabel(item, "country"));

    if (labelMode === "full" && zoomBucket !== "far") {
      [...MAP_LABEL_SETS.continents, ...MAP_LABEL_SETS.oceans].forEach(item => {
        addVisibleLabel(item, "context");
      });
    }
    if (previousLabels.size) changed = true;
    previousLabels.forEach(entity => viewer.entities.remove(entity));
    labelEntities = nextLabels;
    hiddenLabelEntities = [];
    if (changed) viewer.scene.requestRender();
  });
}

function focusRectangle(bounds, options = {}) {
  if (!viewer || !bounds) {
    return;
  }
  activeFocusToken += 1;
  const width = Math.abs(bounds.east - bounds.west);
  const height = Math.abs(bounds.north - bounds.south);
  const area = Math.max(width * height, 0.0001);
  const duration = options.instant || mapMotionPreference.matches
    ? 0
    : (currentMapMode === "2d"
        ? (isMobileLayout() ? 0.16 : 0.22)
        : (area < 0.02
            ? (isMobileLayout() ? 0.38 : 0.62)
            : area < 0.12
              ? (isMobileLayout() ? 0.46 : 0.78)
              : (isMobileLayout() ? 0.52 : 0.9)));
  viewer.camera.cancelFlight();
  viewer.camera.flyTo({
    destination: bounds,
    duration,
    complete: () => {
      if (options.onComplete) {
        options.onComplete();
      }
    }
  });
  viewer.scene.requestRender();
}

function update3DPresentationState() {
  const isPresentation = document.body.classList.contains("presentation-mode");
  const toolbar = document.getElementById("map-toolbar");
  if (isPresentation && toolbar?.open) {
    toolbar.open = false;
  }
  if (viewer && currentMapMode === "3d") {
    viewer.scene.skyAtmosphere.show = !isPresentation && qualityPreset === "high";
    viewer.scene.globe.showGroundAtmosphere = !isPresentation && qualityPreset === "high";
  }
  viewer?.scene?.requestRender?.();
}

function applyAppMode(mode = "default", persist = true) {
  appMode = ["default", "analysis", "encyclopedia", "presentation"].includes(mode) ? mode : "default";
  appStore?.setState({ appMode }, "app-mode");
  document.body.dataset.appMode = appMode;
  document.body.classList.toggle("presentation-mode", appMode === "presentation");
  if (persist) {
    writeLocalPreference(STORAGE_KEYS.appMode, appMode);
    writeLocalPreference(STORAGE_KEYS.presentation, String(appMode === "presentation"), false);
  }

  const select = document.getElementById("app-mode-select");
  if (select) {
    select.value = appMode;
  }

  const preferredThemesByMode = {
    analysis: "riskRadar",
    encyclopedia: "qualityScore",
    presentation: "default"
  };
  const preferredTheme = preferredThemesByMode[appMode];
  const replaceableThemes = new Set(["default", "qualityScore", "geopoliticalIndex", "riskRadar"]);
  if (preferredTheme && replaceableThemes.has(currentTheme)) {
    setTheme(preferredTheme);
    const themeSelect = document.getElementById("theme-select");
    if (themeSelect) {
      themeSelect.value = preferredTheme;
    }
  }

  const rankingsPanel = document.getElementById("rankings-panel");
  const toolbar = document.getElementById("map-toolbar");
  const comparePanel = document.getElementById("compare-hub-panel");
  const quizPanel = document.getElementById("quiz-hub-panel");
  const newsPanel = document.getElementById("news-hub-panel");
  if (rankingsPanel) {
    rankingsPanel.open = appMode === "analysis";
  }
  if (toolbar) {
    toolbar.open = appMode === "analysis" || appMode === "encyclopedia";
  }
  if (comparePanel) {
    comparePanel.open = appMode === "analysis" && compareSelection.length > 0;
  }
  if (quizPanel) {
    quizPanel.open = false;
  }
  if (newsPanel) {
    newsPanel.open = appMode === "presentation" ? false : newsPanel.open;
  }
  if (appMode === "encyclopedia" && currentPanelState.type === "country" && currentPanelState.code) {
    const selectedCountry = countriesData[currentPanelState.code];
    if (selectedCountry) {
      renderCountry(selectedCountry);
    }
  }

  updateStaticText();
  update3DPresentationState();
  updateAppStatusPanel();
}

function openIntroModal() {
  const modal = document.getElementById("intro-modal");
  if (!modal) {
    return;
  }
  setupIntroModalControls(modal);
  updateIntroActionText();
  updateIntroRuntimeStatus();
  modal.hidden = false;
  syncModalOpenState();
}

function closeIntroModal(markSeen = true) {
  const modal = document.getElementById("intro-modal");
  if (!modal || modal.hidden) {
    return;
  }
  modal.hidden = true;
  if (markSeen) {
    writeLocalPreference(STORAGE_KEYS.introSeen, "true", false);
  }
  syncModalOpenState();
}

function focusSearchInput() {
  window.setTimeout(() => document.getElementById("map-search-input")?.focus({ preventScroll: true }), 0);
}

function openCompareHubFromIntro() {
  const panel = document.getElementById("compare-hub-panel");
  if (!panel) {
    return;
  }
  closeMobileHubPanels();
  panel.open = true;
  syncMobilePanelControlState();
  window.setTimeout(() => document.getElementById("compare-country-search")?.focus({ preventScroll: true }), 0);
}

function openRankingsFromIntro() {
  const panel = document.getElementById("rankings-panel");
  if (!panel) {
    return;
  }
  if (isMobileLayout()) openMobilePanel("left");
  panel.open = true;
  syncMobilePanelControlState();
  window.setTimeout(() => panel.querySelector("summary")?.focus({ preventScroll: true }), 0);
}

function updateWorkspaceText() {
  const en = currentLanguage === "en";
  document.getElementById("workspace-nav")?.setAttribute("aria-label", en ? "Main navigation" : "Navegación principal");
  document.getElementById("search-bar")?.setAttribute("aria-label", en ? "Global search" : "Búsqueda global");
  document.getElementById("map-search-input")?.setAttribute("aria-label", en
    ? "Search by country, conflict, region or organization" : "Buscar país, conflicto, región u organización");
  document.getElementById("workspace-map")?.setAttribute("aria-label", en ? "GeoRisk, map" : "GeoRisk, mapa");
  document.getElementById("open-history-atlas-button")?.setAttribute("aria-label", en ? "Historical atlas" : "Atlas histórico");
  const labels = { learning: ["Aprender", "Learn"], profile: ["Enciclopedia", "Encyclopedia"], compare: ["Comparador", "Compare"], trade: ["Comercio", "Trade"],
    analytics: ["Análisis multidimensional", "Multidimensional analysis"],
    regions: ["Estudios regionales","Regional studies"],
    relations: ["Relaciones", "Relations"], network: ["Red de vínculos", "Relationship network"], rankings: ["Rankings", "Rankings"], quiz: ["Quiz", "Quiz"], news: ["Noticias", "News"] };
  document.querySelectorAll("[data-workspace]").forEach(button => { button.textContent = labels[button.dataset.workspace][Number(en)]; });
  document.getElementById("workspace-tools-text").textContent = en ? "Tools" : "Herramientas";
  document.getElementById("workspace-data-link").textContent = en ? "Start without map" : "Iniciar sin mapa";
  document.getElementById("workspace-share").textContent = en ? "Share context" : "Compartir contexto";
  document.getElementById("workspace-appearance-label").textContent = en ? "Appearance" : "Apariencia";
  const appearance = document.getElementById("workspace-appearance");
  [en ? "Dark" : "Oscura", en ? "Light" : "Clara", en ? "System" : "Del sistema"].forEach((label, index) => {
    appearance.options[index].textContent = label;
  });
  uiPolish.syncNetworkStatus?.();
}

function setupWorkspaceNavigation() {
  const nav = document.getElementById("workspace-nav");
  const tools = document.getElementById("workspace-tools");
  const summary = document.getElementById("workspace-tools-label");
  const hint = document.getElementById("workspace-hint");
  const search = document.getElementById("map-search-input");
  const appearance = document.getElementById("workspace-appearance");
  appearance.value = window.GeoRiskTheme.getAppearance();
  appearance.addEventListener("change", () => {
    if (!window.GeoRiskTheme.setAppearance(appearance.value)) {
      hint.textContent = currentLanguage === "en" ? "Appearance changed for this session." : "La apariencia cambió para esta sesión.";
      hint.hidden = false;
    }
  });
  const openProfile = async section => {
    if (currentPanelState.type !== "country" || !countriesData[currentPanelState.code]) {
      hint.textContent = currentLanguage === "en" ? "Search for a country to open its profile." : "Buscá un país para abrir su ficha.";
      hint.hidden = false;
      search.setAttribute("aria-describedby", hint.id);
      focusSearchInput();
      return;
    }
    openCountryModal();
    if (section) await activateCountrySection(`country-section-${section}`);
  };
  const openHub = name => {
    closeMobilePanels();
    closeMobileHubPanels();
    const panel = document.getElementById(`${name}-hub-panel`);
    panel.open = true;
    panel.querySelector("summary")?.focus({ preventScroll: true });
  };
  const actions = {
    network: () => openNetwork(),
    analytics: () => openAnalytics(),
    regions: () => openRegions(),
    learning: () => openLearning(), profile: () => openProfile(), compare: openCompareHubFromIntro, rankings: openRankingsFromIntro,
    trade: () => compareSelection.length > 1 ? openSeriesComparison(compareSelection, true) : openProfile("economy"),
    relations: () => openProfile("relations"), quiz: () => openHub("quiz"), news: () => openHub("news")
  };
  document.getElementById("workspace-share").addEventListener("click", () => {
    const code = currentPanelState.type === "country" ? currentPanelState.code : "";
    void showPublicContext(code ? { kind: "country", code } : null);
  });
  window.addEventListener("hashchange", () => { void restorePublicContext(); });
  nav.addEventListener("click", event => {
    const target = event.target.closest("button");
    if (!target) return;
    if (tools.contains(target)) {
      tools.open = false;
      summary.focus({ preventScroll: true });
    }
    if (target.id === "workspace-map") {
      if (document.body.classList.contains("workspace-lite")) {
        const mapUrl = new URL(location.href);
        mapUrl.searchParams.delete("view");
        location.assign(mapUrl.href);
        return;
      }
      tools.open = false;
      closeMobilePanels();
      closeMobileHubPanels();
      document.getElementById("map-toolbar").open = false;
      document.getElementById("rankings-panel").open = false;
      if (appMode === "presentation") applyAppMode("default");
    }
    actions[target.dataset.workspace]?.();
  }, true);
  nav.addEventListener("keydown", event => {
    if (event.key === "Escape" && tools.open) {
      event.stopPropagation();
      tools.open = false;
      summary.focus({ preventScroll: true });
    }
  });
  nav.addEventListener("focusout", event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) tools.open = false;
  });
  search.addEventListener("input", () => {
    hint.hidden = true;
    search.removeAttribute("aria-describedby");
  });
}

function runIntroAction(action) {
  closeIntroModal();
  if (action === "search") {
    focusSearchInput();
    return;
  }
  if (action === "risk") {
    applyAppMode("analysis");
    setTheme("riskRadar");
    openRankingsFromIntro();
    return;
  }
  if (action === "compare") {
    openCompareHubFromIntro();
    return;
  }
  if (action === "conflicts") {
    setTheme("conflicts");
    openRankingsFromIntro();
  }
}

function updateIntroActionText() {
  const labels = {
    search: currentLanguage === "en"
      ? ["Search or tap", "Open a profile from search or map."]
      : ["Buscar o tocar", "Abre una ficha desde buscador o mapa."],
    risk: currentLanguage === "en"
      ? ["View risks", "Color the map by risk radar."]
      : ["Ver riesgos", "Colorea el mapa por radar de riesgo."],
    compare: currentLanguage === "en"
      ? ["Compare", "Prepare a country comparison."]
      : ["Comparar", "Prepara una comparacion entre paises."],
    conflicts: currentLanguage === "en"
      ? ["Conflicts", "Show the conflict layer."]
      : ["Conflictos", "Muestra la capa de conflictos."]
  };
  document.querySelectorAll("[data-intro-action]").forEach(button => {
    const [title, subtitle] = labels[button.dataset.introAction] || [];
    if (!title) return;
    const titleNode = button.querySelector("strong");
    const subtitleNode = button.querySelector("small");
    if (titleNode) titleNode.textContent = title;
    if (subtitleNode) subtitleNode.textContent = subtitle;
  });
}

function setupIntroModalControls(modal = document.getElementById("intro-modal")) {
  if (!modal || modal.dataset.controlsReady === "true") {
    return;
  }

  modal.dataset.controlsReady = "true";
  document.getElementById("intro-modal-close")?.addEventListener("click", () => closeIntroModal());
  document.getElementById("intro-start-button")?.addEventListener("click", () => {
    closeIntroModal();
    focusSearchInput();
  });
  modal.addEventListener("click", event => {
    if (event.target.closest("[data-close-intro-modal='true']")) {
      closeIntroModal();
      return;
    }
    const introAction = event.target.closest("[data-intro-action]");
    if (introAction) {
      runIntroAction(introAction.dataset.introAction || "search");
      return;
    }
    const modeButton = event.target.closest("[data-app-mode-choice]");
    if (modeButton) {
      applyAppMode(modeButton.dataset.appModeChoice || "default");
      closeIntroModal();
      return;
    }
    const introTarget = event.target.closest("[data-intro-target]");
    if (introTarget) {
      document.getElementById(introTarget.dataset.introTarget)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
}

let cancelProductWork, historicalMap;

function openProductModal(title, bodyHtml) {
  historicalMap?.close();
  const modal = document.getElementById("product-modal");
  const body = document.getElementById("product-modal-body");
  if (!modal || !body) {
    return;
  }
  cancelProductWork?.();
  cancelProductWork = undefined;
  body.innerHTML = `<h2 id="product-modal-title">${escapeHtml(title)}</h2>${bodyHtml}`;
  modal.hidden = false;
  syncModalOpenState();
}

function closeProductModal() {
  historicalMap?.close();
  const modal = document.getElementById("product-modal");
  if (!modal) {
    return;
  }
  cancelProductWork?.();
  cancelProductWork = undefined;
  modal.hidden = true;
  syncModalOpenState();
  document.getElementById("history-atlas")?.remove();
  document.getElementById("bilateral-comparison")?.remove();
  document.getElementById("series-comparison")?.remove();
  document.getElementById("research-workspace")?.remove();
  document.getElementById("research-report")?.remove();
}

let learningPick;
async function openLearning(picked) {
  learningPick?.abort();
  const language = currentLanguage;
  const en = language === "en";
  openProductModal(en ? "Learning centre" : "Centro de aprendizaje",
    '<div id="learning"><p role="status">' + (en ? "Loading activities…" : "Cargando actividades…") + '</p></div>');
  const root = document.getElementById("learning");
  const controller = new AbortController();
  const { signal } = controller;
  cancelProductWork = () => {
    controller.abort();
    root.remove();
  };
  if (!document.getElementById("learning-style")) {
    const link = document.createElement("link");
    link.id = "learning-style";
    link.rel = "stylesheet";
    link.href = "./app-learning.css?v=" + APP_VERSION;
    document.head.append(link);
  }
  function pick(prompt) {
    closeProductModal();
    const pending = new AbortController();
    learningPick = pending;
    const cancel = document.createElement("button");
    cancel.className = "panel-action-button";
    cancel.id = "learning-pick";
    cancel.textContent = prompt + (en ? " · Return to choices" : " · Volver a opciones");
    pending.signal.addEventListener("abort", () => { cancel.remove(); learningPick = null; }, {once:true});
    const back = () => openLearning(null);
    cancel.onclick = back;
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") back();
    }, {signal:pending.signal});
    document.body.append(cancel);
    cancel.focus();
  }
  async function visit(action, item) {
    closeProductModal();
    const [code] = item.codes;
    if (action === "atlas") return openHistoricalAtlas({reference:{kind:"event",id:item.event}});
    if (action === "series") return openSeriesComparison(item.codes, item.topic === "trade");
    if (action === "bilateral") return openBilateralComparison(item.codes);
    if (action === "radar") return document.getElementById("open-risk-radar-button").click();
    if (action === "map") return selectCountryLayersWhenReady(code);
    if (await openCountryByCode(code) && action === "relations" && currentPanelState.code === code)
      await activateCountrySection("country-section-relations");
  }
  try {
    const ui = await import("./app-learning-ui.js?v=" + APP_VERSION);
    if (signal.aborted) return;
    await ui.mount(root, { index:countriesData, language, signal, escape:escapeHtml, visit, pick, picked,
      mapAvailable:Boolean(viewer && countryLayers.size),
      load: path => fetchCountryDataJson("./data/" + path + ".json?v=" + APP_VERSION,
        data => Boolean(data && typeof data === "object"), 20000, signal),
      present: () => {
        const previous = appMode;
        applyAppMode("presentation", false);
        return () => applyAppMode(previous, false);
      },
      download: async content => {
        if (!await ensureDeferredUiModule("exportShare") || signal.aborted) return false;
        exportShareUi.exportJson(content, "georisk-learning-v1", {language});
        return true;
      }
    });
  } catch {
    if (signal.aborted) return;
    root.textContent = en ? "Learning unavailable. " : "Aprendizaje no disponible. ";
    const retry = document.createElement("button");
    retry.textContent = en ? "Retry" : "Reintentar";
    retry.onclick = () => openLearning(picked);
    root.append(retry);
  }
}

async function openSeriesComparison(codes, compareTrade = false, restore = null) {
  const language = currentLanguage;
  const en = language === "en";
  const title = compareTrade ? (en ? "Compare merchandise trade" : "Comparar comercio de mercancías")
    : (en ? "Compare historical series" : "Comparar series históricas");
  openProductModal(title,
    `<div id="series-comparison"><p role="status">${en ? "Loading series…" : "Cargando series…"}</p></div>`);
  const root = document.getElementById("series-comparison");
  if (!root) return;
  const controller = new AbortController();
  const { signal } = controller;
  cancelProductWork = () => controller.abort();
  const selected = [...new Set(codes)].filter(code => /^[A-Z]{3}$/.test(code) && Object.hasOwn(countriesData, code)).slice(0, 5);
  const ready = await Promise.all(["seriesCompare", compareTrade ? "trade" : "countrySeries", "compare"].map(ensureDeferredUiModule));
  if (signal.aborted) return;
  const retry = () => openSeriesComparison(selected, compareTrade, restore);
  if (!ready.every(Boolean) || !window.GeoRiskSeriesCompare) {
    root.innerHTML = `<p role="status">${en ? "Series unavailable." : "Series no disponibles."}</p><button type="button" class="panel-action-button">${en ? "Retry" : "Reintentar"}</button>`;
    const button = root.querySelector("button");
    button.addEventListener("click", retry, { once: true });
    button.focus();
    return;
  }
  const trade = compareTrade ? window.GeoRiskTradeUi : null;
  const profiles = await Promise.all(selected.map(async code => {
    try {
      const group = trade ? "trade" : "series";
      const validate = trade ? trade.isMerchandiseTrade : window.GeoRiskCountrySeries.isCountrySeries;
      const payload = await fetchCountryDataJson(`./data/countries/${group}/${code}.json?v=${APP_VERSION}`,
        data => validate(data, code), 20000, signal);
      return { code, name: countriesData[code].name, series: trade ? trade.tradeAsSeries(payload) : payload.series };
    } catch {
      return { code, name: countriesData[code].name, series: [], failed: true };
    }
  }));
  if (signal.aborted) return;
  window.GeoRiskSeriesCompare.mountSeriesComparison(root, profiles, {
    language, escapeHtml, retry, trade, restore, serializeCsv: compareUi.serializeComparisonCsv,
    save: fields => openResearch({ context: { kind: compareTrade ? "trade" : "historical", codes: selected, ...fields } }),
    share: fields => showPublicContext({ kind: compareTrade ? "trade" : "historical", codes: selected, ...fields }, root),
    exportCsv: async content => {
      if (await ensureDeferredUiModule("exportShare") && !signal.aborted) {
        exportShareUi.exportCsv(content, trade ? "georisk-merchandise" : "georisk-series", { language });
      }
    }
  });
}

let historicalTimelineRequest;
let historicalCatalogueRequest;
const historicalEntityRequests = new Map();

async function openHistoricalAtlas(argument) {
  const initialCountry = typeof argument === "string" && Object.hasOwn(countriesData, argument) ? argument : "";
  const reference = argument?.reference;
  const en = currentLanguage === "en";
  openProductModal(en ? "Historical atlas" : "Atlas histórico",
    `<div id="history-atlas"><p role="status">${en ? "Loading the timeline…" : "Cargando la cronología…"}</p></div>`);
  const root = document.getElementById("history-atlas");
  const isCurrent = () => root?.isConnected && !document.getElementById("product-modal").hidden;
  try {
    const loaded = await ensureDeferredUiModule("historyAtlas");
    if (!isCurrent()) return;
    if (!loaded) throw new Error("Historical atlas module unavailable");
    historicalTimelineRequest ||= fetchCountryDataJson(`./data/timeline_index.json?v=${APP_VERSION}`, Array.isArray)
      .catch(error => { historicalTimelineRequest = null; throw error; });
    const atlas = window.GeoRiskHistoryAtlas;
    historicalCatalogueRequest ||= fetchCountryDataJson(`./data/history/catalog.json?v=${APP_VERSION}`, atlas.validHistoryCatalogue)
      .catch(() => { historicalCatalogueRequest = null; return null; });
    const [rows, catalogue] = await Promise.all([historicalTimelineRequest, historicalCatalogueRequest]);
    if (!isCurrent()) return;
    atlas.mountHistoryAtlas(root, rows, {
      countries: countriesData, escapeHtml, year: formatHistoricalYear, continentLabel: translateContinentName, language: currentLanguage,
      initialCountry, reference, filters: argument?.filters, catalogue, safeUrl: getSafeConflictSourceUrl, retryCatalogue: () => openHistoricalAtlas(argument),
      evolution: openEvolution,
      saveReference: item => openResearch({ reference: item }),
      saveFilters: filters => openResearch({ context: filters }),
      shareFilters: filters => showPublicContext(filters, root),
      loadEntity: id => {
        if (!catalogue?.entities.some(entry => entry.id === id)) return Promise.reject(new Error("Unknown historical entity"));
        if (!historicalEntityRequests.has(id)) {
          const request = fetchCountryDataJson(`./data/history/${encodeURIComponent(id)}.json?v=${APP_VERSION}`,
            detail => atlas.validHistoryEntity(detail, id, catalogue))
            .catch(error => { historicalEntityRequests.delete(id); throw error; });
          historicalEntityRequests.set(id, request);
        }
        return historicalEntityRequests.get(id);
      },
      canHighlight: code => countryLayers.has(code),
      openCountry: code => { closeProductModal(); void openCountryByCode(code); },
      highlight: codes => { closeProductModal(); selectCountryGroupLayers(codes.map(code => countriesData[code])); },
      openConflict: event => {
        closeProductModal();
        openConflictModal(registerConflictModal({ name: event.title, startYear: event.year, endYear: event.endYear }));
      }
    });
  } catch (error) {
    if (!isCurrent()) return;
    console.warn("No se pudo abrir el atlas histórico:", error);
    root.innerHTML = `<p role="status">${en ? "The timeline could not load. Check your connection." : "No se pudo cargar la cronología. Revisá la conexión."}</p>
      <button class="panel-action-button" type="button">${en ? "Retry" : "Reintentar"}</button>`;
    root.querySelector("button").addEventListener("click", () => openHistoricalAtlas(initialCountry), { once: true });
  }
}

let historyWorkspaceCached=false;
async function retainHistoryWorkspace(signal){
  // The first lite navigation imports both dependencies before the worker takes control.
  if(historyWorkspaceCached||!navigator.serviceWorker?.controller||!navigator.onLine)return;
  const responses=await Promise.all(["text","uiPolish"].map(name=>
    fetch(DEFERRED_UI_MODULES[name],{signal,cache:"force-cache"})));
  historyWorkspaceCached=responses.every(r=>r.ok);
}

async function openEvolution(initial={}){
  const en=currentLanguage==="en",owner=new AbortController();
  openProductModal(en?"States and territories over time":"Evolución de Estados y territorios",
    '<section id="evolution"><p role="status">'+(en?"Loading…":"Cargando…")+'</p></section>');
  const root=document.getElementById("evolution");
  const css=document.createElement("link");
  css.rel="stylesheet";css.href="./app-evolution.css?v="+APP_VERSION;
  document.head.append(css);
  cancelProductWork=()=>{owner.abort();root.remove();css.remove();};
  try{
    const [module,loaded,compare]=await Promise.all([import(`./app-evolution.js?v=${APP_VERSION}`),ensureDeferredUiModule("historyAtlas"),ensureDeferredUiModule("compare")]);
    if(owner.signal.aborted)return;
    if(!loaded||!compare)throw Error("Atlas");
    const atlas=window.GeoRiskHistoryAtlas;
    const read=(id,valid)=>fetchCountryDataJson(`./data/history/${id}.json?v=${APP_VERSION}`,valid,20000,owner.signal);
    const [catalogue,extension]=await Promise.all([
      historicalCatalogueRequest||read("catalog",atlas.validHistoryCatalogue),read("evolution",v=>v?.version===1)]);
    if(owner.signal.aborted)return;
    const details=new Map(await Promise.all(catalogue.entities.map(async({id})=>[id,
      await (historicalEntityRequests.get(id)||read(id,d=>atlas.validHistoryEntity(d,id,catalogue)))])));
    if(owner.signal.aborted)return;
    const model=module.compile(atlas,catalogue,details,extension,countriesData);
    if(document.body.classList.contains("workspace-lite")){
      await retainHistoryWorkspace(owner.signal).catch(()=>{});
      if(owner.signal.aborted)return;
    }
    module.mount(root,model,{atlas,initial,en,escapeHtml,year:formatHistoricalYear,safe:getSafeConflictSourceUrl,
      signal:owner.signal, reopen:openEvolution, exit:closeProductModal,
      map:()=>viewer && activeGeoJsonDataSource && !document.body.classList.contains("workspace-lite") &&
        !document.body.classList.contains("globe-loading") && !viewer.isDestroyed() ? {
          viewer,Cesium,wait:mapCore.waitForDataSourceFrame,
          toggle:layer=>{
            historicalMap=layer;
            activeGeoJsonDataSource.show=!layer;
            document.getElementById("product-modal").hidden=!!layer;
            document.body.classList.toggle("historical-map",!!layer);
            syncModalOpenState();
            renderMapLabels();
            viewer.scene.requestRender();
          }
        }:null,
      country:code=>countriesData[code]?.name||code,csv:compareUi.serializeComparisonCsv,
      save:context=>openResearch({context}),openAtlas:openHistoricalAtlas,
      profile:code=>{closeProductModal();void openCountryByCode(code);}});
  }catch(error){
    if(owner.signal.aborted)return;
    console.warn("History",error);
    root.innerHTML='<p role="status">'+(en?"History unavailable. Check the connection.":"Historia no disponible. Revisá la conexión.")+
      '</p><button type="button" class="panel-action-button">'+(en?"Retry":"Reintentar")+'</button>';
    root.querySelector("button").onclick=()=>openEvolution(initial);
  }
}

async function openRegions(initial){
  const en=currentLanguage==="en";
  openProductModal(en?"Regional studies":"Estudios regionales",'<section id="regions" role="region" aria-label="'+(en?"Regions":"Regiones")+'">…</section>');
  const root=document.getElementById("regions"),owner=new AbortController();
  const css=document.createElement("link");
  css.rel="stylesheet";css.href="./app-regions.css?v="+APP_VERSION;
  document.head.append(css);
  cancelProductWork=()=>{owner.abort();root.remove();css.remove();};
  try{
    const [model,ui,analytics,relations,report,...ready]=await Promise.all([
      import(`./app-regions.js?v=${APP_VERSION}`),import(`./app-regions-ui.js?v=${APP_VERSION}`),
      import(`./app-analytics.js?v=${APP_VERSION}`),import(`./app-relations.js?v=${APP_VERSION}`),
      import(`./app-research-report.js?v=${APP_VERSION}`),
      ...["countrySeries","trade","compare","historyAtlas"].map(ensureDeferredUiModule)
    ]);
    if(owner.signal.aborted)return;
    if(!ready.every(Boolean))throw Error("Modules");
    const series=window.GeoRiskCountrySeries,trade=window.GeoRiskTradeUi;
    const read=(path,validate,signal)=>fetchCountryDataJson("./data/"+path+".json?v="+APP_VERSION,validate,20000,signal).catch(()=>null);
    const [atlas,flows]=await Promise.all([
      read("history/catalog",window.GeoRiskHistoryAtlas.validHistoryCatalogue,owner.signal),
      read("countries/trade/ARG-BRA",trade.isBilateralTrade,owner.signal)
    ]);
    if(owner.signal.aborted)return;
    const index=relations.buildNetwork(countriesData,atlas,compareUi.getBilateralEvidence(["ARG","BRA"]),flows,profileRegion);
    ui.mount(root,{initial,index,model,relations,analytics,report,language:currentLanguage,
      groups:model.groups(countriesData,index),catalog:analytics.registry(series.indicators,trade.tradeIndicators),
      unavailable:[!atlas&&"Atlas",!flows&&"INDEC"].filter(Boolean),
      signal:owner.signal,escapeHtml,csv:compareUi.serializeComparisonCsv,
      atlas:openHistoricalAtlas,
      conflicts:async code=>{
        closeProductModal();
        if(await openCountryByCode(code) && currentPanelState.code===code)
          await activateCountrySection("country-section-military");
      },
      save:context=>openResearch({context}),network:openNetwork,
      load:async(code,group,signal)=>{
        const validate=group==="series"?series.isCountrySeries:trade.isMerchandiseTrade;
        const p=await read("countries/"+group+"/"+code,data=>validate(data,code),signal);
        return !p?null:group==="series"?p.series:analytics.tradeSeries(p,trade.tradeAsSeries);
      }});
  }catch{
    if(owner.signal.aborted)return;
    root.textContent=en?"Study unavailable. Reconnect and retry.":"Estudio no disponible. Recuperá la conexión y reintentá.";
    addResearchAction(root,()=>openRegions(initial),en?"Retry":"Reintentar");
  }
}

async function openAnalytics(initial={codes:["ARG","BRA"]}){
  const en=currentLanguage==="en";
  openProductModal(en?"Multidimensional analysis":"Análisis multidimensional",
    '<section id="analytics" aria-busy="true">'+(en?"Loading…":"Cargando…")+'</section>');
  const root=document.getElementById("analytics"),controller=new AbortController();
  const css=document.createElement("link");
  css.rel="stylesheet";
  css.href="./app-analytics.css?v="+APP_VERSION;
  document.head.append(css);
  cancelProductWork=()=>{controller.abort();root.remove();css.remove();};
  try{
    const [model,ui,...ready]=await Promise.all([
      import(`./app-analytics.js?v=${APP_VERSION}`),import(`./app-analytics-ui.js?v=${APP_VERSION}`),
      ...["countrySeries","trade","riskRadar","compare"].map(ensureDeferredUiModule)
    ]);
    if(controller.signal.aborted)return;
    if(!ready.every(Boolean))throw Error("Unavailable module");
    const series=window.GeoRiskCountrySeries,trade=window.GeoRiskTradeUi;
    const names=Object.fromEntries(Object.entries(countriesData).map(([code,p])=>[code,p.name]));
    const regions=en && new Intl.DisplayNames(["en"],{type:"region"});
    if(en)for(const code of Object.keys(names)){
      const id=profileRegion(code);
      if(/^[A-Z]{2}$/.test(id))names[code]=regions.of(id)||names[code];
    }
    const read=(code,group,signal)=>{
      const file=group==="profile"?code:group+"/"+code;
      const valid=group==="series"?series.isCountrySeries:group==="trade"?trade.isMerchandiseTrade:
        p=>p?.metadata?.provenance?.code===code && p.military && p.economy && p.politics && !p.metadata.isIndex;
      return fetchCountryDataJson("./data/countries/"+file+".json?v="+APP_VERSION,p=>valid(p,code),20000,signal).catch(()=>null);
    };
    ui.mount(root,{initial,model,series,trade,names,read,radar:riskRadarUi,language:currentLanguage,
      escapeHtml,signal:controller.signal,score:getCountryRiskRadarComponents,network:openNetwork,
      csv:compareUi.serializeComparisonCsv,save:context=>openResearch({context})});
  }catch{
    if(controller.signal.aborted)return;
    root.textContent=en?"Analysis unavailable":"Análisis no disponible";
    addResearchAction(root,()=>openAnalytics(initial),en?"Retry":"Reintentar");
  }finally{root.removeAttribute("aria-busy");}
}

let networkReturn;
async function openNetwork(initial = { codes: ["ARG","BRA"] }) {
  const en = currentLanguage === "en";
  openProductModal(en ? "Relationship network" : "Red de vínculos",
    `<section id="relation-network"><p role="status">${en?"Loading sources…":"Cargando fuentes…"}</p></section>`);
  const root = document.getElementById("relation-network");
  const controller = new AbortController();
  const { signal } = controller;
  const css = document.createElement("link");
  css.rel = "stylesheet";
  css.href = `./app-relations.css?v=${APP_VERSION}`;
  document.head.append(css);
  cancelProductWork = () => { controller.abort(); root.remove(); css.remove(); };
  try {
    const [model, ui, compare, history, trade] = await Promise.all([
      import(`./app-relations.js?v=${APP_VERSION}`), import(`./app-relations-ui.js?v=${APP_VERSION}`),
      ...["compare","historyAtlas","trade"].map(ensureDeferredUiModule)
    ]);
    if (signal.aborted) return;
    if (!compare) throw Error("comparison");
    const read = (file,validate) => fetchCountryDataJson(`./data/${file}.json?v=${APP_VERSION}`,validate,20000,signal).catch(()=>null);
    const [catalogue,flows] = await Promise.all([
      history ? read("history/catalog",window.GeoRiskHistoryAtlas.validHistoryCatalogue) : null,
      trade ? read("countries/trade/ARG-BRA",window.GeoRiskTradeUi.isBilateralTrade) : null
    ]);
    if (signal.aborted) return;
    const index = model.buildNetwork(countriesData,catalogue,compareUi.getBilateralEvidence(["ARG","BRA"]),flows,profileRegion);
    ui.mountNetwork(root,{
      model,index,language:currentLanguage,escapeHtml,signal,initial,
      missing:[!catalogue && "Atlas",!flows && "INDEC"].filter(Boolean),
      csv:compareUi.serializeComparisonCsv,
      retry:openNetwork, pair:openBilateralComparison,
      save:context=>openResearch({ context }),
      profile:(code,context)=>{
        networkReturn={code,context};
        closeProductModal();
        void openCountryByCode(code);
      }
    });
  } catch {
    if (signal.aborted) return;
    root.textContent = en ? "Network unavailable. Check the selected entity and your connection." : "Red no disponible. Revisá la entidad y la conexión.";
    addResearchAction(root,()=>openNetwork(initial),en?"Retry":"Reintentar");
    root.querySelector("button").focus();
  }
}

async function openBilateralComparison(initial) {
  const en = currentLanguage === "en";
  openProductModal(en ? "Bilateral comparison" : "Comparación bilateral",
    `<div id="bilateral-comparison"><p role="status">${en ? "Loading comparison…" : "Cargando comparación…"}</p></div>`);
  const root = document.getElementById("bilateral-comparison");
  const isCurrent = () => root?.isConnected && !document.getElementById("product-modal").hidden;
  const controller = new AbortController();
  cancelProductWork = () => controller.abort();
  const ready = await Promise.all(["compare", "countryPanel"].map(ensureDeferredUiModule));
  if (!isCurrent()) return;
  if (!ready.every(Boolean) || !compareUi.mountBilateral || !countryPanelUi.compareRecordedOrganizations) {
    root.innerHTML = `<p role="status">${en ? "Comparison unavailable." : "Comparación no disponible."}</p>
      <button type="button" class="panel-action-button">${en ? "Retry" : "Reintentar"}</button>`;
    root.querySelector("button").addEventListener("click", () => openBilateralComparison(initial), { once: true });
    return;
  }
  compareUi.mountBilateral(root, {
    countries: countriesData, initial, language: currentLanguage, loadCountry: loadCountryDetail,
    compareOrganizations: (a, b) => countryPanelUi.compareRecordedOrganizations(a, b, normalizeText),
    escapeHtml, safeUrl: getSafeConflictSourceUrl, formatNumber, isCurrent,
    save: codes => openResearch({ context: { kind: "bilateral", codes } }),
    network: codes => openNetwork({codes}),
    signal: controller.signal,
    loadTrade: async (target, signal) => {
      if (!await ensureDeferredUiModule("trade") || signal.aborted) return false;
      const trade = window.GeoRiskTradeUi;
      const payload = await fetchCountryDataJson(`./data/countries/trade/ARG-BRA.json?v=${APP_VERSION}`,
        trade.isBilateralTrade, 20000, signal);
      if (signal.aborted) return false;
      trade.mountBilateralTrade(target, payload, currentLanguage, escapeHtml);
      return true;
    },
    openProfile: async (code, relations) => {
      closeProductModal();
      if (await openCountryByCode(code) && relations && currentPanelState.code === code) {
        await activateCountrySection("country-section-relations");
      }
    },
    openAtlas: code => openHistoricalAtlas(code),
    openStats: codes => {
      closeProductModal();
      compareSelection = [...codes];
      compareDataCache.clear();
      renderComparePanel();
      openCompareModal();
    }
  });
  if (!root.contains(document.activeElement)) root.querySelector("select")?.focus();
}

function researchCountry(code, profile = countriesData[code]) {
  if (!profile?.name) return null;
  return { kind: profile.metadata?.isTerritory || profile.general?.stateStructure?.type === "territorio" ||
    ["ATF", "BMU", "FLK", "GUF", "PRI", "ATA"].includes(code) ? "territory" : "country", id: code, label: profile.name };
}

async function openResearch(pending = null, { loadIndex = false, projectId } = {}) {
  const en = currentLanguage === "en";
  openProductModal(en ? "Research workspace" : "Centro de investigación",
    '<div id="research-workspace" class="research-workspace"><p role="status"></p></div>');
  const root = document.getElementById("research-workspace");
  const current = () => root?.isConnected && !document.getElementById("product-modal").hidden;
  root.firstElementChild.textContent = en ? "Loading workspace…" : "Cargando el espacio de trabajo…";
  const [loaded] = await Promise.all([ensureDeferredUiModule("research"),
    loadIndex && !deferredDataStatus.countryIndex ? loadData().catch(() => {}) : null]);
  if (!loaded || !window.GeoRiskResearch) {
    if (current()) {
      root.firstElementChild.textContent = en ? "The workspace could not load." : "El espacio de trabajo no se pudo cargar.";
      addResearchAction(root, () => openResearch(pending, { loadIndex, projectId }), en ? "Retry" : "Reintentar");
    }
    return;
  }
  if (!current()) return;
  root.replaceChildren();
  const countryEntries = Object.entries(countriesData).flatMap(([code, profile]) => {
    const ref = researchCountry(code, profile);
    return ref ? [[code, ref]] : [];
  }).sort((a, b) => a[1].label.localeCompare(b[1].label, currentLanguage));
  window.GeoRiskResearch.mountResearch(root, {
    language: currentLanguage,
    initialProject: projectId,
    countries: Object.fromEntries(countryEntries),
    read: () => readLocalPreference(STORAGE_KEYS.research, false),
    write: value => writeLocalPreference(STORAGE_KEYS.research, value, false),
    legacyNote: code => readLocalPreference(countryPanelUi.getNotesStorageKey?.(code) || `geo-risk-country-notes:${code}`) || "",
    download: async (data, title) => {
      if (await ensureDeferredUiModule("exportShare") && current()) {
        exportShareUi.exportJson(data, title, { language: currentLanguage });
        return true;
      }
      return false;
    },
    openReference: (reference, codes) => restoreResearchReference(reference, codes, current),
    openContext: context => restoreResearchContext(context, current),
    openReport: (project, report) => openResearchReport(project, report)
  }, pending);
}

async function openResearchReport(project, saved) {
  const en = currentLanguage === "en";
  openProductModal(en ? "Research report" : "Informe de investigación", '<div id="research-report" class="research-workspace"><p role="status"></p></div>');
  const root = document.getElementById("research-report");
  root.firstElementChild.textContent = en ? "Loading report editor…" : "Cargando el editor de informes…";
  const current = () => root.isConnected && !document.getElementById("product-modal").hidden;
  const loaded = await ensureDeferredUiModule("researchReport");
  if (!current()) return;
  if (!loaded || !window.GeoRiskResearchReport) {
    root.firstElementChild.textContent = en ? "Report editor unavailable." : "El editor de informes no está disponible.";
    addResearchAction(root, () => openResearchReport(project, saved), en ? "Retry" : "Reintentar");
    return;
  }
  const report = window.GeoRiskResearchReport;
  root.replaceChildren();
  cancelProductWork = report.mountReport(root, {
    project, saved, language: currentLanguage, countries: countriesData, appVersion: APP_VERSION,
    back: () => openResearch(null, { projectId: project.id }),
    save: (config, id) => {
      const store = report.createResearchStore(() => readLocalPreference(STORAGE_KEYS.research, false),
        value => writeLocalPreference(STORAGE_KEYS.research, value, false));
      const { projects } = store.open();
      const target = projects.find(item => item.id === project.id);
      if (!target) throw new Error("Project missing");
      const existing = target.reports.find(item => item.id === id);
      if (id && !existing) throw new Error("Report missing");
      if (existing) existing.config = config;
      else { id = crypto.randomUUID(); target.reports.push({ id, config }); }
      target.updated = new Date().toISOString();
      store.save(projects);
      return id;
    },
    download: async (type, content, title) => {
      if (!await ensureDeferredUiModule("exportShare") || !current()) return;
      if (type === "csv") exportShareUi.exportCsv(content, title, { language: currentLanguage });
      else exportShareUi.exportJson(content, title, { language: currentLanguage });
    },
    load: (config, contexts, signal) => report.loadReportData(config, contexts, signal, {
      project, countries: countriesData, language: currentLanguage, ensure: ensureDeferredUiModule,
      getArea: getCountryApproxAreaKm2ByCode, getRadar: getCountryRiskRadarComponents, getBenchmark: getComparisonBenchmark,
      fetch: (file, validate, signal) => fetchCountryDataJson(`./data/${file}?v=${APP_VERSION}`, validate, 20000, signal)
    })
  });
}

function addResearchAction(root, run, label = currentLanguage === "en" ? "Save to research" : "Guardar en investigación") {
  const control = document.createElement("button");
  control.type = "button";
  control.className = "panel-action-button";
  control.dataset.saveResearch = "";
  control.textContent = label;
  control.addEventListener("click", run);
  root.append(control);
}

async function restoreResearchContext(context, current) {
  if(context.kind==="evolution"||context.kind==="cartography"){await openEvolution(context);return true;}
  if(context.kind==="regional"){
    if(context.groups.some(g=>g.members.some(code=>!Object.hasOwn(countriesData,code))))return false;
    await openRegions(context);
    return true;
  }
  if(context.kind==="analytics"){
    if(!context.codes.every(code=>Object.hasOwn(countriesData,code)))return false;
    await openAnalytics(context);
    return true;
  }
  if (context.kind === "network") {
    await openNetwork(context);
    return true;
  }
  if (context.kind === "atlas") {
    await openHistoricalAtlas({ filters: context });
    return true;
  }
  if (!context.codes.every(code => Object.hasOwn(countriesData, code))) return false;
  if (context.kind === "radar") {
    const country = await loadCountryDetail(context.codes[0]);
    if (!country || !current()) return false;
    await renderRiskRadarPanel({ country, weights: context.weights, current });
  } else if (context.kind === "bilateral") {
    await openBilateralComparison(context.codes);
  } else if (context.kind === "historical" || context.kind === "trade") {
    await openSeriesComparison(context.codes, context.kind === "trade", context);
  } else {
    if (!await ensureDeferredUiModule("compare") || !current()) return false;
    closeProductModal();
    compareSelection = [...context.codes];
    compareBenchmarkMode = context.benchmark;
    compareDataCache.clear();
    renderComparePanel();
    openCompareModal();
  }
  return true;
}

const publicLayers = () => Array.from(document.getElementById("theme-select").options, option => option.value);
const loadPublicContextCodec = () => import(`./app-research-store.js?v=${APP_VERSION}`);

async function showPublicContext(selection, container) {
  const en = currentLanguage === "en";
  const notice = document.getElementById("workspace-hint");
  try {
    const codec = await loadPublicContextCodec();
    if (container && !container.isConnected) return;
    const fragment = codec.publicContextFragment(selection, currentTheme, publicLayers());
    if (!fragment) throw new Error("unsupported context");
    const url = new URL(location.pathname, location.origin);
    if (document.body.classList.contains("workspace-lite")) url.searchParams.set("view", "data");
    url.hash = fragment;
    const preview = `<div class="public-context"><p id="public-context-summary"></p><label>${en ? "Public link" : "Enlace público"}<input id="public-context-url" readonly></label>
      <button class="panel-action-button" id="public-context-copy" type="button">${en ? "Copy link" : "Copiar enlace"}</button><p id="public-context-status" role="status"></p></div>`;
    document.querySelector(".public-context")?.remove();
    if (container) container.insertAdjacentHTML("beforeend", preview);
    else openProductModal(en ? "Share public context" : "Compartir contexto público", preview);
    const summary = document.getElementById("public-context-summary");
    const value = document.getElementById("public-context-url");
    const layer = document.querySelector("#theme-select").selectedOptions[0].textContent;
    const labels = selection?.codes?.map(code => countriesData[code]?.name || code) || (selection?.code ? [countriesData[selection.code]?.name || selection.code] : []);
    const atlasPeriod = period => [period.start, period.end].filter(Number.isInteger).join("–");
    const atlas = selection?.kind === "atlas" ? [en ? "Atlas filters" : "Filtros del Atlas",
      ...[selection.first, selection.second].filter(Boolean).map(atlasPeriod), selection.country, selection.category, selection.route] : [];
    summary.textContent = [layer, ...labels, selection?.indicator, [selection?.first, selection?.last].filter(Number.isInteger).join("–"),
      ...atlas,
      url.search ? (en ? "Without map" : "Sin mapa") : ""].filter(Boolean).join(" · ");
    value.value = url.href;
    value.focus();
    document.getElementById("public-context-copy").addEventListener("click", async () => {
      const status = document.getElementById("public-context-status");
      try { await navigator.clipboard.writeText(value.value); status.textContent = en ? "Link copied." : "Enlace copiado."; }
      catch { value.focus(); value.select(); status.textContent = en ? "Copy the selected link." : "Copiá el enlace seleccionado."; }
    });
  } catch {
    notice.textContent = en ? "This context cannot be shared." : "Este contexto no se puede compartir.";
    notice.hidden = false;
  }
}

async function restorePublicContext() {
  const fragment = location.hash;
  if (!fragment.startsWith("#context=")) return;
  try {
    const codec = await loadPublicContextCodec();
    const context = codec.decodePublicContext(fragment, publicLayers());
    if (!context) throw new Error("invalid link");
    const selection = context.selection;
    const codes = selection?.codes || (selection?.code ? [selection.code] : selection?.country ? [selection.country] : []);
    if (codes.some(code => !Object.hasOwn(countriesData, code))) throw new Error("retired reference");
    setTheme(context.layer);
    document.getElementById("theme-select").value = context.layer;
    if (selection?.kind === "country") await openCountryByCode(selection.code);
    else if (selection) await restoreResearchContext(selection, () => location.hash === fragment);
  } catch {
    const hint = document.getElementById("workspace-hint");
    hint.textContent = currentLanguage === "en" ? "This public link is invalid or no longer available." : "Este enlace público es inválido o ya no está disponible.";
    hint.hidden = false;
  }
}

async function restoreResearchReference(reference, codes, current) {
  if (["entity", "event", "conflict"].includes(reference.kind)) {
    await openHistoricalAtlas({ reference });
    return true;
  }
  if (reference.kind === "indicator") {
    if (codes.length < 2) return false;
    const kind = /^(?:T[XM]\.VAL|MERCH\.)/.test(reference.id) ? "trade" : "historical";
    return restoreResearchContext({ kind, codes, indicator: reference.id, first: null, last: null,
      base: null, mode: "level", view: "both" }, current);
  }
  const [code] = reference.id.split("|", 1);
  if (!Object.hasOwn(countriesData, code)) return false;
  if (reference.kind === "organization") {
    const country = await loadCountryDetail(code);
    if (!current() || !country?.politics?.organizations?.some(entry => organizationResearchId(code, entry) === reference.id)) return false;
  }
  closeProductModal();
  const opened = await openCountryByCode(code);
  if (opened && reference.kind === "organization" && currentPanelState.code === code) {
    await activateCountrySection("country-section-relations");
    const group = document.querySelector('[data-relation-group="organizations"]');
    if (group) group.open = true;
    [...group?.querySelectorAll("[data-research-organization]") || []]
      .find(button => button.dataset.researchOrganization === reference.id)?.focus();
  }
  return opened;
}

function organizationResearchId(code, organization) {
  return `${code}|${organization?.id || organization?.name || organization}`;
}

function formatApproxBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return currentLanguage === "en" ? "0 KB" : "0 KB";
  }
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

async function estimateOfflineCacheSize() {
  if (!("caches" in window)) {
    return null;
  }

  const keys = (await caches.keys()).filter(key => key.startsWith("geo-risk-"));
  let bytes = 0;
  let entries = 0;

  for (const key of keys) {
    const cache = await caches.open(key);
    const requests = await cache.keys();
    entries += requests.length;
    for (const request of requests) {
      const response = await cache.match(request);
      if (!response) {
        continue;
      }
      const blob = await response.clone().blob().catch(() => null);
      bytes += blob?.size || 0;
    }
  }

  return { bytes, entries, caches: keys.length };
}

async function updateOfflineCacheSizeLabel() {
  const label = document.getElementById("offline-cache-size");
  if (!label) {
    return null;
  }

  try {
    const estimate = await estimateOfflineCacheSize();
    if (!estimate) {
      label.textContent = currentLanguage === "en"
        ? "Offline cache size: unavailable."
        : "Tamano cache offline: no disponible.";
      return null;
    }
    label.textContent = currentLanguage === "en"
      ? `Offline cache: approx. ${formatApproxBytes(estimate.bytes)} in ${estimate.entries} files.`
      : `Cache offline: aprox. ${formatApproxBytes(estimate.bytes)} en ${estimate.entries} archivos.`;
    return estimate;
  } catch (error) {
    label.textContent = currentLanguage === "en"
      ? "Offline cache size could not be estimated."
      : "No se pudo estimar el tamano del cache offline.";
    return null;
  }
}

async function clearLocalGeoRiskCache() {
  const status = document.getElementById("offline-status");
  try {
    offlineRegistrationEpoch += 1;
    stopOfflineRegistrationWatch?.();
    if ("serviceWorker" in navigator) {
      const registration = await getLocalServiceWorkerRegistration();
      await registration?.unregister();
    }
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(key => key.startsWith("geo-risk-")).map(key => caches.delete(key)));
    }
    resourceCache.clear();
    geoJsonCache.clear();
    if (status) {
      status.textContent = currentLanguage === "en"
        ? "Local cache cleared. Reload to rebuild it."
        : "Cache offline limpiado. Recarga para reconstruirlo.";
    }
    await updateOfflineCacheSizeLabel();
    updateAppStatusPanel();
    openProductModal(
      currentLanguage === "en" ? "Offline cache cleared" : "Cache offline limpiado",
      `<div class="help-section"><p>${currentLanguage === "en"
        ? "GeoRisk removed local app caches and cleared runtime resources. Reload the page if you still see old assets."
        : "GeoRisk elimino los caches offline de la app y limpio recursos de la sesion. Recarga la pagina si todavia ves archivos viejos."}</p></div>`
    );
  } catch (error) {
    if (status) {
      status.textContent = currentLanguage === "en"
        ? "Local cache could not be cleared."
        : "No se pudo limpiar el cache offline.";
    }
    console.warn("No se pudo limpiar el cache offline:", error);
  }
}

function getIntroCoverageStats() {
  const countries = Object.values(countriesData || {});
  const signature = [
    countries.length,
    deferredDataStatus.countryIndex ? "index" : "no-index",
    currentTheme
  ].join("|");
  if (introCoverageCache.signature === signature && introCoverageCache.stats) {
    return introCoverageCache.stats;
  }

  const conflictNames = new Set();
  countries.forEach(country => {
    (country.conflicts || []).forEach(conflict => {
      const name = typeof conflict === "string" ? conflict : conflict?.name;
      if (name) conflictNames.add(normalizeText(name));
    });
    (country.military?.conflicts || []).forEach(conflict => {
      const name = typeof conflict === "string" ? conflict : conflict?.name;
      if (name) conflictNames.add(normalizeText(name));
    });
  });

  const specialCodes = ["ATA", "GRL", "GUF", "TWN", "PSE", "-99", "CS-KM", "SOM", "CYN"];
  const stats = {
    countries: countries.length,
    conflicts: conflictNames.size,
    layers: document.querySelectorAll("#theme-select option").length || 0,
    specialEntities: specialCodes.filter(code => countriesData?.[code]).length
  };
  introCoverageCache = { signature, stats };
  return stats;
}

function updateIntroRuntimeStatus() {
  const bootState = document.getElementById("intro-boot-state");
  const dataState = document.getElementById("intro-data-state");
  const offlineState = document.getElementById("intro-offline-state");
  const renderState = document.getElementById("intro-render-state");
  const countryCount = document.getElementById("intro-country-count");
  const conflictCount = document.getElementById("intro-conflict-count");
  const layerCount = document.getElementById("intro-layer-count");
  const specialCount = document.getElementById("intro-special-count");
  const summary = getBootProfileSummary();
  if (bootState) {
    bootState.textContent = summary.total
      ? `${Math.round(summary.total)} ms`
      : (currentLanguage === "en" ? "Measuring..." : "Midiendo...");
  }
  if (dataState) {
    const states = [
      deferredDataStatus.countryIndex ? (currentLanguage === "en" ? "light index" : "indice liviano") : null,
      deferredDataStatus.runtimeCuration ? (currentLanguage === "en" ? "curation" : "curaduria") : null,
      currentLanguage === "en" ? "details on demand" : "detalle bajo demanda"
    ].filter(Boolean);
    dataState.textContent = states.join(" / ") || (currentLanguage === "en" ? "Preparing" : "Preparando");
  }
  if (offlineState) {
    offlineState.textContent = document.getElementById("offline-status")?.textContent || (currentLanguage === "en" ? "Preparing cache" : "Preparando cache");
  }
  if (renderState) {
    renderState.textContent = getRenderProfileLabel();
  }
  const coverage = getIntroCoverageStats();
  if (countryCount) {
    countryCount.textContent = formatNumber(coverage.countries);
  }
  if (conflictCount) {
    conflictCount.textContent = formatNumber(coverage.conflicts);
  }
  if (layerCount) {
    layerCount.textContent = formatNumber(coverage.layers);
  }
  if (specialCount) {
    specialCount.textContent = formatNumber(coverage.specialEntities);
  }
}

function setAutoRotateState(enabled, persist = true) {
  autoRotateEnabled = Boolean(enabled);
  autoRotation.reset();
  if (persist) writeLocalPreference(STORAGE_KEYS.autoRotate, String(autoRotateEnabled));
  const button = document.getElementById("auto-rotate-button");
  if (button) {
    button.classList.toggle("is-active", autoRotateEnabled);
    button.setAttribute("aria-pressed", autoRotateEnabled ? "true" : "false");
    button.textContent = autoRotateEnabled
      ? (currentLanguage === "en" ? "Stop rotation" : "Detener rotacion")
      : (currentLanguage === "en" ? "Auto rotation" : "Rotacion automatica");
  }
  viewer?.scene?.requestRender?.();
}

function handleMapMotionPreferenceChange() {
  if (!mapMotionPreference.matches) return;
  setAutoRotateState(false, false);
  viewer?.camera.completeFlight();
  viewer?.scene.completeMorph();
}

function handleAutoRotateTick() {
  if (!viewer || historicalMap) return;
  const angle = autoRotation.step({
    now: Date.now(), enabled: autoRotateEnabled, mode: currentMapMode,
    camera: viewer.camera,
    navigating: isCameraNavigating, interactionAt: lastInteractionAt,
    visible: document.visibilityState !== "hidden",
    blocked: viewer.useDefaultRenderLoop === false || Boolean(cancelPendingMapTransition) || Boolean(loadMapPromise) ||
      document.body.classList.contains("globe-loading") || document.body.classList.contains("modal-open")
  });
  if (!angle) return;
  viewer.camera.rotate(Cesium.Cartesian3.UNIT_Z, angle);
  viewer.scene.requestRender();
}

function getInitialGlobeDistance() {
  const earthRadius = Cesium.Ellipsoid.WGS84.maximumRadius;
  return isMobileLayout() ? earthRadius * 5.05 : earthRadius * 3.55;
}

function getMaxGlobeDistance() {
  return getInitialGlobeDistance() * 1.02;
}

function getDefaultMapMode() {
  return isMobileLayout() ? "2d" : "3d";
}

function shouldUseHoverHighlights() {
  if (typeof mapInteractionCore.shouldEnableHover === "function") {
    return mapInteractionCore.shouldEnableHover({
      isMobile: isMobileLayout(),
      mode: currentMapMode,
      preset: getPerformancePreset(),
      isNavigating: isCameraNavigating,
      qualityPreset,
      suppressedUntil: hoverSuppressedUntil
    });
  }
  return getPerformancePreset().hoverEnabled &&
    Date.now() >= hoverSuppressedUntil &&
    !isCameraNavigating &&
    currentMapMode !== "2d" &&
    qualityPreset !== "performance";
}

function getPerformancePreset() {
  const base = runtimeGetDeviceProfile({
    isMobile: isMobileLayout(),
    currentMapMode,
    deviceMemory: navigator.deviceMemory || 4,
    hardwareConcurrency: navigator.hardwareConcurrency || 4
  });
  const override = QUALITY_PRESET_OVERRIDES[qualityPreset];
  if (!override) {
    return base;
  }

  const profileBucket = isMobileLayout() ? "mobile" : "desktop";
  const modeBucket = currentMapMode === "2d" ? "2d" : "3d";
  return {
    ...base,
    targetFrameRate: override.targetFrameRate ?? base.targetFrameRate,
    resolutionScale: override.resolutionScale?.[modeBucket]?.[profileBucket] ?? base.resolutionScale,
    maximumScreenSpaceError: override.maximumScreenSpaceError?.[modeBucket]?.[profileBucket] ?? base.maximumScreenSpaceError,
    tileCacheSize: override.tileCacheSize?.[modeBucket]?.[profileBucket] ?? base.tileCacheSize,
    loadingDescendantLimit: override.loadingDescendantLimit?.[modeBucket]?.[profileBucket] ?? base.loadingDescendantLimit,
    enableFxaa: override.enableFxaa ?? base.enableFxaa,
    msaaSamples: override.msaaSamples ?? base.msaaSamples,
    preloadAncestors: override.preloadAncestors ?? base.preloadAncestors,
    preloadSiblings: override.preloadSiblings ?? base.preloadSiblings
  };
}

function getDeviceTier() {
  return getPerformancePreset().tier || "medium";
}

function getQualityPresetLabel() {
  const labels = {
    auto: currentLanguage === "en" ? "Automatic" : "Automatico",
    high: currentLanguage === "en" ? "High quality" : "Alta calidad",
    balanced: currentLanguage === "en" ? "Balanced" : "Balanceado",
    performance: currentLanguage === "en" ? "Performance" : "Rendimiento"
  };
  return labels[qualityPreset] || labels.auto;
}

function getDynamicBorderScale() {
  if (!viewer) {
    return 1;
  }
  if (currentMapMode === "2d") {
    return isMobileLayout() ? 0.95 : 1.05;
  }
  const zoomBucket = get3DZoomBucket();
  if (zoomBucket === "near") {
    return isMobileLayout() ? 1.45 : 1.7;
  }
  if (zoomBucket === "mid") {
    return isMobileLayout() ? 1.15 : 1.32;
  }
  return isMobileLayout() ? 0.92 : 1.02;
}

function get3DZoomBucket() {
  if (!viewer || currentMapMode !== "3d") {
    return "mid";
  }
  const height = viewer.camera.positionCartographic?.height || getInitialGlobeDistance();
  const initialDistance = getInitialGlobeDistance();
  if (height <= initialDistance * 0.58) {
    return "near";
  }
  if (height <= initialDistance * 0.9) {
    return "mid";
  }
  return "far";
}

function getCurrentOverlayBucket() {
  return currentMapMode === "3d" ? `3d-${get3DZoomBucket()}` : "2d";
}

let activeGeoJsonDataSource = null;
let activeGeoJsonMode = "";
let activeGeoJsonPath = "";
let activeClickHandler = null;
let mapSearchAliasesRegistered = false;
let activeImagerySignature = "";
let activeBaseImageryLayer = null;
const resourceCache = new Map();
const MAX_RESOURCE_CACHE_ENTRIES = 36;

function shouldKeepResourceCacheEntry(key) {
  return [
    "countries_index.json",
    "geo_aliases.json",
    "world_countries_simplified.geo.json",
    "world_countries.geo.json"
  ].some(fragment => key.includes(fragment));
}

function pruneResourceCache() {
  if (resourceCache.size <= MAX_RESOURCE_CACHE_ENTRIES) {
    return;
  }
  for (const key of resourceCache.keys()) {
    if (resourceCache.size <= MAX_RESOURCE_CACHE_ENTRIES) {
      break;
    }
    if (!shouldKeepResourceCacheEntry(key)) {
      resourceCache.delete(key);
    }
  }
}

function createSatelliteImageryProvider(maximumLevel = null) {
  return new Cesium.UrlTemplateImageryProvider({
    url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    credit: "Esri, Maxar, Earthstar Geographics, and the GIS User Community",
    ...(maximumLevel ? { maximumLevel } : {})
  });
}

function createOsmImageryProvider() {
  return new Cesium.UrlTemplateImageryProvider({
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    credit: "© OpenStreetMap contributors"
  });
}

function fetchResourceCached(url, responseType = "json") {
  const cacheKey = `${responseType}:${url}`;
  if (resourceCache.has(cacheKey)) {
    return resourceCache.get(cacheKey);
  }

  const promise = fetch(url, { cache: "default" })
    .then(async response => {
      if (!response.ok) {
        throw new Error(`No se pudo cargar ${url}: ${response.status}`);
      }
      return responseType === "text" ? response.text() : response.json();
    })
    .catch(error => {
      resourceCache.delete(cacheKey);
      throw error;
    });

  resourceCache.set(cacheKey, promise);
  pruneResourceCache();
  return promise;
}

function applyImageryForMode(boot = false) {
  if (!viewer) {
    return;
  }

  const signature = `${currentMapMode}:${boot ? "boot" : "full"}`;
  if (activeImagerySignature === signature && viewer.imageryLayers.contains(activeBaseImageryLayer)) {
    return;
  }

  let nextLayer;
  let nextSignature = signature;
  try {
    const provider = currentMapMode === "2d"
      ? createSatelliteImageryProvider(boot ? 4 : 9)
      : createSatelliteImageryProvider(boot ? 3 : null);
    nextLayer = viewer.imageryLayers.addImageryProvider(provider, 0);
  } catch (error) {
    console.error("No se pudo aplicar la capa base del mapa:", error);
    try {
      nextLayer = viewer.imageryLayers.addImageryProvider(createOsmImageryProvider(), 0);
      nextSignature = `${currentMapMode}:osm`;
    } catch (fallbackError) {
      console.error("No se pudo cargar la capa base alternativa:", fallbackError);
      return;
    }
  }
  const previousLayer = activeBaseImageryLayer;
  activeBaseImageryLayer = nextLayer;
  if(historicalMap) nextLayer.show=false;
  activeImagerySignature = nextSignature;
  if (previousLayer) viewer.imageryLayers.remove(previousLayer, true);
}

async function getCachedGeoJson(path) {
  if (geoJsonCache.has(path)) {
    return geoJsonCache.get(path);
  }

  const geoJsonPromise = fetchResourceCached(`${path}${path.includes("?") ? "&" : "?"}v=${APP_VERSION}`, "json")
    .catch(error => {
      if (geoJsonCache.get(path) === geoJsonPromise) geoJsonCache.delete(path);
      throw error;
    });

  geoJsonCache.set(path, geoJsonPromise);
  return geoJsonPromise;
}

function roundCoordinateValue(value, precision = 3) {
  const factor = 10 ** precision;
  return Math.round(value * factor) / factor;
}

function decimateCoordinateRing(points, precision, step) {
  if (!Array.isArray(points) || !points.length) {
    return points;
  }
  if (typeof points[0] === "number") {
    return [
      roundCoordinateValue(points[0], precision),
      roundCoordinateValue(points[1], precision)
    ];
  }
  if (!Array.isArray(points[0]) || typeof points[0][0] !== "number") {
    return points.map(item => simplifyCoordinatesForMode(item, precision, step)).filter(Boolean);
  }

  const normalizedPoints = points.map(point => decimateCoordinateRing(point, precision, 1));
  if (step <= 1 || normalizedPoints.length <= 8) {
    return normalizedPoints;
  }

  const reduced = normalizedPoints.filter((_, index) =>
    index === 0 ||
    index === normalizedPoints.length - 1 ||
    index % step === 0
  );

  if (reduced.length < 4) {
    return normalizedPoints;
  }

  return reduced;
}

function simplifyCoordinatesForMode(coordinates, precision = 3, step = 1) {
  if (!Array.isArray(coordinates)) {
    return coordinates;
  }
  return decimateCoordinateRing(coordinates, precision, step);
}

function getPreparedGeoJsonFeatureCode(feature) {
  const candidates = [
    feature?.properties?.ISO_A3,
    feature?.properties?.iso_a3,
    feature?.properties?.ADM0_A3,
    feature?.properties?.ADM0_A3_US,
    feature?.properties?.WB_A3,
    feature?.properties?.BRK_A3,
    feature?.properties?.SOV_A3,
    feature?.properties?.GU_A3,
    feature?.id
  ];
  return candidates
    .map(value => String(value || "").trim().toUpperCase())
    .find(value => /^[A-Z]{3}$/.test(value)) || "";
}

function buildPreparedGeoJsonFor2D(rawGeoJson) {
  const profile = getPerformancePreset();
  const precision = profile.geoJsonPrecision || 3;
  const step = profile.geoJsonCoordinateStep || 1;
  return {
    type: rawGeoJson.type,
    features: (rawGeoJson.features || []).map(feature => {
      const code = getPreparedGeoJsonFeatureCode(feature);
      return {
        type: feature.type,
        id: feature.id || code || undefined,
        properties: {
          ISO_A3: code,
          ADM0_A3: code,
          name: feature.properties?.name || feature.properties?.NAME || ""
        },
        geometry: feature.geometry
          ? {
              type: feature.geometry.type,
              coordinates: simplifyCoordinatesForMode(feature.geometry.coordinates, precision, step)
            }
          : null
      };
    })
  };
}

function buildPreparedGeoJsonFor3D(rawGeoJson) {
  const precision = isMobileLayout() ? 5 : 6;
  return {
    type: rawGeoJson.type,
    features: (rawGeoJson.features || []).map(feature => {
      const code = getPreparedGeoJsonFeatureCode(feature);
      return {
        type: feature.type,
        id: feature.id || code || undefined,
        properties: {
          ISO_A3: code,
          ADM0_A3: code,
          ADM0_A3_US: feature.properties?.ADM0_A3_US || "",
          WB_A3: feature.properties?.WB_A3 || "",
          BRK_A3: feature.properties?.BRK_A3 || "",
          SOV_A3: feature.properties?.SOV_A3 || "",
          GU_A3: feature.properties?.GU_A3 || "",
          name: feature.properties?.name || feature.properties?.NAME || feature.properties?.ADMIN || ""
        },
        geometry: feature.geometry
          ? {
              type: feature.geometry.type,
              coordinates: simplifyCoordinatesForMode(feature.geometry.coordinates, precision, 1)
            }
          : null
      };
    })
  };
}

async function getPreparedGeoJson(path, mode = currentMapMode) {
  const cacheKey = `${path}::${mode}`;
  if (preparedGeoJsonCache.has(cacheKey)) {
    return preparedGeoJsonCache.get(cacheKey);
  }
  const raw = await getCachedGeoJson(path);
  const prepared = mode === "2d" ? buildPreparedGeoJsonFor2D(raw) : buildPreparedGeoJsonFor3D(raw);
  preparedGeoJsonCache.set(cacheKey, prepared);
  return prepared;
}

function trimDataCaches() {
  const preset = getPerformancePreset();
  const tier = preset.tier;
  if (tier === "high") {
    while (preparedGeoJsonCache.size > (preset.maxPreparedGeoJsonEntries || 4)) {
      const firstKey = preparedGeoJsonCache.keys().next().value;
      if (!firstKey) break;
      preparedGeoJsonCache.delete(firstKey);
    }
    return;
  }

  const activePath = getGeoJsonPathForCurrentMode();
  for (const key of [...preparedGeoJsonCache.keys()]) {
    if (!key.startsWith(`${activePath}::`)) {
      preparedGeoJsonCache.delete(key);
    }
  }

  if (tier === "low") {
    for (const key of [...geoJsonCache.keys()]) {
      if (key !== activePath) {
        geoJsonCache.delete(key);
      }
    }
    for (const key of [...resourceCache.keys()]) {
      if (!key.includes(activePath)) {
        resourceCache.delete(key);
      }
    }
  }
}

function setNavigationQualityState(isNavigating) {
  if (!viewer) {
    return;
  }

  const preset = getPerformancePreset();
  if (navigationQualityRestoreTimer) {
    clearTimeout(navigationQualityRestoreTimer);
    navigationQualityRestoreTimer = null;
  }

  if (isNavigating) {
    // Changing resolution here resizes Cesium's frustum and starts another camera movement.
    globeQuality.begin(viewer.scene.globe, preset, currentMapMode);
    viewer.scene.requestRender();
    return;
  }

  const activeViewer = viewer;
  const timer = setTimeout(() => {
    if (navigationQualityRestoreTimer !== timer) return;
    navigationQualityRestoreTimer = null;
    if (viewer === activeViewer && !activeViewer.isDestroyed?.() && globeQuality.finish(activeViewer.scene.globe)) {
      activeViewer.scene.requestRender();
    }
  }, currentMapMode === "2d" ? 120 : 180);
  navigationQualityRestoreTimer = timer;
}

let viewer = null;
let requestSceneRender = () => {};
let scheduledSceneRenderFrame = null;
const newsCache = new Map();
const NEWS_CACHE_TTL_MS = 20 * 60 * 1000;
const MAX_NEWS_CACHE_ENTRIES = 16;
let activeNewsRequest = null;
const geoJsonCache = new Map();
const preparedGeoJsonCache = new Map();
const conflictModalRegistry = new Map();
let conflictModalRenderToken = 0;
let conflictModalCounter = 0;
const timelineModalRegistry = new Map();
let timelineModalCounter = 0;
let activeNewsCountryCode = "";
let loadDataPromise = null;
let loadSupplementalDataPromise = null;
let loadDeferredDataEnhancementsPromise = null;
let loadRuntimeCurationPromise = null;
const countryDetailPromises = new Map();
const countryConflictDetailPromises = new Map();
const failedCountryDataRequests = new Set();
let countryPanelRenderToken = 0;
const deferredDataStatus = {
  countryIndex: false,
  runtimeCuration: false,
  wikipediaConflicts: false
};
let loadMapPromise = null;
let loadMapMode = "";
let loadMapPath = "";
let detailedOverlayUpgradeTimer = null;
const bootMetrics = {
  startedAt: 0,
  completedAt: 0,
  steps: {},
  errors: []
};
const longTaskMetrics = bootScheduler.longTaskMetrics || { supported: false, count: 0, totalDuration: 0, longestDuration: 0, recent: [] };
const startupFpsMetrics = bootScheduler.startupFpsMetrics || { active: false, samples: 0, min: null, max: null, avg: 0, completed: false };
const startLongTaskObserver = bootScheduler.startLongTaskObserver || (() => {});

function setStartupStatus(text, title = null) {
  const titleElement = document.getElementById("startup-status-title");
  const textElement = document.getElementById("startup-status-text");
  if (titleElement && title) {
    titleElement.textContent = title;
  }
  if (textElement && text) {
    textElement.textContent = text;
  }
}

function hideStartupStatus() {
  const status = document.getElementById("startup-status");
  if (status) {
    status.hidden = true;
  }
}

function markBootStepStart(name) {
  if (!bootMetrics.startedAt) {
    bootMetrics.startedAt = performance.now();
  }
  bootMetrics.steps[name] = {
    ...(bootMetrics.steps[name] || {}),
    start: performance.now()
  };
}

function markBootStepEnd(name, extra = {}) {
  const current = bootMetrics.steps[name] || {};
  const start = current.start || performance.now();
  bootMetrics.steps[name] = {
    ...current,
    ...extra,
    end: performance.now(),
    duration: Math.max(0, performance.now() - start)
  };
}

async function measureBootStep(name, task, extra = {}) {
  markBootStepStart(name);
  try {
    const result = await task();
    markBootStepEnd(name, extra);
    return result;
  } catch (error) {
    bootMetrics.errors.push({ name, message: error?.message || String(error) });
    markBootStepEnd(name, { error: error?.message || String(error), ...extra });
    throw error;
  }
}

async function waitForStartupResources(resources, timeoutMs = 20000) {
  let timer;
  try {
    return await Promise.race([
      Promise.all(resources),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error(currentLanguage === "en"
          ? "Initial data is taking too long. Check your connection and reload."
          : "Los datos iniciales estan tardando demasiado. Revisa tu conexion y recarga.")), timeoutMs);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function completeBootMetrics() {
  bootMetrics.completedAt = performance.now();
}

function getBootProfileSummary() {
  const total = bootMetrics.completedAt && bootMetrics.startedAt
    ? Math.max(0, bootMetrics.completedAt - bootMetrics.startedAt)
    : 0;
  const imagery = bootMetrics.steps.mapBootReady?.duration || 0;
  const data = bootMetrics.steps.loadData?.duration || 0;
  const overlay = bootMetrics.steps.loadMapOverlay?.duration || 0;
  const ui = bootMetrics.steps.deferredUi?.duration || 0;
  return {
    total,
    imagery,
    data,
    overlay,
    ui
  };
}
let mapOverlayLoadToken = 0;
let deferredGlobalStatsTimer = null;
let deferredGlobalStatsReady = false;
let advancedRankingsReady = false;
let hoverSuppressedUntil = 0;
let lastHoverSampleAt = 0;
let lastThemeSummarySignature = "";
let introCoverageCache = { signature: "", stats: null };

function requestMapRenderSafe(context = "map-update") {
  try {
    viewer?.scene?.requestRender?.();
    return Boolean(viewer?.scene);
  } catch (error) {
    console.warn(`No se pudo pedir render del mapa (${context}):`, error);
    return false;
  }
}

function installSceneRenderScheduler() {
  if (!viewer?.scene || viewer.__geoRiskRenderSchedulerInstalled) {
    return;
  }

  const originalRequestRender = viewer.scene.requestRender.bind(viewer.scene);
  requestSceneRender = () => {
    if (scheduledSceneRenderFrame !== null) {
      return;
    }
    const flush = () => {
      scheduledSceneRenderFrame = null;
      if (viewer?.scene) {
        originalRequestRender();
      }
    };

    if (typeof requestAnimationFrame === "function") {
      scheduledSceneRenderFrame = requestAnimationFrame(flush);
    } else {
      scheduledSceneRenderFrame = setTimeout(flush, 16);
    }
  };

  viewer.scene.requestRender = requestSceneRender;
  viewer.__geoRiskRenderSchedulerInstalled = true;
}

const CORE_CONFLICT_NAME_ALIASES = [
  [/^Guerra de Malvinas$/i, "Guerra de las Malvinas"],
  [/^Falklands War$/i, "Guerra de las Malvinas"],
  [/^World War I$/i, "Primera Guerra Mundial"],
  [/^First World War$/i, "Primera Guerra Mundial"],
  [/^World War II$/i, "Segunda Guerra Mundial"],
  [/^Second World War$/i, "Segunda Guerra Mundial"],
  [/^Iraq War$/i, "Guerra de Irak"],
  [/^War in Afghanistan$/i, "Guerra de Afganistan"],
  [/^Korean War$/i, "Guerra de Corea"],
  [/^Kosovo War$/i, "Guerra de Kosovo"],
  [/^Vietnam War$/i, "Guerra de Vietnam"],
  [/^Six-Day War$/i, "Guerra de los Seis Dias"],
  [/^Yom Kippur War$/i, "Guerra de Yom Kipur"],
  [/^Russo-Ukrainian War$/i, "Guerra rusoucraniana"],
  [/^Russian invasion of Ukraine$/i, "Guerra rusoucraniana"],
  [/^War in Donbas$/i, "Guerra del Donbas"],
  [/^Chinese Civil War$/i, "Guerra civil china"],
  [/^Crimean War$/i, "Guerra de Crimea"],
  [/^Spanish Civil War$/i, "Guerra civil espanola"],
  [/^Syrian Civil War$/i, "Guerra civil siria"],
  [/^Libyan Civil War$/i, "Guerra civil libia"],
  [/^Second Libyan Civil War$/i, "Segunda guerra civil libia"],
  [/^Gulf War$/i, "Guerra del Golfo"],
  [/^Iran-Iraq War$/i, "Guerra Iran-Irak"],
  [/^Arab-Israeli War of 1948$/i, "Guerra arabe-israeli de 1948"]
];

let conflictNameAliases = window.GeoRiskConflictAliases?.entries || CORE_CONFLICT_NAME_ALIASES;
let loadConflictAliasesPromise = null;

function refreshConflictNameAliases() {
  if (Array.isArray(window.GeoRiskConflictAliases?.entries) && window.GeoRiskConflictAliases.entries.length) {
    conflictNameAliases = window.GeoRiskConflictAliases.entries;
  }
  return conflictNameAliases;
}

function getConflictNameAliases() {
  return refreshConflictNameAliases();
}

async function ensureConflictAliasesLoaded() {
  if (Array.isArray(window.GeoRiskConflictAliases?.entries) && window.GeoRiskConflictAliases.entries.length) {
    refreshConflictNameAliases();
    return conflictNameAliases;
  }
  if (!loadConflictAliasesPromise) {
    loadConflictAliasesPromise = import(`./app-conflict-aliases.js?v=${APP_VERSION}`)
      .catch(error => {
        console.warn("No se pudo cargar alias diferidos de conflictos:", error);
      })
      .finally(refreshConflictNameAliases);
  }
  await loadConflictAliasesPromise;
  return conflictNameAliases;
}

const CONFLICT_PARENT_RULES = [];
const CONFLICT_CAMPAIGN_MARKERS = [
  "operacion",
  "campana",
  "campaña",
  "ofensiva",
  "frente",
  "asedio",
  "sitio",
  "invasion",
  "intervencion",
  "ocupacion"
];
let conflictRulesReady = false;

function mergeRuntimeConflictRules(rules = {}) {
  let loaded = false;
  if (Array.isArray(rules.CONFLICT_PARENT_RULES)) {
    CONFLICT_PARENT_RULES.splice(0, CONFLICT_PARENT_RULES.length, ...rules.CONFLICT_PARENT_RULES);
    loaded = true;
  }
  if (Array.isArray(rules.CONFLICT_CAMPAIGN_MARKERS)) {
    CONFLICT_CAMPAIGN_MARKERS.splice(0, CONFLICT_CAMPAIGN_MARKERS.length, ...rules.CONFLICT_CAMPAIGN_MARKERS);
    loaded = true;
  }
  conflictRulesReady = loaded || conflictRulesReady;
}

const CONFLICT_DETAIL_OVERRIDES = {
  "Guerra de las Malvinas": {
    cause: "El conflicto estallo por la disputa de soberania sobre las Islas Malvinas, Georgias del Sur y Sandwich del Sur, en un contexto de crisis interna argentina y de respuesta militar britanica.",
    participants: [
      { side: "Argentina", members: ["Argentina"], organizations: [], troops: "aprox. 23.000", casualties: "649 muertos" },
      { side: "Reino Unido", members: ["Reino Unido"], organizations: ["OTAN (apoyo politico indirecto)"], troops: "aprox. 28.000", casualties: "255 muertos" }
    ],
    outcome: "Victoria militar britanica y restablecimiento del control del Reino Unido sobre las islas.",
    consequences: "Argentina mantuvo el reclamo diplomatico y el Reino Unido reforzo su presencia militar y administrativa en el archipielago."
  },
  "Guerra de la Triple Alianza": {
    cause: "Estallo por la disputa regional en la Cuenca del Plata, la intervencion en Uruguay y la ofensiva paraguaya contra Brasil y Argentina.",
    participants: [
      { side: "Triple Alianza", members: ["Argentina", "Brasil", "Uruguay"], organizations: [], troops: "cientos de miles", casualties: "muy elevadas en todos los bandos" },
      { side: "Paraguay", members: ["Paraguay"], organizations: [], troops: "movilizacion masiva nacional", casualties: "catastroficas" }
    ],
    outcome: "Derrota paraguaya y ocupacion aliada del pais.",
    consequences: "Paraguay perdio territorio, poblacion y capacidad militar; Argentina y Brasil consolidaron su influencia regional."
  },
  "Guerra ruso-ucraniana": {
    cause: "Se intensifico por la invasion rusa a gran escala de Ucrania en 2022 sobre una rivalidad abierta desde 2014 y la disputa por Crimea, Donbas y la orientacion geopolitica ucraniana.",
    participants: [
      { side: "Rusia", members: ["Rusia"], organizations: [], troops: "cientos de miles", casualties: "muy elevadas" },
      { side: "Ucrania y apoyos", members: ["Ucrania"], organizations: ["OTAN (apoyo indirecto)", "Union Europea (apoyo politico y material)"], troops: "cientos de miles", casualties: "muy elevadas" }
    ],
    outcome: "Conflicto en curso.",
    consequences: "Cambio drástico del equilibrio de seguridad europeo, sanciones contra Rusia, ampliacion de la OTAN y destruccion masiva en territorio ucraniano."
  }
};

Object.assign(CONFLICT_DETAIL_OVERRIDES, curatedConflictDetailOverrides);

function getConflictChronologyText(item) {
  return typeof item === "string"
    ? item
    : (item?.text || item?.event || item?.description || "");
}

function mergeConflictChronology(baseItems = [], importedItems = []) {
  const seen = new Set();
  return [...baseItems, ...importedItems].filter(item => {
    const key = `${item?.year || ""}:${normalizeText(getConflictChronologyText(item))}`;
    if (!key || seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function mergeConflictParticipants(baseItems = [], importedItems = []) {
  return dedupeConflictParticipants([...baseItems, ...importedItems]);
}

function inferConflictCoalitionLabel(side = "", members = []) {
  const explicit = sanitizeConflictModalText(side).replace(/\s*:\s*$/, "");
  if (explicit && !/^Bando \d+$/i.test(explicit) && !/^Beligerantes$/i.test(explicit)) {
    return explicit;
  }

  return uniqueNormalizedList((Array.isArray(members) ? members : [])
    .filter(member => typeof member === "string").map(sanitizeConflictModalText)).join(" / ") || explicit;
}

function sanitizeConflictParticipant(item = {}) {
  const members = uniqueNormalizedList((Array.isArray(item?.members) ? item.members : [])
    .filter(value => typeof value === "string").map(sanitizeConflictModalText));
  const organizations = uniqueNormalizedList((Array.isArray(item?.organizations) ? item.organizations : [])
    .filter(value => typeof value === "string").map(sanitizeConflictModalText));
  const side = inferConflictCoalitionLabel(typeof item?.side === "string" ? item.side : "", members);
  return {
    side,
    members,
    organizations,
    troops: sanitizeConflictModalText(typeof item?.troops === "string" || Number.isFinite(item?.troops) ? item.troops : ""),
    casualties: sanitizeConflictModalText(typeof item?.casualties === "string" || Number.isFinite(item?.casualties) ? item.casualties : "")
  };
}

function dedupeConflictParticipants(items = []) {
  const sanitizedItems = items.map(sanitizeConflictParticipant);
  const merged = new Map();

  sanitizedItems
    .filter(item => item.side || item.members.length || item.organizations.length || item.troops || item.casualties)
    .forEach(item => {
      const key = item.members.length || item.organizations.length
        ? `${item.members.map(normalizeText).sort().join("|")}::${item.organizations.map(normalizeText).sort().join("|")}`
        : `side:${normalizeText(item.side)}`;
      if (!key) {
        return;
      }

      const existing = merged.get(key);
      if (!existing) {
        merged.set(key, item);
        return;
      }

      const existingGeneric = /^Bando \d+$/i.test(existing.side || "") || /^Beligerantes$/i.test(existing.side || "");
      const currentGeneric = /^Bando \d+$/i.test(item.side || "") || /^Beligerantes$/i.test(item.side || "");
      merged.set(key, {
        side: !existingGeneric ? existing.side : (currentGeneric ? existing.side : item.side),
        members: existing.members.length >= item.members.length ? existing.members : item.members,
        organizations: uniqueNormalizedList([...existing.organizations, ...item.organizations]),
        troops: existing.troops || item.troops,
        casualties: existing.casualties || item.casualties
      });
    });

  return [...merged.values()];
}

function getConflictChronologySortYear(conflictName, detail = null) {
  const resolvedDetail = detail || CONFLICT_DETAIL_OVERRIDES[conflictName] || {};
  const chronologyYears = (resolvedDetail?.chronology || [])
    .map(item => Number(item?.year))
    .filter(Number.isFinite);
  return chronologyYears.length ? Math.min(...chronologyYears) : null;
}

function normalizeWikipediaConflictDetail(detail = {}) {
  if (!detail || typeof detail !== "object") {
    return null;
  }

  const wikipedia = detail.wikipedia && typeof detail.wikipedia === "object" ? detail.wikipedia : {};
  const normalized = {
    ...detail,
    wikipedia,
    participants: dedupeConflictParticipants(detail.participants || [])
  };

  if (Array.isArray(detail.related)) {
    normalized.related = uniqueNormalizedList(detail.related.filter(Boolean).map(sanitizeConflictModalText));
  }

  if (Array.isArray(detail.chronology)) {
    normalized.chronology = detail.chronology
      .map(item => ({
        ...(item && typeof item === "object" ? item : {}),
        text: sanitizeConflictModalText(getConflictChronologyText(item))
      }))
      .filter(item => item.text)
      .sort((a, b) => {
        const yearA = Number.isFinite(Number(a?.year)) ? Number(a.year) : Number.MAX_SAFE_INTEGER;
        const yearB = Number.isFinite(Number(b?.year)) ? Number(b.year) : Number.MAX_SAFE_INTEGER;
        if (yearA !== yearB) {
          return yearA - yearB;
        }
        return String(a?.text || "").localeCompare(String(b?.text || ""), "es");
      });
  }

  if (normalized.participants.length) {
    delete normalized.wikipedia?.belligerents;
    if (normalized.participants.some(item => item.troops)) {
      delete normalized.wikipedia?.strength;
    }
    if (normalized.participants.some(item => item.casualties)) {
      delete normalized.wikipedia?.casualties;
    }
  }

  return normalized;
}

function mergeImportedConflictDetails(importedDetails = {}) {
  if (!importedDetails || typeof importedDetails !== "object") {
    return;
  }

  Object.entries(importedDetails).forEach(([conflictName, importedDetail]) => {
    if (["__proto__", "constructor", "prototype"].includes(conflictName)) return;
    const normalizedImport = normalizeWikipediaConflictDetail(importedDetail);
    if (!conflictName || !normalizedImport || normalizedImport.error) {
      return;
    }

    const base = Object.hasOwn(CONFLICT_DETAIL_OVERRIDES, conflictName) ? CONFLICT_DETAIL_OVERRIDES[conflictName] : {};
    CONFLICT_DETAIL_OVERRIDES[conflictName] = {
      ...normalizedImport,
      ...base,
      wikipedia: {
        ...(normalizedImport.wikipedia || {}),
        ...(base.wikipedia || {})
      },
      participants: mergeConflictParticipants(base.participants || [], normalizedImport.participants || []),
      chronology: mergeConflictChronology(base.chronology || [], normalizedImport.chronology || []),
      related: [...new Set([...(base.related || []), ...(normalizedImport.related || [])].filter(Boolean))]
    };
  });

}

const mapEventListeners = {
  click: new Set(),
  dragstart: new Set(),
  zoomstart: new Set()
};

const CURATED_TIMELINE_EXTRAS = {
  ARG: [
    { year: 1810, category: "revolucion", text: "Revolucion de Mayo y quiebre del orden virreinal", reference: "Revolucion de Mayo" },
    { year: 1853, category: "constitucion", text: "Sancion de la Constitucion nacional", reference: "Constitucion de 1853" },
    { year: 1983, category: "politica", text: "Restauracion democratica tras la dictadura militar", reference: "Transicion democratica" }
  ],
  BRA: [
    { year: 1822, category: "descolonizacion", text: "Proclamacion de la independencia del Imperio del Brasil", reference: "Independencia de Brasil" },
    { year: 1889, category: "golpe", text: "Fin del Imperio y proclamacion de la republica", reference: "Proclamacion de la Republica" },
    { year: 1988, category: "constitucion", text: "Nueva constitucion democratica posdictadura", reference: "Constitucion de 1988" }
  ],
  DEU: [
    { year: 1871, category: "union", text: "Unificacion del Imperio aleman", reference: "Unificacion alemana" },
    { year: 1949, category: "division", text: "Division formal entre RFA y RDA", reference: "Division de Alemania" },
    { year: 1990, category: "union", text: "Reunificacion alemana", reference: "Reunificacion de Alemania" }
  ],
  ESP: [
    { year: 1812, category: "constitucion", text: "Constitucion de Cadiz", reference: "Constitucion de 1812" },
    { year: 1931, category: "politica", text: "Proclamacion de la Segunda Republica", reference: "Segunda Republica" },
    { year: 1978, category: "constitucion", text: "Constitucion vigente de la monarquia parlamentaria", reference: "Constitucion de 1978" }
  ],
  FRA: [
    { year: 1789, category: "revolucion", text: "Inicio de la Revolucion francesa", reference: "Revolucion francesa" },
    { year: 1870, category: "politica", text: "Consolidacion de la Tercera Republica", reference: "Tercera Republica" },
    { year: 1958, category: "constitucion", text: "Fundacion de la Quinta Republica", reference: "Constitucion de 1958" }
  ],
  GBR: [
    { year: 1707, category: "union", text: "Acta de Union entre Inglaterra y Escocia", reference: "Acta de Union" },
    { year: 1801, category: "union", text: "Union con Irlanda y conformacion del Reino Unido", reference: "Union de 1801" },
    { year: 1922, category: "division", text: "Separacion del Estado Libre Irlandes", reference: "Independencia irlandesa" }
  ],
  ITA: [
    { year: 1861, category: "union", text: "Proclamacion del Reino de Italia y unificacion inicial", reference: "Unificacion italiana" },
    { year: 1946, category: "politica", text: "Fin de la monarquia y nacimiento de la republica", reference: "Referendum institucional" }
  ],
  JPN: [
    { year: 1868, category: "reforma", text: "Restauracion Meiji y modernizacion del Estado", reference: "Restauracion Meiji" },
    { year: 1947, category: "constitucion", text: "Constitucion pacifista de posguerra", reference: "Constitucion de 1947" }
  ],
  MEX: [
    { year: 1810, category: "revolucion", text: "Inicio de la guerra de independencia", reference: "Grito de Dolores" },
    { year: 1917, category: "constitucion", text: "Constitucion surgida de la Revolucion mexicana", reference: "Constitucion de 1917" }
  ],
  RUS: [
    { year: 1917, category: "revolucion", text: "Revoluciones de 1917 y fin del imperio", reference: "Revolucion rusa" },
    { year: 1991, category: "disolucion", text: "Fin de la Union Sovietica y nacimiento de la Federacion de Rusia", reference: "Disolucion de la URSS" }
  ],
  TUR: [
    { year: 1923, category: "politica", text: "Proclamacion de la Republica de Turquia", reference: "Republica de Turquia" },
    { year: 2017, category: "reforma", text: "Reforma constitucional hacia un presidencialismo fuerte", reference: "Referendum de 2017" }
  ],
  UKR: [
    { year: 1991, category: "disolucion", text: "Independencia tras la disolucion de la URSS", reference: "Independencia de Ucrania" },
    { year: 2014, category: "territorio", text: "Anexion rusa de Crimea y guerra en Donbas", reference: "Crisis de Crimea" }
  ],
  USA: [
    { year: 1776, category: "descolonizacion", text: "Declaracion de independencia", reference: "Declaracion de Independencia" },
    { year: 1787, category: "constitucion", text: "Constitucion federal", reference: "Constitucion de 1787" },
    { year: 1861, category: "guerra", text: "Comienzo de la Guerra Civil estadounidense", reference: "Guerra Civil" }
  ]
};

const TIMELINE_DETAIL_OVERRIDES = {
  "Fundacion de Israel": {
    title: "Fundación del Estado de Israel",
    detail: "La proclamación del Estado de Israel en 1948 fue seguida de una guerra regional inmediata y reconfiguró de forma duradera el conflicto árabe-israelí.",
    significance: "fundación estatal con fuerte impacto regional",
    intensity: "alta"
  },
  "Independencia de India": {
    title: "Independencia de India y partición",
    detail: "La retirada británica de 1947 produjo la independencia de India y Pakistán, acompañada por desplazamientos masivos y violencia sectaria.",
    significance: "descolonización de gran escala",
    intensity: "alta"
  },
  "Reunificacion de Alemania": {
    title: "Reunificación alemana",
    detail: "La absorción de la RDA por la RFA en 1990 cerró una de las divisiones emblemáticas de la Guerra fria y redefinió el mapa europeo.",
    significance: "reconfiguración continental",
    intensity: "alta"
  }
};

function emitMapEvent(eventName) {
  (mapEventListeners[eventName] || []).forEach(listener => {
    try {
      listener();
    } catch (error) {
      console.error(`Error en listener de mapa: ${eventName}`, error);
    }
  });
}

const map = {
  scene: null,
  camera: null,
  options: {
    maxBoundsViscosity: 0.45,
    inertia: false
  },
  removeLayer() {},
  invalidateSize() {
    if (!viewer) {
      return;
    }
    viewer.resize();
    viewer.scene.requestRender();
  },
  setMinZoom() {},
  on(eventName, handler) {
    if (mapEventListeners[eventName]) {
      mapEventListeners[eventName].add(handler);
    }
  }
};

function initializeViewer() {
  if (viewer) {
    return viewer;
  }
  currentMapMode = getDefaultMapMode();
  const preset = getPerformancePreset();
  viewer = new Cesium.Viewer("map", {
    animation: false,
    baseLayer: false,
    baseLayerPicker: false,
    contextOptions: {
      webgl: {
        // WebGL2 renders geometry in Cesium framebuffers; canvas AA repeats only the final copy.
        // Keep native AA for WebGL1, which can draw geometry to the default framebuffer.
        antialias: typeof WebGL2RenderingContext === "undefined"
      }
    },
    fullscreenButton: false,
    geocoder: false,
    homeButton: false,
    infoBox: false,
    navigationHelpButton: false,
    maximumRenderTimeChange: Infinity,
    msaaSamples: preset.msaaSamples,
    requestRenderMode: true,
    showRenderLoopErrors: false,
    sceneModePicker: false,
    sceneMode: currentMapMode === "2d" ? Cesium.SceneMode.SCENE2D : Cesium.SceneMode.SCENE3D,
    scene3DOnly: false,
    selectionIndicator: false,
    terrainProvider: new Cesium.EllipsoidTerrainProvider(),
    timeline: false
  });
  // Flat countries use object picking; camera controls retain the globe ray intersection.
  // Avoid the per-frustum depth copy for pickPosition, which this map does not need.
  viewer.scene.useDepthPicking = false;
  installSceneRenderScheduler();

  map.scene = viewer.scene;
  map.camera = viewer.camera;

  applyImageryForMode(true);
  viewer.scene.globe.show = true;
  viewer.scene.globe.baseColor = cssColorToCesiumColor("#2b5d7d", 1);
  viewer.scene.globe.showGroundAtmosphere = false;
  viewer.scene.backgroundColor = cssColorToCesiumColor("#04101c", 1);
  viewer.scene.skyBox.show = false;
  viewer.scene.skyAtmosphere.show = false;
  viewer.scene.sun.show = false;
  viewer.scene.moon.show = false;
  viewer.targetFrameRate = preset.targetFrameRate;
  viewer.resolutionScale = preset.resolutionScale;
  viewer.scene.globe.enableLighting = false;
  viewer.scene.globe.depthTestAgainstTerrain = false;
  viewer.scene.globe.translucency.enabled = false;
  viewer.scene.globe.preloadAncestors = preset.preloadAncestors;
  viewer.scene.globe.preloadSiblings = preset.preloadSiblings;
  viewer.scene.globe.maximumScreenSpaceError = preset.maximumScreenSpaceError;
  viewer.scene.globe.tileCacheSize = preset.tileCacheSize;
  viewer.scene.globe.loadingDescendantLimit = preset.loadingDescendantLimit;
  viewer.scene.rethrowRenderErrors = false;
  viewer.scene.fxaa = preset.enableFxaa;
  if (viewer.scene.postProcessStages?.fxaa) {
    viewer.scene.postProcessStages.fxaa.enabled = preset.enableFxaa;
  }
  viewer.scene.screenSpaceCameraController.enableCollisionDetection = false;
  viewer.scene.screenSpaceCameraController.enableTilt = false;
  viewer.scene.screenSpaceCameraController.enableLook = false;
  viewer.scene.screenSpaceCameraController.minimumZoomDistance = currentMapMode === "2d" ? 1 : 850000;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = currentMapMode === "2d" ? Infinity : getMaxGlobeDistance();
  viewer.camera.constrainedAxis = Cesium.Cartesian3.UNIT_Z;
  viewer.cesiumWidget.creditContainer.style.display = "none";

  try {
    viewer.camera.lookAtTransform(Cesium.Matrix4.IDENTITY);
  } catch (error) {
    console.error("No se pudo resetear la camara:", error);
  }

  fitWorldView();

  viewer.camera.moveStart.addEventListener(() => {
    isCameraNavigating = true;
    if (currentMapMode === "3d" && labelMode !== "none" && labelEntities.length) {
      hideMapLabels();
    }
    setNavigationQualityState(true);
  });

  viewer.camera.moveEnd.addEventListener(() => {
    isCameraNavigating = false;
    setNavigationQualityState(false);
    const nextBucket = getCurrentOverlayBucket();
    if (nextBucket !== lastOverlayBucket) {
      lastOverlayBucket = nextBucket;
      lastStyleRefreshSignature = "";
      refreshCountryStyles();
    }
    scheduleDetailedOverlayUpgrade();
    renderMapLabels();
  });

  if (!globeAutoRotateHandlerAttached) {
    viewer.__geoRiskRemoveAutoRotationInput = mapInteractionCore.bindAutoRotationInput({
      canvas: viewer.scene.canvas, controller: autoRotation,
      onInteraction(event) {
        lastInteractionAt = Date.now();
        if (event?.type === "pointerdown") emitMapEvent("dragstart");
        else if (event?.type === "wheel" || event?.type === "keydown") emitMapEvent("zoomstart");
      }
    });
    viewer.clock.onTick.addEventListener(handleAutoRotateTick);
    globeAutoRotateHandlerAttached = true;
  }

  viewer.__geoRiskRenderRecovery = mapInteractionCore.installRenderRecovery({
    viewer,
    onStateChange({ phase, attempts, error }) {
      mapDegradationLog.add("render-recovery", { phase, attempts, mode: currentMapMode,
        qualityPreset, error: error?.message || String(error || "") });
      if (phase === "waiting" || phase === "failed") console.error("Error de renderizado en Cesium:", error);
      if (phase === "failed") {
        showFatalError(currentLanguage === "en"
          ? "The map stopped rendering. Reload the page to restart it."
          : "El mapa dejo de dibujarse. Recarga la pagina para reiniciarlo.");
        if (bootMetrics.completedAt) {
          addResearchAction(document.getElementById("fatal-error-banner"), activateDataWorkspace,
            currentLanguage === "en" ? "Continue without map" : "Continuar sin mapa");
        }
      }
    }
  });

  setTimeout(() => {
    map.invalidateSize();
    updateMapInteractionTuning();
    fitWorldView();
    lastOverlayBucket = getCurrentOverlayBucket();
    renderMapLabels();
  }, 200);

  updateMapModeToggle();

  return viewer;
}

function fitWorldView() {
  if (!viewer) {
    return;
  }
  if (currentMapMode === "2d") {
    viewer.camera.cancelFlight();
    const destination = viewer.camera.getRectangleCameraCoordinates(Cesium.Rectangle.fromDegrees(-180, -70, 180, 85));
    if (!destination) return;
    const frustum = viewer.camera.frustum;
    // Cesium 1.127 returns the larger frustum dimension; 2D setView expects width.
    destination.z *= Math.min(1, frustum.right / frustum.top) / 0.94;
    viewer.camera.setView({ destination, convert: false });
    requestMapRenderSafe("world-view-2d");
    return;
  }
  const earthRadius = Cesium.Ellipsoid.WGS84.maximumRadius;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = getMaxGlobeDistance();
  viewer.camera.flyToBoundingSphere(
    new Cesium.BoundingSphere(Cesium.Cartesian3.ZERO, earthRadius),
    {
      offset: new Cesium.HeadingPitchRange(0, -1.03, getInitialGlobeDistance()),
      duration: 0
    }
  );
  requestMapRenderSafe("world-view-3d");
  const activeViewer = viewer;
  setTimeout(() => {
    if (viewer === activeViewer) {
      requestMapRenderSafe("world-view-3d-settled");
    }
  }, 80);
}

function updateMapInteractionTuning() {
  if (!viewer) {
    return;
  }
  const preset = getPerformancePreset();
  clearTimeout(navigationQualityRestoreTimer);
  navigationQualityRestoreTimer = null;
  globeQuality.reset(viewer.scene.globe);
  viewer.scene.msaaSamples = preset.msaaSamples;
  viewer.targetFrameRate = preset.targetFrameRate;
  viewer.resolutionScale = preset.resolutionScale;
  viewer.scene.globe.maximumScreenSpaceError = preset.maximumScreenSpaceError;
  viewer.scene.globe.tileCacheSize = preset.tileCacheSize;
  viewer.scene.globe.loadingDescendantLimit = preset.loadingDescendantLimit;
  viewer.scene.globe.preloadAncestors = preset.preloadAncestors;
  viewer.scene.globe.preloadSiblings = preset.preloadSiblings;
  viewer.scene.fxaa = preset.enableFxaa;
  if (viewer.scene.postProcessStages?.fxaa) {
    viewer.scene.postProcessStages.fxaa.enabled = preset.enableFxaa;
  }
  const navigationTuning = typeof mapInteractionCore.getNavigationTuning === "function"
    ? mapInteractionCore.getNavigationTuning({ mode: currentMapMode, isMobile: isMobileLayout() })
    : null;
  viewer.scene.screenSpaceCameraController.inertiaSpin = navigationTuning?.inertiaSpin ?? (isMobileLayout() ? 0.58 : 0.78);
  viewer.scene.screenSpaceCameraController.inertiaTranslate = navigationTuning?.inertiaTranslate ?? (currentMapMode === "2d"
    ? (isMobileLayout() ? 0.07 : 0.12)
    : (isMobileLayout() ? 0.52 : 0.74));
  viewer.scene.screenSpaceCameraController.inertiaZoom = navigationTuning?.inertiaZoom ?? (currentMapMode === "2d"
    ? (isMobileLayout() ? 0.07 : 0.12)
    : (isMobileLayout() ? 0.46 : 0.62));
  viewer.scene.screenSpaceCameraController.enableRotate = currentMapMode !== "2d";
  viewer.scene.screenSpaceCameraController.enableTranslate = true;
  viewer.scene.screenSpaceCameraController.enableZoom = true;
  viewer.scene.screenSpaceCameraController.maximumMovementRatio = navigationTuning?.maximumMovementRatio ?? (currentMapMode === "2d"
    ? (isMobileLayout() ? 0.07 : 0.1)
    : (isMobileLayout() ? 0.15 : 0.17));
  viewer.scene.screenSpaceCameraController.maximumZoomDistance = currentMapMode === "2d"
    ? Number.POSITIVE_INFINITY
    : getMaxGlobeDistance();
  viewer.scene.screenSpaceCameraController.minimumZoomDistance = currentMapMode === "2d" ? 1 : 850000;
  viewer.scene.requestRenderMode = true;
  viewer.scene.maximumRenderTimeChange = currentMapMode === "2d" ? 0.06 : 0.28;
  viewer.scene.skyAtmosphere.show = qualityPreset === "high" && currentMapMode === "3d" && !document.body.classList.contains("presentation-mode");
  viewer.scene.globe.showGroundAtmosphere = qualityPreset === "high" && currentMapMode === "3d" && !document.body.classList.contains("presentation-mode");
  lastOverlayBucket = getCurrentOverlayBucket();
  requestSceneRender();
}

function updateMapModeToggle() {
  const button = document.getElementById("map-mode-toggle");
  if (!button) {
    return;
  }

  const nextMode = currentMapMode === "3d" ? "2d" : "3d";
  button.textContent = nextMode.toUpperCase();
  button.title = currentLanguage === "en"
    ? `Switch to ${nextMode.toUpperCase()} map`
    : `Cambiar a mapa ${nextMode.toUpperCase()}`;
  const north = document.getElementById("map-orient-north");
  if (north) north.disabled = currentMapMode !== "3d";
}

function applyMapMode(mode, animate = true) {
  animate = animate && !mapMotionPreference.matches;
  if (!viewer) {
    currentMapMode = mode;
    appStore?.setState({ mapMode: currentMapMode }, "map-mode");
    updateMapModeToggle();
    return Promise.resolve(true);
  }

  cancelPendingMapTransition?.();
  cancelPendingMapTransition = null;

  if (detailedOverlayUpgradeTimer) {
    clearTimeout(detailedOverlayUpgradeTimer);
    detailedOverlayUpgradeTimer = null;
  }

  const normalizedMode = mode === "2d" ? "2d" : "3d";
  const previousMode = currentMapMode;
  const transitionPlan = typeof mapCore.getTransitionPlan === "function"
    ? mapCore.getTransitionPlan({ from: previousMode, to: normalizedMode, animate, isMobile: isMobileLayout() })
    : { duration: animate ? (normalizedMode === "2d" ? 0.55 : 0.72) : 0, settleMs: animate ? (normalizedMode === "2d" ? 580 : 850) : 0 };
  currentMapMode = normalizedMode;
  appStore?.setState({ mapMode: currentMapMode }, "map-mode");
  applyImageryForMode();

  const expectedSceneMode = normalizedMode === "2d" ? Cesium.SceneMode.SCENE2D : Cesium.SceneMode.SCENE3D;
  let settled = false;
  let loading = false;
  let removeMorphListener = null;
  let settleTimer = null;
  let resolveTransition;
  const ready = new Promise(resolve => { resolveTransition = resolve; });
  pendingMapModeChange = ready;
  const cleanup = () => {
    removeMorphListener?.();
    clearTimeout(settleTimer);
  };
  const finish = result => {
    if (settled) return;
    settled = true;
    cleanup();
    if (cancelPendingMapTransition === cancel) cancelPendingMapTransition = null;
    if (pendingMapModeChange === ready) pendingMapModeChange = null;
    resolveTransition(result);
  };
  const cancel = () => finish(false);
  const finishTransition = async () => {
    if (settled || loading || currentMapMode !== normalizedMode || viewer.scene.mode !== expectedSceneMode) return;
    loading = true;
    cleanup();
    // The transition owns the final camera reset, after the overlay is ready.
    await loadMap(false, { resetView: false });
    if (settled || currentMapMode !== normalizedMode || viewer.scene.mode !== expectedSceneMode) {
      finish(false);
      return;
    }
    fitWorldView();
    lastOverlayBucket = getCurrentOverlayBucket();
    if (cancelPendingMapTransition === cancel) cancelPendingMapTransition = null;
    renderMapLabels();
    viewer.scene.requestRender();
    updateAppStatusPanel();
    finish(true);
  };
  const fail = error => {
    finish(false);
    console.error("No se pudo completar el cambio de mapa:", error);
  };
  const settle = () => finishTransition().catch(fail);
  cancelPendingMapTransition = cancel;
  removeMorphListener = viewer.scene.morphComplete.addEventListener(settle);

  try {
    if (normalizedMode === "2d") {
      viewer.scene.morphTo2D(transitionPlan.duration);
    } else {
      viewer.scene.morphTo3D(transitionPlan.duration);
    }
  } catch (error) {
    fail(error);
  }

  updateMapInteractionTuning();
  if (!settled && !loading) settleTimer = setTimeout(settle, transitionPlan.settleMs);
  updateMapModeToggle();
  updateAppStatusPanel();
  return ready;
}

function toggleMapMode() {
  applyMapMode(currentMapMode === "3d" ? "2d" : "3d");
}
window.addEventListener("resize", () => {
  map.invalidateSize();
  updateMapInteractionTuning();
  renderMapLabels();
  updateAppStatusPanel();
});

let countriesData = {};
let countriesDataRevision = 0;
let countryValuesCache = null;
let countryEntriesCache = null;
const rankingCache = new Map();
const warParticipationCountCache = new Map();
let activeRankingKey = "";
let advancedRankingCache = typeof rankingsCore.createRankingsCache === "function"
  ? rankingsCore.createRankingsCache()
  : createFallbackCache();
let searchResultCache = typeof searchCore.createRecentSearchCache === "function"
  ? searchCore.createRecentSearchCache(18)
  : createFallbackSearchCache();
const countryStyleCache = typeof mapStyleCore.createCountryStyleCache === "function"
  ? mapStyleCore.createCountryStyleCache({ maxEntries: 2200 })
  : { clear() {}, get() {}, set(key, value) { return value; }, size() { return 0; } };
const mapDegradationLog = typeof mapCore.createDegradationLog === "function"
  ? mapCore.createDegradationLog(32)
  : { add() {}, list() { return []; }, count() { return 0; } };
let rawPoliticsSystems = {};
let rawHistorySystems = {};
let rawInflationByCode = {};
let populationGrowthByCode = {};
let countryCodeByEnglishName = new Map();
let wikipediaConflictDetailOverrides = {};
let loadConflictDetailsIndexPromise = null;
const conflictDetailShardPromises = new Map();
let mapNameAliasOverrides = {};
let mapNameAliasIndex = new Map();
let worldBankNameAliasOverrides = {};
let inflationFallbackByContinent = {};
let globalInflationFallback = null;
let countryAreaCache = {};
let selectedLayer = null;
let selectedLayers = [];
let continentBoundsLayer = null;
let worldPopulationTotal = 0;
let currentTheme = "default";
let currentMapMode = "3d";
let cancelPendingMapTransition = null;
let pendingMapModeChange = null;
let savedViewRequestId = 0;
let selectionMode = "country";
let compareSelection = [];
const compareDataCache = new Map();
let currentLanguage = "es";
let currentPanelState = { type: "empty" };
let savedFilters = [];
let savedViews = [];
let favoriteViews = [];
let searchHistory = [];
let savedSearches = [];
let searchRequestId = 0;
let quizQuestionBank = [];
let compareBenchmarkMode = "world";
let activeNewsTopic = "general";
let appMode = "default";
let performanceMonitorId = null;
let labelEntities = [];
let hiddenLabelEntities = [];
let qualityPreset = ["auto", "high", "balanced", "performance"].includes(readLocalPreference("geo-risk-quality-preset"))
  ? readLocalPreference("geo-risk-quality-preset") : "auto";
const constrainedInitialDevice =
  window.matchMedia("(max-width: 920px)").matches ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);
let labelMode = ["none", "countries", "full"].includes(readLocalPreference("geo-risk-label-mode"))
  ? readLocalPreference("geo-risk-label-mode") : (constrainedInitialDevice ? "none" : "countries");
const mapMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let autoRotateEnabled = !mapMotionPreference.matches && readLocalPreference("geo-risk-auto-rotate") === "true";
const autoRotation = mapInteractionCore.createAutoRotationController();
mapMotionPreference.addEventListener("change", handleMapMotionPreferenceChange);
let lastInteractionAt = Date.now();
let isCameraNavigating = false;
let navigationQualityRestoreTimer = null;
let globeAutoRotateHandlerAttached = false;
let activeFocusToken = 0;
let lastOverlayBucket = "";
let lastStyleRefreshSignature = "";
let reducedPerformanceMode = false;
let reducedPerformanceReason = "";
let quizStartToken = 0;
let quizState = {
  category: "capital",
  difficulty: "easy",
  mode: "classic",
  asked: [],
  score: 0,
  total: 0,
  current: null,
  feedback: null,
  streak: 0,
  bestStreak: 0,
  mistakes: [],
  achievements: [],
  timeLeft: 0,
  timerId: null
};
const countryCodeLookup = new WeakMap();

const STORAGE_KEYS = {
  filters: "geo-risk-saved-filters",
  language: "geo-risk-language",
  presentation: "geo-risk-presentation-mode",
  views: "geo-risk-saved-views",
  research: "geo-risk-research",
  favorites: "geo-risk-favorite-views",
  helpSeen: "geo-risk-help-seen",
  introSeen: "geo-risk-intro-seen",
  appMode: "geo-risk-app-mode",
  qualityPreset: "geo-risk-quality-preset",
  labelMode: "geo-risk-label-mode",
  autoRotate: "geo-risk-auto-rotate",
  searchHistory: "geo-risk-search-history",
  savedSearches: "geo-risk-saved-searches"
};
const countryLayers = new Map();
const countryAliases = new Map();
const continentAliases = new Map();
const religionAliases = new Map();
const religionDenominationAliases = new Map();
const systemAliases = new Map();
const organizationAliases = new Map();
const historyTypeAliases = new Map();
const originAliases = new Map();
const rivalAliases = new Map();
const languageAliases = new Map();
const blocAliases = new Map();
const metropoleAliases = new Map();
const conflictAliases = new Map();
const periodAliases = new Map();
const suggestionItems = [];
const countryClickTargets = new Map();
const mobileMediaQuery = window.matchMedia("(max-width: 820px)");
const TERRITORY_LINKS = {
  FRA: ["GUF", "NCL", "ATF"],
  GUF: ["FRA"],
  NCL: ["FRA"],
  ATF: ["FRA"],
  DNK: ["GRL"],
  GRL: ["DNK"],
  GBR: ["FLK", "BMU"],
  FLK: ["GBR"],
  BMU: ["GBR"],
  USA: ["PRI"],
  PRI: ["USA"]
};
const SYMBOL_IMAGE_CODES = new Set(["ARG", "BRA", "USA", "CHN", "GBR", "FRA", "DEU", "IND", "BHS", "GRL", "MKD", "PSE", "SRB", "TWN", "TZA"]);
const COAT_IMAGE_CODES = new Set(["ARG", "BRA", "USA", "CHN"]);

const RELIGION_FAMILY_RULES = [
  {
    key: "cristianismo",
    label: "Cristianismo",
    aliases: ["cristianismo", "cristianos", "cristiano", "cristianas"],
    matches: ["catol", "protest", "ortodox", "anglican", "cristian", "mormon", "copta", "evangelic"]
  },
  {
    key: "islam",
    label: "Islam",
    aliases: ["islam", "musulmanes", "musulman", "musulmana", "musulmanas", "islamicos", "islamico"],
    matches: ["musulman", "sunita", "chiita", "ibadi", "islam"]
  },
  {
    key: "judaísmo",
    label: "Juda\u00edsmo",
    aliases: ["judaismo", "juda\u00edsmo", "judios", "jud\u00edos", "judio", "jud\u00edo", "judia", "jud\u00eda", "judias", "jud\u00edas"],
    matches: ["judio", "judia", "judais"]
  },
  {
    key: "hinduismo",
    label: "Hinduismo",
    aliases: ["hinduismo", "hindues", "hind\u00faes", "hindu", "hind\u00fa"],
    matches: ["hindu"]
  },
  {
    key: "budismo",
    label: "Budismo",
    aliases: ["budismo", "budistas", "budista"],
    matches: ["budis"]
  },
  {
    key: "sijismo",
    label: "Sijismo",
    aliases: ["sijismo", "sijs", "sij", "sikh", "sikhs"],
    matches: ["sij", "sikh"]
  },
  {
    key: "sintoísmo",
    label: "Sinto\u00edsmo",
    aliases: ["sintoismo", "sinto\u00edsmo", "sintoistas", "sinto\u00edstas", "sintoista", "sinto\u00edsta", "shinto", "shintoismo"],
    matches: ["sinto", "shinto"]
  },
  {
    key: "zoroastrismo",
    label: "Zoroastrismo",
    aliases: ["zoroastrismo", "zoroastros", "zoroastro", "zoroastrianos"],
    matches: ["zoroastr"]
  },
  {
    key: "no afiliados",
    label: "Ateos / agn\u00f3sticos / sin afiliaci\u00f3n",
    aliases: ["ateos", "ateo", "agnosticos", "agn\u00f3sticos", "agnostico", "agn\u00f3stico", "sin religion", "sin religi\u00f3n", "sin afiliacion", "sin afiliaci\u00f3n", "no afiliados", "no creyentes"],
    matches: ["ateo", "agnostic", "sin afili", "no afili", "no relig", "sin religion"]
  },
  {
    key: "animismo",
    label: "Religiones animistas y populares",
    aliases: ["animismo", "animistas", "religiones animistas", "religiones populares", "religiones tradicionales", "tradicionales"],
    matches: ["animist", "tradicional", "religiones populares"]
  },
  {
    key: "vudú",
    label: "Vudú",
    aliases: ["vudu", "vudú", "vodoo", "voodoo"],
    matches: ["vudu", "vodoo", "voodoo"]
  }
];

const INFLATION_OVERRIDES = {
  AND: 3.2,
  ATA: 0,
  ATF: 2.4,
  BMU: 3.4,
  "CS-KM": 4.9,
  CUB: 18.5,
  ERI: 7.4,
  ESH: 2.8,
  FLK: 4.0,
  GRL: 3.1,
  GUF: 3.0,
  PRI: 2.8,
  PRK: 4.2,
  SOM: 6.1,
  TKM: 8.6,
  TWN: 2.3,
  "-99": 6.0
};

const UI_STRINGS = {
  es: {
    compareTitle: "Comparador",
    compareHint: "Agrega hasta 3 paises desde la ficha o el buscador.",
    addToCompare: "Agregar al comparador",
    general: "General",
    history: "Historia",
    economy: "Economia",
    military: "Militar",
    politics: "Politica",
    religion: "Religion",
    relations: "Relaciones",
    population: "Poblacion",
    continent: "Continente",
    geography: "Capital",
    cities: "Ciudades destacadas",
    origin: "Origen",
    type: "Tipo",
    formationYear: "Año de formación",
    timeline: "Linea de tiempo",
    politicalSystem: "Sistema politico",
    organizations: "Organizaciones",
    historicalRivals: "Rivales historicos",
    currentRivals: "Rivales actuales",
    linkedTerritories: "Territorios vinculados",
    gdp: "PBI",
    gdpPerCapita: "PBI per capita",
    inflation: "Inflacion",
    activePersonnel: "Personal activo",
    reserve: "Reserva",
    comparePopulation: "Poblacion",
    compareGdp: "PBI",
    compareGdpPerCapita: "PBI per capita",
    compareInflation: "Inflacion",
    compareSystem: "Sistema politico",
    compareReligion: "Religion principal",
    compareYear: "Año de formacion",
    noData: "Sin datos",
    topGdp: "Top PBI",
    topInflation: "Top Inflacion",
    systems: "Sistemas politicos"
  },
  en: {
    compareTitle: "Comparer",
    compareHint: "Add up to 3 countries from the detail card or the search box.",
    addToCompare: "Add to comparer",
    general: "General",
    history: "History",
    economy: "Economy",
    military: "Military",
    politics: "Politics",
    religion: "Religion",
    relations: "Relations",
    population: "Population",
    continent: "Continent",
    geography: "Capital",
    cities: "Key cities",
    origin: "Origin",
    type: "Type",
    formationYear: "Formation year",
    timeline: "Timeline",
    politicalSystem: "Political system",
    organizations: "Organizations",
    historicalRivals: "Historical rivals",
    currentRivals: "Current rivals",
    linkedTerritories: "Linked territories",
    gdp: "GDP",
    gdpPerCapita: "GDP per capita",
    inflation: "Inflation",
    activePersonnel: "Active personnel",
    reserve: "Reserve",
    comparePopulation: "Population",
    compareGdp: "GDP",
    compareGdpPerCapita: "GDP per capita",
    compareInflation: "Inflation",
    compareSystem: "Political system",
    compareReligion: "Main religion",
    compareYear: "Formation year",
    noData: "No data",
    topGdp: "Top GDP",
    topInflation: "Top Inflation",
    systems: "Political systems"
  }
};

function formatNumber(value) {
  if (value === null || value === undefined || value === "") {
    return "Sin datos";
  }

  return runtimeNumberFormats.number?.(Number(value)) ?? Number(value).toLocaleString("es-AR");
}

function getUniqueDisplayLabels(values = []) {
  const labelsByKey = new Map();
  const getDisplayScore = label =>
    ((label.match(/[^\u0000-\u007f]/g) || []).length * 3) +
    (/^[A-ZÁÉÍÓÚÜÑ]/.test(label) ? 1 : 0);

  values.forEach(value => {
    const label = repairMojibake(String(value || "")).trim();
    const key = normalizeText(label);
    if (!key) {
      return;
    }
    const current = labelsByKey.get(key);
    if (!current || getDisplayScore(label) > getDisplayScore(current)) {
      labelsByKey.set(key, label);
    }
  });

  return [...labelsByKey.values()].sort(window.GeoRiskRuntime?.compareSpanishText || ((a, b) => a.localeCompare(b, "es")));
}

function formatPercentage(value) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return "0%";
  }

  return `${runtimeNumberFormats.percentage?.(value) ?? value.toLocaleString("es-AR", {
    minimumFractionDigits: value >= 10 ? 1 : 2,
    maximumFractionDigits: value >= 10 ? 1 : 2
  })}%`;
}

function parseInflationValue(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }

  const cleaned = String(value)
    .replace(/[%~â‰ˆ]/g, "")
    .replace(",", ".")
    .trim();
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatInflation(value) {
  const parsed = parseInflationValue(value);
  if (!isValidInflationValue(parsed)) {
    return t("noData");
  }

  return `${runtimeNumberFormats.decimal?.(parsed) ?? parsed.toLocaleString("es-AR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  })}%`;
}

function repairMojibake(value) {
  const raw = String(value || "");
  if (!raw || !(/[ÃƒÃ‚Ã¢â‚¬Å“Ã¢â‚¬\uFFFDÂâã]/.test(raw) || /ã|â|Â/.test(raw))) {
    return raw;
  }

  return raw
    .replace(/ÃƒÂ¡/g, "Ã¡")
    .replace(/ÃƒÂ©/g, "Ã©")
    .replace(/ÃƒÂ­/g, "Ã­")
    .replace(/ÃƒÂ³/g, "Ã³")
    .replace(/ÃƒÂº/g, "Ãº")
    .replace(/ÃƒÂ±/g, "Ã±")
    .replace(/ÃƒÂ¼/g, "Ã¼")
    .replace(/ÃƒÂ/g, "Ã")
    .replace(/Ãƒâ€°/g, "Ã‰")
    .replace(/ÃƒÂ/g, "Ã")
    .replace(/Ãƒâ€œ/g, "Ã“")
    .replace(/ÃƒÅ¡/g, "Ãš")
    .replace(/Ãƒâ€˜/g, "Ã‘")
    .replace(/ÃƒÅ“/g, "Ãœ")
    .replace(/Ã¡/g, "á")
    .replace(/Ã©/g, "é")
    .replace(/Ã­/g, "í")
    .replace(/Ã³/g, "ó")
    .replace(/Ãº/g, "ú")
    .replace(/Ã±/g, "ñ")
    .replace(/Ã¼/g, "ü")
    .replace(/Ã¨/g, "è")
    .replace(/Ã /g, "à")
    .replace(/Ã¬/g, "ì")
    .replace(/Ã²/g, "ò")
    .replace(/Ã¹/g, "ù")
    .replace(/Ã¢/g, "â")
    .replace(/Ãª/g, "ê")
    .replace(/Ã®/g, "î")
    .replace(/Ã´/g, "ô")
    .replace(/Ã»/g, "û")
    .replace(/Ã§/g, "ç")
    .replace(/ã¡/g, "á")
    .replace(/ã©/g, "é")
    .replace(/ã­/g, "í")
    .replace(/ã³/g, "ó")
    .replace(/ãº/g, "ú")
    .replace(/ã±/g, "ñ")
    .replace(/Ã/g, "Á")
    .replace(/Ã‰/g, "É")
    .replace(/Ã/g, "Í")
    .replace(/Ã“/g, "Ó")
    .replace(/Ãš/g, "Ú")
    .replace(/Ã‘/g, "Ñ")
    .replace(/Ãœ/g, "Ü")
    .replace(/Â·/g, "·")
    .replace(/Â¿/g, "¿")
    .replace(/Â¡/g, "¡")
    .replace(/Â²/g, "²")
    .replace(/Â³/g, "³")
    .replace(/Ã¢â‚¬â€œ/g, "-")
    .replace(/Ã¢â‚¬â€/g, "-")
    .replace(/Ã¢â‚¬Ëœ|Ã¢â‚¬â„¢/g, "'")
    .replace(/Ã¢â‚¬Å“|Ã¢â‚¬ï¿½/g, "\"")
    .replace(/â€¢/g, "•")
    .replace(/â€“/g, "–")
    .replace(/â€”/g, "—")
    .replace(/â€˜/g, "‘")
    .replace(/â€™/g, "’")
    .replace(/â€œ/g, "“")
    .replace(/â€/g, "”")
    .replace(/â€¦/g, "…")
    .replace(/Ã‚/g, "");
}

function normalizeText(value) {
  return repairMojibake(String(value || ""))
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const HISTORICAL_FORMATION_TYPES = new Set([
  "legal y pacifica",
  "independencia",
  "union",
  "disolucion de otro estado",
  "revolucion",
  "guerra civil"
]);

const POLITICAL_SYSTEM_OVERRIDES = {
  AFG: "Teocracia",
  ARE: "Monarquia constitucional",
  AUS: "Monarquia constitucional",
  AUT: "Parlamentarismo",
  BHS: "Monarquia constitucional",
  BHR: "Monarquia constitucional",
  BLZ: "Monarquia constitucional",
  BMU: "Monarquia constitucional",
  BTN: "Monarquia constitucional",
  CAN: "Monarquia constitucional",
  CAF: "Presidencialismo",
  CHE: "Parlamentarismo",
  COM: "Presidencialismo",
  CRI: "Presidencialismo",
  DJI: "Presidencialismo",
  DOM: "Presidencialismo",
  ERI: "Presidencialismo",
  ETH: "Parlamentarismo",
  FJI: "Parlamentarismo",
  FLK: "Monarquia constitucional",
  ATA: "Sistema del Tratado Antartico",
  FRA: "Semipresidencialismo",
  GHA: "Presidencialismo",
  GRL: "Monarquia constitucional",
  GIN: "Presidencialismo",
  GNB: "Semipresidencialismo",
  GNQ: "Presidencialismo",
  GUF: "Semipresidencialismo",
  HTI: "Semipresidencialismo",
  IRQ: "Parlamentarismo",
  JAM: "Monarquia constitucional",
  JOR: "Monarquia constitucional",
  KEN: "Presidencialismo",
  KHM: "Monarquia constitucional",
  KWT: "Monarquia constitucional",
  LBR: "Presidencialismo",
  LKA: "Semipresidencialismo",
  LSO: "Monarquia constitucional",
  MAR: "Monarquia constitucional",
  MEX: "Presidencialismo",
  MLI: "Semipresidencialismo",
  MOZ: "Presidencialismo",
  MRT: "Presidencialismo",
  MWI: "Presidencialismo",
  NAM: "Presidencialismo",
  NER: "Semipresidencialismo",
  NGA: "Presidencialismo",
  NCL: "Semipresidencialismo",
  NPL: "Parlamentarismo",
  PAK: "Parlamentarismo",
  PNG: "Parlamentarismo",
  PRY: "Presidencialismo",
  PRI: "Presidencialismo",
  PSE: "Semipresidencialismo",
  QAT: "Monarquia absoluta",
  SDN: "Presidencialismo",
  SLB: "Monarquia constitucional",
  SOM: "Parlamentarismo",
  SRB: "Parlamentarismo",
  SSD: "Presidencialismo",
  TCD: "Presidencialismo",
  TGO: "Presidencialismo",
  TWN: "Semipresidencialismo",
  TZA: "Presidencialismo",
  USA: "Presidencialismo",
  VUT: "Parlamentarismo",
  YEM: "Presidencialismo",
  ZAF: "Parlamentarismo",
  ZWE: "Presidencialismo"
};

function getPoliticalSystemCandidates(country) {
  const code = country.code || "";
  return [
    country.politics?.system,
    rawPoliticsSystems[code],
    rawHistorySystems[code]?.type
  ].filter(Boolean);
}

function normalizePoliticalSystem(country) {
  const code = country.code || "";
  if (POLITICAL_SYSTEM_OVERRIDES[code]) {
    return POLITICAL_SYSTEM_OVERRIDES[code];
  }

  for (const candidate of getPoliticalSystemCandidates(country)) {
    const system = normalizeText(candidate);
    if (!system || HISTORICAL_FORMATION_TYPES.has(system)) {
      continue;
    }

    if (system.includes("teocrat") || system.includes("estado islamico") || system.includes("republica islamica")) {
      return "Teocracia";
    }

    if (system.includes("semipresid")) {
      return "Semipresidencialismo";
    }

    if (system.includes("presidenc")) {
      return "Presidencialismo";
    }

    if (system.includes("monarquia absoluta")) {
      return "Monarquia absoluta";
    }

    if (
      system.includes("coprincipado") ||
      system.includes("monarquia constitucional") ||
      system.includes("monarquia parlamentaria") ||
      system.includes("monarquia federal") ||
      system === "monarquia"
    ) {
      return "Monarquia constitucional";
    }

    if (
      system.includes("directorial") ||
      system.includes("westminster") ||
      system.includes("parlament") ||
      system.includes("democracia parlamentaria")
    ) {
      return "Parlamentarismo";
    }

    if (
      system.includes("republica presidencial") ||
      system === "republica federal" ||
      system === "republica" ||
      system === "republica democratica" ||
      system === "democracia" ||
      system === "democracia representativa" ||
      system === "estado unitario" ||
      system === "federacion" ||
      system === "pais" ||
      system === "pais insular" ||
      system === "estado archipelagico" ||
      system.includes("socialista") ||
      system.includes("partido unico") ||
      system.includes("republica popular") ||
      system.includes("depend") ||
      system.includes("territorio") ||
      system.includes("ultramar")
    ) {
      return "Presidencialismo";
    }
  }

  return "Sin datos";
}

const HISTORY_TYPE_OVERRIDES = {
  BGD: "Independencia",
  BIH: "Guerra civil",
  BLR: "Disolucion de otro estado",
  ERI: "Guerra civil",
  EST: "Disolucion de otro estado",
  HRV: "Guerra civil",
  KGZ: "Disolucion de otro estado",
  KAZ: "Disolucion de otro estado",
  LVA: "Disolucion de otro estado",
  LTU: "Disolucion de otro estado",
  MKD: "Disolucion de otro estado",
  MDA: "Disolucion de otro estado",
  RUS: "Disolucion de otro estado",
  SSD: "Independencia",
  SVN: "Guerra civil",
  TJK: "Disolucion de otro estado",
  TKM: "Disolucion de otro estado",
  UKR: "Disolucion de otro estado",
  UZB: "Disolucion de otro estado",
  USA: "Independencia"
};

function normalizeHistoryType(country) {
  const code = country.code || "";
  if (HISTORY_TYPE_OVERRIDES[code]) {
    return HISTORY_TYPE_OVERRIDES[code];
  }

  const current = normalizeText(country.history?.type);
  if (!current) {
    return "Sin datos";
  }

  if (current !== "legal y pacifica") {
    return translateHistoryText(country.history.type);
  }

  const origin = normalizeText(country.history?.origin);
  if (
    /britan|frances|espan|portugues|neerland|holand|belga|danes|ottoman|otomano|mandato|protectorado|colonia|territorio frances|territorio britanico|raj/.test(origin)
  ) {
    return "Independencia";
  }

  if (/union sovietica|sovietic|yugoslav|checoslova|imperio ruso|republica popular hungara|republica socialista|popular de albania/.test(origin)) {
    return "Disolucion de otro estado";
  }

  if (/federacion de las indias occidentales|mancomunidad|commonwealth realm|basutolandia|bechuanalandia|costa de oro britanica/.test(origin)) {
    return "Independencia";
  }

  return "Legal y pacifica";
}

function escapeHtml(value) {
  return repairMojibake(String(value || ""))
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function levenshteinDistance(a, b) {
  const left = normalizeText(a);
  const right = normalizeText(b);

  if (!left.length) {
    return right.length;
  }

  if (!right.length) {
    return left.length;
  }

  const matrix = Array.from({ length: left.length + 1 }, () => []);

  for (let i = 0; i <= left.length; i += 1) {
    matrix[i][0] = i;
  }

  for (let j = 0; j <= right.length; j += 1) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= left.length; i += 1) {
    for (let j = 1; j <= right.length; j += 1) {
      const cost = left[i - 1] === right[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  return matrix[left.length][right.length];
}

function getSearchScore(query, candidate) {
  const normalizedQuery = normalizeText(query);
  const normalizedCandidate = normalizeText(candidate);

  if (!normalizedQuery || !normalizedCandidate) {
    return Number.POSITIVE_INFINITY;
  }

  if (normalizedCandidate === normalizedQuery) {
    return 0;
  }

  if (normalizedCandidate.startsWith(normalizedQuery)) {
    return 1;
  }

  if (getInitialism(normalizedCandidate) === normalizedQuery) {
    return 1.5;
  }

  const queryTokens = normalizedQuery.split(" ");
  const candidateTokens = normalizedCandidate.split(" ");

  if (queryTokens.every(token => candidateTokens.some(candidateToken => candidateToken.startsWith(token)))) {
    return 2;
  }

  if (queryTokens.every(token => normalizedCandidate.includes(token))) {
    return 2.5;
  }

  if (normalizedCandidate.includes(normalizedQuery)) {
    return 3;
  }

  const distance = levenshteinDistance(normalizedQuery, normalizedCandidate);
  const threshold = normalizedQuery.length <= 5 ? 1 : 2;
  if (distance <= threshold) {
    return 4 + distance;
  }

  const tokenDistances = queryTokens.map(token => {
    const tokenThreshold = token.length <= 4 ? 1 : 2;
    const best = candidateTokens.reduce((minDistance, candidateToken) =>
      Math.min(minDistance, levenshteinDistance(token, candidateToken)), Number.POSITIVE_INFINITY);
    return best <= tokenThreshold ? best : Number.POSITIVE_INFINITY;
  });

  return tokenDistances.every(Number.isFinite)
    ? 6 + tokenDistances.reduce((sum, value) => sum + value, 0)
    : Number.POSITIVE_INFINITY;
}

const TOP_CATEGORY_LABEL_REPLACEMENTS = new Map([
  ["ABCANZ Armies", "Ej\u00e9rcitos ABCANZ"],
  ["Air Force Interoperability Consejo", "Consejo de Interoperabilidad de Fuerzas A\u00e9reas"],
  ["ASEAN Regional Forum", "Foro Regional de la ASEAN"],
  ["Combined Communications-Electronics Board", "Junta Combinada de Comunicaciones y Electr\u00f3nica"],
  ["Multinational Joint Task Force", "Fuerza Multinacional Conjunta"],
  ["Commonwealth", "Mancomunidad de Naciones"],
  ["Francofonia", "Francofon\u00eda"],
  ["OIC", "OCI"],
  ["Alianza del Pacifico", "Alianza del Pac\u00edfico"],
  ["Tratado Antartico", "Tratado Ant\u00e1rtico"],
  ["Sistema del Tratado Antartico", "Sistema del Tratado Ant\u00e1rtico"],
  ["Organizaci\u00f3n de las Naciones Unidas (UN)", "Organizaci\u00f3n de las Naciones Unidas (ONU)"],
  ["Organizaci\u00f3n de los Estados Americanos (OAS)", "Organizaci\u00f3n de los Estados Americanos (OEA)"],
  ["Organizaci\u00f3n de Pa\u00edses Exportadores de Petr\u00f3leo (OPEC)", "Organizaci\u00f3n de Pa\u00edses Exportadores de Petr\u00f3leo (OPEP)"],
  ["Fondo Monetario Internacional (IMF)", "Fondo Monetario Internacional (FMI)"],
  ["Uni\u00f3n Africana (AU)", "Uni\u00f3n Africana (UA)"],
  ["Organizaci\u00f3n Mundial de Aduanas (WCO)", "Organizaci\u00f3n Mundial de Aduanas (OMA)"],
  ["Banco Internacional de Reconstrucci\u00f3n y Fomento (IBRD)", "Banco Internacional de Reconstrucci\u00f3n y Fomento (BIRF)"],
  ["Uni\u00f3n Internacional de Telecomunicaciones (ITU)", "Uni\u00f3n Internacional de Telecomunicaciones (UIT)"],
  ["Organizaci\u00f3n Meteorol\u00f3gica Mundial (WMO)", "Organizaci\u00f3n Meteorol\u00f3gica Mundial (OMM)"],
  ["Organizaci\u00f3n para la Prohibici\u00f3n de Armas Qu\u00edmicas (OPCW)", "Organizaci\u00f3n para la Prohibici\u00f3n de Armas Qu\u00edmicas (OPAQ)"],
  ["Tratado de No Proliferaci\u00f3n Nuclear (NPT)", "Tratado de No Proliferaci\u00f3n Nuclear (TNP)"],
  ["Centro Internacional de Arreglo de Diferencias Relativas a Inversiones (ICSID)", "Centro Internacional de Arreglo de Diferencias Relativas a Inversiones (CIADI)"],
  ["Organizaci\u00f3n Hidrogr\u00e1fica Internacional (IHO)", "Organizaci\u00f3n Hidrogr\u00e1fica Internacional (OHI)"],
  ["Organizaci\u00f3n Internacional de Protecci\u00f3n Civil (ICDO)", "Organizaci\u00f3n Internacional de Protecci\u00f3n Civil (OIPC)"],
  ["Organizaci\u00f3n para la Cooperaci\u00f3n Isl\u00e1mica (OIC)", "Organizaci\u00f3n para la Cooperaci\u00f3n Isl\u00e1mica (OCI)"],
  ["Banco Asi\u00e1tico de Desarrollo (ADB)", "Banco Asi\u00e1tico de Desarrollo (BAsD)"],
  ["Grupo de abastecedores nucleares (NSG)", "Grupo de abastecedores nucleares (GSN)"],
  ["Consejo de Europa (CoE)", "Consejo de Europa (CdE)"],
  ["Organizaci\u00f3n para la Cooperaci\u00f3n y el Desarrollo Econ\u00f3mico (OECD)", "Organizaci\u00f3n para la Cooperaci\u00f3n y el Desarrollo Econ\u00f3mico (OCDE)"],
  ["R\u00e9gimen de Control de Tecnolog\u00eda Misil\u00edstica (MTCR)", "R\u00e9gimen de Control de Tecnolog\u00eda Misil\u00edstica (RCTM)"],
  ["OTAN (NATO)", "OTAN"],
  ["UNESCO (UNESCO)", "UNESCO"]
].map(([source, target]) => [normalizeText(source), target]));

const NON_POLITICAL_SYSTEM_TOP_LABELS = new Set([
  "legal y pacifica",
  "independencia",
  "union",
  "disolucion de otro estado",
  "revolucion",
  "guerra civil",
  "tratado internacional"
]);

const POLITICAL_SYSTEM_TOP_REPLACEMENTS = new Map([
  ["monarquia constitucional", "Monarqu\u00eda constitucional"],
  ["monarquia parlamentaria", "Monarqu\u00eda constitucional"],
  ["monarquia absoluta", "Monarqu\u00eda absoluta"],
  ["parlamentarismo", "Parlamentarismo"],
  ["sistema westminster", "Parlamentarismo"],
  ["republica parlamentaria", "Rep\u00fablica parlamentaria"],
  ["presidencialismo", "Presidencialismo"],
  ["republica presidencialista", "Rep\u00fablica presidencialista"],
  ["semipresidencialismo", "Semipresidencialismo"],
  ["republica semipresidencialista", "Rep\u00fablica semipresidencialista"],
  ["republica federal", "Rep\u00fablica federal"],
  ["republica federal presidencialista", "Rep\u00fablica federal presidencialista"],
  ["pais", "Estado soberano"],
  ["republica", "Rep\u00fablica"],
  ["estado soberano", "Estado soberano"],
  ["territorio no incorporado de estados unidos", "Territorio no incorporado de Estados Unidos"],
  ["territorio britanico de ultramar", "Territorio brit\u00e1nico de ultramar"],
  ["territorio frances de ultramar", "Territorio franc\u00e9s de ultramar"],
  ["departamento y region de ultramar de francia", "Departamento y regi\u00f3n de ultramar de Francia"],
  ["sistema del tratado antartico", "Sistema del Tratado Ant\u00e1rtico"]
]);

function normalizeCategoryLabel(value) {
  const label = String(value || "Sin datos")
    .replace(/\s+/g, " ")
    .trim();
  return TOP_CATEGORY_LABEL_REPLACEMENTS.get(normalizeText(label)) || label;
}

function normalizePoliticalSystemCategory(value) {
  const label = normalizeCategoryLabel(value);
  const normalized = normalizeText(label);
  if (!normalized || label === "Sin datos") {
    return "Sin datos";
  }
  if (NON_POLITICAL_SYSTEM_TOP_LABELS.has(normalized)) {
    return "Estado soberano";
  }
  return POLITICAL_SYSTEM_TOP_REPLACEMENTS.get(normalized) || label;
}

function uniqueNormalizedList(items) {
  return (items || []).filter(Boolean).filter((item, index, list) =>
    index === list.findIndex(other => normalizeText(other) === normalizeText(item))
  );
}

function uniqueBy(items, getKey) {
  const list = Array.isArray(items) ? items : [];
  const keyFn = typeof getKey === "function" ? getKey : (item => item);
  const seen = new Set();
  return list.filter(item => {
    if (!item) {
      return false;
    }
    const key = keyFn(item);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function invalidateCountryDerivedCaches() {
  countriesDataRevision += 1;
  countryValuesCache = null;
  countryEntriesCache = null;
  rankingCache.clear();
  warParticipationCountCache.clear();
  advancedRankingCache.invalidate();
  searchResultCache.clear();
  compareDataCache.clear();
  quizQuestionBank = [];
  countryStyleCache.clear();
  lastStyleRefreshSignature = "";
}

function getCountryValues() {
  if (!countryValuesCache) {
    countryValuesCache = Object.values(countriesData);
  }
  return countryValuesCache;
}

function getCountryEntries() {
  if (!countryEntriesCache) {
    countryEntriesCache = Object.entries(countriesData);
  }
  return countryEntriesCache;
}

function getCachedRanking(key, buildFn) {
  const cacheKey = `${key}:${countriesDataRevision}:${currentLanguage}`;
  if (!rankingCache.has(cacheKey)) {
    rankingCache.set(cacheKey, buildFn());
  }
  return rankingCache.get(cacheKey);
}

function yieldToMainThread(priority = "background") {
  return new Promise(resolve => {
    if (typeof scheduler !== "undefined" && typeof scheduler.postTask === "function") {
      scheduler.postTask(resolve, { priority });
      return;
    }
    setTimeout(resolve, 0);
  });
}

function scheduleWhenGlobeIsQuiet(task, {
  delay = 0,
  quietFor = isMobileLayout() ? 7000 : 4500,
  timeout = isMobileLayout() ? 90000 : 60000
} = {}) {
  if (typeof bootScheduler.scheduleWhenQuiet !== "function") {
    console.warn("GeoRisk: scheduler no disponible; se omite el trabajo opcional.");
    return () => {};
  }
  return bootScheduler.scheduleWhenQuiet(task, {
    delay,
    quietFor,
    timeout,
    isQuiet: () => !document.body.classList.contains("globe-loading")
      && !isCameraNavigating && !autoRotation.hasActivePointers()
      && Date.now() - lastInteractionAt >= quietFor,
    isVisible: () => document.visibilityState !== "hidden"
  });
}

function compactNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "Sin datos";
  }

  return runtimeNumberFormats.compact?.(Number(value)) ?? new Intl.NumberFormat("es-AR", {
    notation: "compact",
    maximumFractionDigits: 1
  }).format(Number(value));
}

function getInitialism(value) {
  return normalizeText(value)
    .split(" ")
    .filter(Boolean)
    .map(token => token[0])
    .join("");
}

function t(key) {
  return UI_STRINGS[currentLanguage]?.[key] || UI_STRINGS.es[key] || key;
}

function renderList(items) {
  if (!items || !items.length) {
    return "<p>Sin datos</p>";
  }

  return `<ul>${items.map(item => `<li>${escapeHtml(repairMojibake(item))}</li>`).join("")}</ul>`;
}

function renderCountryActionList(countries, detailBuilder = null) {
  const uniqueCountries = uniqueBy(countries || [], country => getRankedCountryCode(country) || country?.name)
    .filter(Boolean)
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "es"));
  if (!uniqueCountries.length) {
    return "<p>Sin datos</p>";
  }

  return `<ul class="country-action-list">${uniqueCountries.map(country => {
    const code = getRankedCountryCode(country);
    const detail = typeof detailBuilder === "function" ? detailBuilder(country) : "";
    if (!code) {
      return `<li>${escapeHtml(country.name || t("noData"))}${detail ? ` <small>${escapeHtml(detail)}</small>` : ""}</li>`;
    }
    return `
      <li>
        <button type="button" data-open-country="${escapeHtml(code)}">
          <span>${getFlagEmoji(code)} ${escapeHtml(country.name || code)}</span>
          ${detail ? `<small>${escapeHtml(detail)}</small>` : ""}
        </button>
      </li>
    `;
  }).join("")}</ul>`;
}

function isMobileLayout() {
  return mobileMediaQuery.matches;
}

function closeMobileHubPanels() {
  ["compare-hub-panel", "quiz-hub-panel", "news-hub-panel"].forEach(id => {
    const panel = document.getElementById(id);
    if (panel) {
      panel.open = false;
    }
  });
}

function closeMobileMoreMenu() {
  const menu = document.getElementById("mobile-more-menu");
  if (menu) {
    menu.hidden = true;
  }
  document.body.classList.remove("mobile-more-open");
}

function syncMobilePanelControlState() {
  const leftButton = document.getElementById("toggle-left-panel");
  const toolsButton = document.getElementById("toggle-tools-panel");
  const countryButton = document.getElementById("toggle-country-panel");
  const moreButton = document.getElementById("toggle-more-panel");
  const countryModal = document.getElementById("country-modal");
  const moreMenu = document.getElementById("mobile-more-menu");
  const hasSelectedCountry = Boolean(
    currentPanelState?.type === "country" &&
    currentPanelState?.code &&
    countriesData[currentPanelState.code]
  );

  leftButton?.setAttribute("aria-expanded", String(document.body.classList.contains("mobile-left-open")));
  toolsButton?.setAttribute("aria-expanded", String(document.body.classList.contains("mobile-tools-open")));
  moreButton?.setAttribute("aria-expanded", String(Boolean(moreMenu && !moreMenu.hidden)));
  if (countryButton) {
    countryButton.disabled = !hasSelectedCountry;
    countryButton.setAttribute("aria-disabled", String(!hasSelectedCountry));
    countryButton.setAttribute("aria-expanded", String(hasSelectedCountry && Boolean(countryModal && !countryModal.hidden)));
    countryButton.title = hasSelectedCountry
      ? (currentLanguage === "en" ? "Open selected country profile" : "Abrir ficha del pais seleccionado")
      : (currentLanguage === "en" ? "Select a country on the map first" : "Primero selecciona un pais en el mapa");
  }
}

function closeMobilePanels() {
  document.body.classList.remove("mobile-left-open", "mobile-country-open", "mobile-tools-open");
  closeMobileMoreMenu();

  const toolbar = document.getElementById("map-toolbar");
  if (toolbar && isMobileLayout()) {
    toolbar.open = false;
  }
  const rankingsPanel = document.getElementById("rankings-panel");
  if (rankingsPanel && isMobileLayout()) {
    rankingsPanel.open = false;
  }
  syncMobilePanelControlState();
}

function openMobilePanel(panel) {
  if (!isMobileLayout()) {
    return;
  }

  closeMobileHubPanels();
  closeMobileMoreMenu();
  document.body.classList.remove("mobile-left-open", "mobile-country-open", "mobile-tools-open");

  if (panel === "left") {
    document.body.classList.add("mobile-left-open");
    const rankingsPanel = document.getElementById("rankings-panel");
    if (rankingsPanel) {
      rankingsPanel.open = true;
    }
  } else if (panel === "tools") {
    document.body.classList.add("mobile-tools-open");
    const toolbar = document.getElementById("map-toolbar");
    if (toolbar) {
      toolbar.open = true;
    }
  } else {
    document.body.classList.add("mobile-country-open");
  }
  syncMobilePanelControlState();
}

function toggleMobileMoreMenu() {
  if (!isMobileLayout()) {
    return;
  }

  const menu = document.getElementById("mobile-more-menu");
  if (!menu) {
    return;
  }

  const shouldOpen = menu.hidden;
  closeMobilePanels();
  closeMobileHubPanels();
  menu.hidden = !shouldOpen;
  document.body.classList.toggle("mobile-more-open", shouldOpen);
  syncMobilePanelControlState();
}

function toggleMobilePanel(panel) {
  if (!isMobileLayout()) {
    return;
  }

  const className =
    panel === "left"
      ? "mobile-left-open"
      : panel === "tools"
        ? "mobile-tools-open"
        : "mobile-country-open";
  const isOpen = document.body.classList.contains(className);
  closeMobilePanels();

  if (!isOpen) {
    openMobilePanel(panel);
  }
}

function onMapInteractionStart(event) {
  if (event?.originalEvent?.target?.closest?.("#mobile-panel-controls, #mobile-more-menu")) {
    return;
  }
  if (isMobileLayout()) {
    closeMobilePanels();
  }
}

function translateContinentName(continent) {
  const labels = {
    America: "America",
    Europe: "Europa",
    Asia: "Asia",
    Africa: "Africa",
    Oceania: "Oceania",
    Antarctica: "Antartida",
    Unknown: "Desconocido"
  };

  return labels[continent] || continent || "Sin datos";
}

function profileRegion(code) {
  const iso2ByCode = {
    ARG: "AR", AUS: "AU", AUT: "AT", BEL: "BE", BGR: "BG", BHS: "BS", BLR: "BY", BLZ: "BZ",
    BMU: "BM", BOL: "BO", BRA: "BR", CAN: "CA", CHE: "CH", CHL: "CL", CHN: "CN", CIV: "CI",
    CMR: "CM", COD: "CD", COG: "CG", COL: "CO", CRI: "CR", CUB: "CU", CYP: "CY", CZE: "CZ",
    DEU: "DE", DJI: "DJ", DNK: "DK", DOM: "DO", DZA: "DZ", EGY: "EG", ESP: "ES", ETH: "ET",
    FIN: "FI", FJI: "FJ", FRA: "FR", GAB: "GA", GBR: "GB", GEO: "GE", GHA: "GH", GIN: "GN",
    GMB: "GM", GNB: "GW", GNQ: "GQ", GRC: "GR", GRL: "GL", GTM: "GT", GUF: "GF", HRV: "HR",
    HUN: "HU", IDN: "ID", IND: "IN", IRL: "IE", IRN: "IR", IRQ: "IQ", ISL: "IS", ISR: "IL",
    ITA: "IT", JPN: "JP", KAZ: "KZ", KEN: "KE", KGZ: "KG", KHM: "KH", KOR: "KR", KWT: "KW",
    LAO: "LA", LBN: "LB", LBR: "LR", LKA: "LK", LSO: "LS", LUX: "LU", LVA: "LV", MAR: "MA",
    MDA: "MD", MDG: "MG", MEX: "MX", MKD: "MK", MLI: "ML", MMR: "MM", MNE: "ME", MNG: "MN",
    MOZ: "MZ", MRT: "MR", MWI: "MW", MYS: "MY", NAM: "NA", NCL: "NC", NER: "NE", NGA: "NG",
    NLD: "NL", NOR: "NO", NPL: "NP", NZL: "NZ", PAK: "PK", PHL: "PH", PNG: "PG", POL: "PL",
    PRT: "PT", PRK: "KP", PSE: "PS", QAT: "QA", ROU: "RO", RUS: "RU", SAU: "SA", SDN: "SD",
    SEN: "SN", SLB: "SB", SOM: "SO", SRB: "RS", SSD: "SS", SWE: "SE", SVK: "SK", SVN: "SI",
    SYR: "SY", TCD: "TD", TGO: "TG", THA: "TH", TLS: "TL", TUN: "TN", TUR: "TR", TWN: "TW",
    TZA: "TZ", UGA: "UG", UKR: "UA", URY: "UY", USA: "US", VNM: "VN", VUT: "VU", YEM: "YE",
    ZAF: "ZA", ZMB: "ZM", ZWE: "ZW", ARE: "AE", ATA: "AQ", FLK: "FK", PRI: "PR", "CS-KM": "XK",
    AFG: "AF", AGO: "AO", ALB: "AL", AND: "AD", ARM: "AM", ATF: "TF", AZE: "AZ", BDI: "BI",
    BEN: "BJ", BFA: "BF", BGD: "BD", BHR: "BH", BIH: "BA", BRN: "BN", BTN: "BT", BWA: "BW",
    CAF: "CF", COM: "KM", ECU: "EC", ERI: "ER", ESH: "EH", EST: "EE", GUY: "GY", HND: "HN",
    HTI: "HT", JAM: "JM", JOR: "JO", LBY: "LY", LTU: "LT", MLT: "MT", NIC: "NI", OMN: "OM",
    PAN: "PA", PER: "PE", PRY: "PY", RWA: "RW", SGP: "SG", SLE: "SL", SLV: "SV", SUR: "SR",
    SWZ: "SZ", TJK: "TJ", TKM: "TM", TTO: "TT", UZB: "UZ", VEN: "VE"
  };

  if (!code) {
    return "MAP";
  }

  if (code === "-99") {
    return "ðŸ´";
  }

  return (iso2ByCode[code] || "").toUpperCase();
}

function getFlagEmoji(code) {
  const normalized = profileRegion(code);
  if (!/^[A-Z]{2}$/.test(normalized)) {
    return "ðŸ³ï¸";
  }

  return String.fromCodePoint(
    ...[...normalized].map(char => 127397 + char.charCodeAt(0))
  );
}

function renderFlagVisual(code, label, className = "country-flag", assetSrc = "") {
  const emoji = getFlagEmoji(code);
  const resolvedSrc = assetSrc || (SYMBOL_IMAGE_CODES.has(code) ? `./assets/flags/${code}.svg` : "");
  if (resolvedSrc) {
    return `
      <span class="${className}" role="img" aria-label="${escapeHtml(label || code)}">
        <img class="flag-image" src="${escapeHtml(resolvedSrc)}" alt="" aria-hidden="true">
        <span class="flag-fallback" hidden>${emoji}</span>
      </span>
      `;
  }

  return `
    <span class="${className}" role="img" aria-label="${escapeHtml(label || code)}">
      <span class="flag-fallback">${emoji}</span>
    </span>
  `;
}

function renderCoatVisual(code, label, assetSrc = "") {
  const resolvedSrc = assetSrc || (COAT_IMAGE_CODES.has(code) ? `./assets/coats/${code}.svg` : "");
  if (!resolvedSrc) {
    const initials = String(code || "?").slice(0, 3).toUpperCase();
    const svg = encodeURIComponent(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 84 96">
        <path d="M42 4 74 18v26c0 23-13 37-32 48C23 81 10 67 10 44V18L42 4z" fill="#15304f" stroke="#4da3ff" stroke-width="4"/>
        <text x="42" y="54" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="24" font-weight="700" fill="#eef5ff">${initials}</text>
      </svg>
    `);
    return `
      <div class="coat-visual">
        <img class="coat-image" src="data:image/svg+xml;charset=UTF-8,${svg}" alt="${escapeHtml(label || code)}">
      </div>
    `;
  }

  return `
    <div class="coat-visual">
      <img class="coat-image" src="${escapeHtml(resolvedSrc)}" alt="${escapeHtml(label || code)}">
    </div>
  `;
}

function getCountrySymbolAssets(country, code) {
  const assets = country?.general?.symbols?.assets || {};
  return {
    flagSrc: assets.flagPath || (SYMBOL_IMAGE_CODES.has(code) ? `./assets/flags/${code}.svg` : ""),
    coatSrc: assets.coatPath || (COAT_IMAGE_CODES.has(code) ? `./assets/coats/${code}.svg` : "")
  };
}

function renderSymbolShowcase(country, code) {
  const symbols = country?.general?.symbols || {};
  const { flagSrc, coatSrc } = getCountrySymbolAssets(country, code);
  const flagDescription = symbols.flagDescription || (currentLanguage === "en" ? "No structured description" : "Sin descripcion estructurada");
  const coatDescription = symbols.coatOfArms || (currentLanguage === "en" ? "No structured description" : "Sin descripcion estructurada");

  return `
    <div class="symbol-showcase">
      <article class="symbol-card">
        <div class="symbol-card-asset">${renderFlagVisual(code, `${country?.name || code} bandera`, "country-flag country-flag-large", flagSrc)}</div>
        <div class="symbol-card-copy">
          <span class="symbol-card-label">${currentLanguage === "en" ? "Flag" : "Bandera"}</span>
          <strong class="symbol-card-title">${flagSrc ? (currentLanguage === "en" ? "Local asset available" : "Activo local disponible") : (currentLanguage === "en" ? "Fallback active" : "Fallback activo")}</strong>
          <p>${escapeHtml(flagDescription)}</p>
        </div>
      </article>
      <article class="symbol-card">
        <div class="symbol-card-asset">${renderCoatVisual(code, `${country?.name || code} escudo`, coatSrc)}</div>
        <div class="symbol-card-copy">
          <span class="symbol-card-label">${currentLanguage === "en" ? "Coat of arms" : "Escudo"}</span>
          <strong class="symbol-card-title">${coatSrc ? (currentLanguage === "en" ? "Local asset available" : "Activo local disponible") : (currentLanguage === "en" ? "Generated fallback" : "Fallback generado")}</strong>
          <p>${escapeHtml(coatDescription)}</p>
        </div>
      </article>
    </div>
  `;
}

function getMiniMetricRatio(value, ceiling) {
  if (!Number.isFinite(value) || !Number.isFinite(ceiling) || ceiling <= 0) {
    return 0;
  }
  return Math.max(6, Math.min(100, Math.round((value / ceiling) * 100)));
}

function renderMiniMetrics(items = [], emptyLabel = "") {
  const validItems = items.filter(item => {
    if (!item) return false;
    const value = String(item.value || "").trim();
    return Boolean(value && normalizeText(value) !== normalizeText(t("noData")));
  });
  if (!validItems.length) {
    return `<p class="empty-state-note">${escapeHtml(emptyLabel || (currentLanguage === "en" ? "No structured metrics yet." : "Todavia no hay metricas estructuradas para esta seccion."))}</p>`;
  }

  return `
    <div class="mini-metric-grid">
      ${validItems.map(item => `
        <div class="mini-metric-card">
          <div class="mini-metric-head">
            <span class="mini-metric-label">${escapeHtml(item.label)}</span>
            <strong class="mini-metric-value">${escapeHtml(item.value)}</strong>
          </div>
          <div class="mini-metric-bar" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, item.ratio || 0))}%"></span></div>
          ${item.secondary ? `<span class="mini-metric-secondary">${escapeHtml(item.secondary)}</span>` : ""}
        </div>
      `).join("")}
    </div>
  `;
}

function renderEconomyMiniMetrics(country) {
  const economy = country?.economy || {};
  const exportsCount = Array.isArray(economy.exports) ? economy.exports.length : 0;
  const industriesCount = Array.isArray(economy.industries) ? economy.industries.length : 0;
  const inflationValue = Number(economy.inflation);
  return renderMiniMetrics([
    {
      label: currentLanguage === "en" ? "GDP" : "PBI",
      value: economy.gdp ? `US$ ${formatNumber(Math.round(economy.gdp))}` : t("noData"),
      secondary: currentLanguage === "en" ? "Relative global scale" : "Escala relativa global",
      ratio: getMiniMetricRatio(economy.gdp || 0, 25000000000000)
    },
    {
      label: t("gdpPerCapita"),
      value: economy.gdpPerCapita ? `US$ ${formatNumber(Math.round(economy.gdpPerCapita))}` : t("noData"),
      secondary: currentLanguage === "en" ? "Approx. prosperity" : "Prosperidad aproximada",
      ratio: getMiniMetricRatio(economy.gdpPerCapita || 0, 90000)
    },
    {
      label: currentLanguage === "en" ? "Export breadth" : "Diversidad exportadora",
      value: formatNumber(exportsCount),
      secondary: currentLanguage === "en" ? "Tracked export groups" : "Rubros exportadores relevados",
      ratio: getMiniMetricRatio(exportsCount, 18)
    },
    {
      label: t("inflation"),
      value: formatInflation(economy.inflation),
      secondary: currentLanguage === "en" ? "Lower pressure is better" : "Menor presion es mejor",
      ratio: Number.isFinite(inflationValue) ? Math.max(6, Math.min(100, 100 - Math.min(100, inflationValue))) : 0
    },
    {
      label: currentLanguage === "en" ? "Industry breadth" : "Diversidad industrial",
      value: formatNumber(industriesCount),
      secondary: currentLanguage === "en" ? "Tracked industry groups" : "Rubros industriales relevados",
      ratio: getMiniMetricRatio(industriesCount, 18)
    }
  ], currentLanguage === "en" ? "No economic mini metrics available." : "No hay mini metricas economicas disponibles.");
}

function toDisplayTitleCase(value) {
  return String(value || "")
    .toLocaleLowerCase("es")
    .replace(/(^|[\s\-/'(])([\p{L}])/gu, (match, prefix, letter) => `${prefix}${letter.toLocaleUpperCase("es")}`);
}

function normalizeCityDisplayName(value) {
  let name = String(value || "").replace(/\s+/g, " ").trim();
  if (!name) {
    return "";
  }

  const lettersOnly = name.replace(/[^\p{L}]/gu, "");
  if (lettersOnly && lettersOnly === lettersOnly.toUpperCase()) {
    name = toDisplayTitleCase(name);
  }

  name = name
    .replace(/\bD\.?\s*C\.?\b/g, "D.C.")
    .replace(/\bCuidad\b/g, "Ciudad");

  return name;
}

function getCityDedupKey(value) {
  return normalizeText(String(value || "").replace(/\s*\([^)]*\)\s*$/u, "").trim());
}

function translateCapitalRole(role) {
  const normalized = normalizeText(role);
  const labels = {
    nacional: currentLanguage === "en" ? "national capital" : "capital nacional",
    constitucional: currentLanguage === "en" ? "constitutional capital" : "capital constitucional",
    administrativa: currentLanguage === "en" ? "administrative capital" : "capital administrativa",
    ejecutiva: currentLanguage === "en" ? "executive seat" : "sede ejecutiva",
    legislativa: currentLanguage === "en" ? "legislative seat" : "sede legislativa",
    judicial: currentLanguage === "en" ? "judicial seat" : "sede judicial",
    "ejecutiva y legislativa": currentLanguage === "en" ? "executive and legislative seat" : "sede ejecutiva y legislativa",
    reclamada: currentLanguage === "en" ? "claimed capital" : "capital reclamada"
  };

  return labels[normalized] || role || (currentLanguage === "en" ? "capital" : "capital");
}

function renderCapitalProfiles(general) {
  const capitals = Array.isArray(general?.capitals) && general.capitals.length
    ? general.capitals
    : general?.capital?.name
      ? [{ role: "nacional", name: general.capital.name, population: general.capital.population || null }]
      : [];

  if (!capitals.length) {
    return `<p>${t("noData")}</p>`;
  }

  return renderList(
    capitals.map(capital => {
      const roleLabel = translateCapitalRole(capital.role);
      const populationText = capital.population ? ` · ${formatNumber(Math.round(capital.population))} hab.` : "";
      return `${normalizeCityDisplayName(capital.name)} (${roleLabel})${populationText}`;
    })
  );
}

function renderLanguages(general) {
  const languages = Array.isArray(general?.languages) ? general.languages.filter(Boolean) : [];
  return languages.length ? renderList(languages) : `<p>${t("noData")}</p>`;
}

function renderSubdivisionSummary(general) {
  const subdivisions = general?.subdivisions;
  if (!subdivisions?.type) {
    return t("noData");
  }

  const parts = [subdivisions.type];
  if (subdivisions.count) {
    parts.push(currentLanguage === "en" ? `${formatNumber(subdivisions.count)} units` : `${formatNumber(subdivisions.count)} unidades`);
  }
  if (subdivisions.notes) {
    parts.push(subdivisions.notes);
  }
  return escapeHtml(parts.join(" · "));
}

function renderCities(general) {
  const capital = general?.capital;
  const cities = Array.isArray(general?.cities) ? general.cities : [];
  const cityEntries = [];
  const populationTotal = general?.population || 0;

  if (capital?.name) {
    const capitalName = normalizeCityDisplayName(capital.name);
    cityEntries.push({
      name: capitalName,
      population: capital.population || null
    });
  }

  [...cities]
    .forEach(city => {
      const name = normalizeCityDisplayName(city?.name);
      if (!name) {
        return;
      }

      cityEntries.push({
        name,
        population: city.population || null
      });
    });

  const dedupedCities = cityEntries
    .filter((city, index, list) =>
      index === list.findIndex(item => getCityDedupKey(item.name) === getCityDedupKey(city.name))
    )
    .sort((a, b) => (b.population || 0) - (a.population || 0))
    .map(city => {
      const ratio = populationTotal && city.population
        ? (city.population / populationTotal) * 100
        : 0;
      const percentage = ratio > 0 && ratio <= 100
        ? ` - ${formatPercentage(ratio)}`
        : "";
      return `${city.name}${city.population ? ` (${formatNumber(Math.round(city.population))} hab.${percentage})` : ""}`;
    });

  return renderList(dedupedCities);
}

function getCountryOverviewStats(country) {
  const show = (value, unit = "") => Number.isFinite(value) && value >= 0
    ? `${unit}${formatNumber(Math.round(value))}` : t("noData");
  return [
    { label: t("population"), value: show(country.general?.population) },
    { label: currentLanguage === "en" ? "Nominal GDP" : "PBI nominal", value: show(country.economy?.gdp, "US$ ") },
    {
      label: t("gdpPerCapita"),
      value: show(country.economy?.gdpPerCapita, "US$ ")
    },
    {
      label: currentLanguage === "en" ? "Organizations" : "Organizaciones",
      value: formatNumber(getCountryOrganizationCount(country))
    },
    {
      label: currentLanguage === "en" ? "Conflicts" : "Conflictos",
      value: formatNumber(getCountryWarParticipationCount(country))
    },
    {
      label: currentLanguage === "en" ? "Rivals" : "Rivales",
      value: formatNumber(getCountryRivalCount(country))
    },
    {
      label: currentLanguage === "en" ? "Religion groups" : "Grupos religiosos",
      value: formatNumber(getCountryReligionDiversity(country))
    }
  ];
}

function renderOrganizations(organizations) {
  if (!organizations || !organizations.length) {
    return "<p>Sin datos estructurados.</p>";
  }

  const deduped = organizations
    .filter(Boolean)
    .filter(
      (org, index, list) =>
        index ===
        list.findIndex(
          item =>
            normalizeText(item.name || item) === normalizeText(org.name || org) &&
            (item.startYear || null) === (org.startYear || null) &&
            (item.endYear || null) === (org.endYear || null)
        )
    )
    .sort((a, b) => {
      const yearA = a.startYear ?? Number.MAX_SAFE_INTEGER;
      const yearB = b.startYear ?? Number.MAX_SAFE_INTEGER;
      if (yearA !== yearB) {
        return yearA - yearB;
      }
      return String(a.name || a).localeCompare(String(b.name || b), "es");
    });

  return renderList(deduped
    .map(org => {
      if (typeof org === "string") {
        return org;
      }

      const abbreviation = org.abbreviation ? ` (${org.abbreviation})` : " (sigla no disponible)";
      const start = ` - año de ingreso: ${org.startYear || "sin dato"}`;
      const end = org.endYear ? ` - año de salida: ${org.endYear}` : " - actualidad";
      return `${org.name}${abbreviation}${start}${end}`;
    }));
}

function renderRivals(rivals) {
  const historical = (rivals || []).filter(rival => (rival.type || "historico") !== "actual");
  const current = (rivals || []).filter(rival => rival.type === "actual");

  return `
    <p><b>Historicos:</b></p>
    ${renderList(historical.map(rival => rival.name || rival))}
    <p><b>Actuales:</b></p>
    ${renderList(current.map(rival => rival.name || rival))}
  `;
}

function renderReligion(religion) {
  const composition = getReligionCompositionForDisplay(religion);
  const summaryLabel = getReligionSummaryLabel(religion);
  const summary = summaryLabel ? `<p><b>Religion principal:</b> ${escapeHtml(summaryLabel)}</p>` : "";

  if (!summary && !composition.length) {
    return "<p>Sin datos estructurados.</p>";
  }

  const compositionList = composition.length
    ? `<p><b>Composicion religiosa:</b></p><ul>${composition
        .sort((a, b) => (b.percentage || 0) - (a.percentage || 0))
        .map(item => {
          const population = religion?.populationBase || religion?.countryPopulation || 0;
          const nominal = population && item.percentage
            ? `${formatNumber(Math.round(population * (item.percentage / 100)))} - `
            : "";
          return `<li>${escapeHtml(item.name)}: ${nominal}${item.estimated ? "~" : ""}${escapeHtml(item.percentage)}%</li>`;
        })
        .join("")}</ul>`
    : "";

  return `${summary}${compositionList}`;
}

function renderReligionMiniMetrics(religion) {
  const composition = getReligionCompositionForDisplay(religion)
    .sort((a, b) => (b.percentage || 0) - (a.percentage || 0))
    .slice(0, 4);

  return renderMiniMetrics(
    composition.map(item => ({
      label: item.name,
      value: `${item.estimated ? "~" : ""}${formatPercentage(item.percentage || 0)}`,
      secondary: item.estimated
        ? (currentLanguage === "en" ? "Estimated share" : "Participacion estimada")
        : (currentLanguage === "en" ? "Reported share" : "Participacion reportada"),
      ratio: Math.max(6, Math.min(100, Math.round(item.percentage || 0)))
    })),
    currentLanguage === "en" ? "No religious composition available." : "No hay composicion religiosa disponible."
  );
}

function getProfileConflictCount(country, conflictGroups = [], conflictCountOverride = null) {
  const override = Number(conflictCountOverride);
  if (Number.isFinite(override) && override >= 0) {
    return override;
  }
  if (Array.isArray(conflictGroups) && conflictGroups.length) {
    return conflictGroups.length;
  }
  return getConflictsSinceFormation(country).length;
}

function getCountryCurationTodoItems(country, conflictGroups = [], conflictCountOverride = null) {
  const quality = country?.metadata?.quality || {};
  const sectionStatus = quality.sectionStatus || {};
  const missingFields = Array.isArray(quality.missingFields) ? quality.missingFields : [];
  const estimatedFields = Array.isArray(quality.estimatedFields) ? quality.estimatedFields : [];
  const conflictCount = getProfileConflictCount(country, conflictGroups, conflictCountOverride);
  const provisionalHierarchyCount = (country?.military?.conflicts || [])
    .filter(conflict => hasProvisionalConflictHierarchy(conflict) && !getConflictParentName(conflict))
    .length;
  const weakSections = Object.entries(sectionStatus)
    .filter(([, status]) => !["curated", "confirmed"].includes(String(status || "").toLowerCase()))
    .map(([section, status]) => `${section}: ${status || "pendiente"}`);
  const items = [];

  if (missingFields.length) {
    items.push(`${currentLanguage === "en" ? "Missing fields" : "Campos faltantes"}: ${missingFields.slice(0, 6).join(", ")}`);
  }
  if (estimatedFields.length) {
    items.push(`${currentLanguage === "en" ? "Estimated fields to verify" : "Campos estimados por verificar"}: ${estimatedFields.slice(0, 5).join(", ")}`);
  }
  if (weakSections.length) {
    items.push(`${currentLanguage === "en" ? "Weak sections" : "Secciones flojas"}: ${weakSections.slice(0, 4).join(", ")}`);
  }
  if (!conflictCount) {
    items.push(currentLanguage === "en" ? "Military history needs curated conflicts." : "Historia militar necesita conflictos curados.");
  }
  if (provisionalHierarchyCount) {
    items.push(currentLanguage === "en"
      ? `${provisionalHierarchyCount} conflict hierarchies still need a verified parent war.`
      : `${provisionalHierarchyCount} jerarquias de conflicto todavia necesitan una guerra padre verificada.`);
  }
  if (!Array.isArray(country?.religion?.composition) || country.religion.composition.length < 2) {
    items.push(currentLanguage === "en" ? "Religious composition needs more denominations." : "Composicion religiosa necesita mas denominaciones.");
  }
  if (!Array.isArray(country?.general?.cities) || country.general.cities.length < 3) {
    items.push(currentLanguage === "en" ? "Urban hierarchy needs more highlighted cities." : "Jerarquia urbana necesita mas ciudades destacadas.");
  }
  if (!getCountryOrganizationCount(country)) {
    items.push(currentLanguage === "en" ? "International organizations need review." : "Organizaciones internacionales necesitan revision.");
  }

  return [...new Set(items)].slice(0, 6);
}

function getCountryCurationActions(country, conflictGroups = [], conflictCountOverride = null) {
  const quality = country?.metadata?.quality || {};
  const missingFields = new Set(Array.isArray(quality.missingFields) ? quality.missingFields : []);
  const estimatedFields = new Set(Array.isArray(quality.estimatedFields) ? quality.estimatedFields : []);
  const sectionStatus = quality.sectionStatus || {};
  const conflictCount = getProfileConflictCount(country, conflictGroups, conflictCountOverride);
  const provisionalHierarchyCount = (country?.military?.conflicts || [])
    .filter(conflict => hasProvisionalConflictHierarchy(conflict) && !getConflictParentName(conflict))
    .length;
  const actions = [
    {
      section: currentLanguage === "en" ? "General" : "General",
      action: currentLanguage === "en" ? "Verify official names, languages, capitals and urban hierarchy." : "Verificar nombres oficiales, idiomas, capitales y jerarquia urbana.",
      weak: missingFields.has("general") || estimatedFields.has("general") || !country?.general?.officialName || !Array.isArray(country?.general?.cities) || country.general.cities.length < 3
    },
    {
      section: currentLanguage === "en" ? "Conflicts" : "Conflictos",
      action: currentLanguage === "en" ? "Add parent war, sides, outcome and casualties for weak conflicts." : "Agregar guerra padre, bandos, resultado y bajas en conflictos flojos.",
      weak: !conflictCount || provisionalHierarchyCount > 0 || sectionStatus.military !== "curated"
    },
    {
      section: currentLanguage === "en" ? "Relations" : "Relaciones",
      action: currentLanguage === "en" ? "Review allies, rivals, disputes and bloc membership." : "Revisar aliados, rivales, disputas y pertenencia a bloques.",
      weak: !Object.values(country?.politics?.relations || {}).some(value => Array.isArray(value) ? value.length : Boolean(value))
    },
    {
      section: currentLanguage === "en" ? "Religion" : "Religion",
      action: currentLanguage === "en" ? "Split major religion into denominations where possible." : "Separar religion mayoritaria en denominaciones cuando sea posible.",
      weak: !Array.isArray(country?.religion?.composition) || country.religion.composition.length < 2
    },
    {
      section: currentLanguage === "en" ? "Sources" : "Fuentes",
      action: currentLanguage === "en" ? "Attach provenance and mark curated, estimated or missing data." : "Agregar procedencia y marcar dato curado, estimado o faltante.",
      weak: !Object.keys(country?.metadata?.provenance || {}).length || (quality.score || 0) < 80
    }
  ];

  return actions.filter(item => item.weak).slice(0, 5);
}

function getTimelineCentury(year) {
  if (!year) {
    return null;
  }
  if (year < 0) {
    return currentLanguage === "en" ? "Ancient" : "Antiguo";
  }
  const century = Math.floor((Number(year) - 1) / 100) + 1;
  return currentLanguage === "en" ? `${century}th c.` : `Siglo ${century}`;
}

function formatHistoricalYear(value) {
  const year = Number(value);
  if (!Number.isFinite(year)) {
    return "";
  }
  if (year < 0) {
    return currentLanguage === "en" ? `${Math.abs(year)} BCE` : `${Math.abs(year)} a. C.`;
  }
  return String(year);
}

function getTimelineIntensity(event) {
  const explicit = normalizeText(event.intensity || "");
  if (explicit) {
    return explicit;
  }

  const category = normalizeText(event.categoryKey || "");
  if (["formation", "conflict", "revolution", "annexation", "secession"].includes(category)) {
    return "alta";
  }
  if (["constitution", "coup", "treaty"].includes(category)) {
    return "media";
  }
  return "baja";
}

function getTimelineIntensityLabel(value) {
  const labels = {
    alta: currentLanguage === "en" ? "High impact" : "Alto impacto",
    media: currentLanguage === "en" ? "Medium impact" : "Impacto medio",
    baja: currentLanguage === "en" ? "Low impact" : "Impacto acotado"
  };
  return labels[normalizeText(value)] || value;
}

function getTimelineIntensityWeight(value) {
  const weights = { alta: 3, media: 2, baja: 1 };
  return weights[normalizeText(value)] || 0;
}

function getTimelineRelevance(event) {
  const explicit = normalizeText(event.relevance || "");
  if (explicit) {
    return explicit;
  }

  const category = normalizeText(event.categoryKey || "");
  const intensity = normalizeText(event.intensity || getTimelineIntensity(event));

  if (["formation", "conflict", "annexation", "secession"].includes(category)) {
    return "alta";
  }
  if (["constitution", "coup"].includes(category)) {
    return intensity === "alta" ? "alta" : "media";
  }
  if (["treaty", "system", "organization"].includes(category)) {
    return intensity === "alta" ? "media" : "baja";
  }
  return intensity === "alta" ? "media" : "baja";
}

function getTimelineRelevanceLabel(value) {
  const labels = {
    alta: currentLanguage === "en" ? "Core milestone" : "Hito central",
    media: currentLanguage === "en" ? "Relevant milestone" : "Hito relevante",
    baja: currentLanguage === "en" ? "Context milestone" : "Hito contextual"
  };
  return labels[normalizeText(value)] || value;
}

function getTimelineCategoryLabel(key, fallback = "") {
  const labels = {
    formation: currentLanguage === "en" ? "Formation" : "Formacion",
    organization: currentLanguage === "en" ? "Organization" : "Organizacion",
    economy: currentLanguage === "en" ? "Economy" : "Economia",
    conflict: currentLanguage === "en" ? "Conflict" : "Conflicto",
    system: currentLanguage === "en" ? "System" : "Sistema",
    constitution: currentLanguage === "en" ? "Constitution" : "Constitucion",
    treaty: currentLanguage === "en" ? "Treaty" : "Tratado",
    coup: currentLanguage === "en" ? "Coup" : "Golpe",
    secession: currentLanguage === "en" ? "Secession" : "Secesion",
    annexation: currentLanguage === "en" ? "Annexation" : "Anexion"
  };
  return labels[key] || fallback || (currentLanguage === "en" ? "Event" : "Evento");
}

function getTimelineCategoryAccent(key) {
  const accents = {
    formation: "#67b8ff",
    organization: "#7fe7c4",
    economy: "#a3e635",
    conflict: "#ff7d7d",
    system: "#ffd166",
    constitution: "#c084fc",
    treaty: "#8ecae6",
    coup: "#f59e0b",
    secession: "#fb7185",
    annexation: "#ef4444"
  };
  return accents[key] || "#67b8ff";
}

function getTimelineDetailContent(item, contextLabel = "") {
  let override;
  for (const key of [item.reference, item.text]) {
    override = curatedTimelineDetailOverrides[key] || TIMELINE_DETAIL_OVERRIDES[key];
    if (!override && typeof key === "string") {
      const unaccented = key.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      override = curatedTimelineDetailOverrides[unaccented] || TIMELINE_DETAIL_OVERRIDES[unaccented];
    }
    if (override) break;
  }
  override ||= {};
  return {
    title: override.title || item.reference || item.text,
    year: formatHistoricalYear(item.year),
    category: getTimelineCategoryLabel(item.categoryKey, item.category),
    century: getTimelineCentury(item.year),
    intensity: getTimelineIntensityLabel(item.intensity || getTimelineIntensity(item)),
    relevance: getTimelineRelevanceLabel(item.relevance || getTimelineRelevance(item)),
    region: item.contextLabel || contextLabel || "",
    detail: override.detail || item.text,
    significance: override.significance || (currentLanguage === "en" ? "Contextual event within the selected timeline." : "Evento contextual dentro del timeline seleccionado."),
    reference: item.reference || item.text,
    references: item.references || [],
    relatedConflicts: item.relatedConflicts || [],
    query: item.reference || item.text
  };
}

function registerTimelineModal(item, contextLabel = "") {
  const key = `timeline-${timelineModalCounter += 1}`;
  timelineModalRegistry.set(key, { item, contextLabel });
  return key;
}

function openTimelineModal(key) {
  const modal = document.getElementById("timeline-modal");
  const body = document.getElementById("timeline-modal-body");
  const entry = timelineModalRegistry.get(key);
  if (!modal || !body || !entry) {
    return;
  }
  const detail = entry.item ? getTimelineDetailContent(entry.item, entry.contextLabel || "") : entry;

  body.innerHTML = `
    <h3 id="timeline-modal-title">${escapeHtml(detail.title)}</h3>
    <p class="conflict-modal-subtitle">${currentLanguage === "en" ? "Historical timeline event" : "Evento historico del timeline"}</p>
    <div class="country-overview-grid relation-overview-grid conflict-overview-grid">
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Year" : "Año"}</span><strong class="overview-value">${escapeHtml(String(detail.year || ""))}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Category" : "Categoria"}</span><strong class="overview-value">${escapeHtml(detail.category)}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Century" : "Siglo"}</span><strong class="overview-value">${escapeHtml(detail.century || "")}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Impact" : "Impacto"}</span><strong class="overview-value">${escapeHtml(detail.intensity)}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Relevance" : "Relevancia"}</span><strong class="overview-value">${escapeHtml(detail.relevance)}</strong></div>
    </div>
    ${detail.region ? `<div class="conflict-modal-section"><h4>${currentLanguage === "en" ? "Context" : "Contexto"}</h4><p>${escapeHtml(detail.region)}</p></div>` : ""}
    <div class="conflict-modal-section">
      <h4>${currentLanguage === "en" ? "What happened" : "Que ocurrio"}</h4>
      <p>${escapeHtml(detail.detail)}</p>
    </div>
    <div class="conflict-modal-section">
      <h4>${currentLanguage === "en" ? "Why it matters" : "Por que importa"}</h4>
      <p>${escapeHtml(detail.significance)}</p>
    </div>
    ${detail.relatedConflicts?.length ? `<div class="conflict-modal-section"><h4>${currentLanguage === "en" ? "Related conflicts" : "Conflictos relacionados"}</h4>${renderRelationChips(detail.relatedConflicts)}</div>` : ""}
    ${detail.references?.length ? `<div class="conflict-modal-section"><h4>${currentLanguage === "en" ? "References" : "Referencias"}</h4>${renderList(detail.references)}</div>` : ""}
    ${detail.query ? `<div class="conflict-modal-actions"><button type="button" class="panel-action-button" data-search-query="${escapeHtml(detail.query)}">${currentLanguage === "en" ? "Explore related entries" : "Explorar referencias relacionadas"}</button></div>` : ""}
  `;

  modal.hidden = false;
  syncModalOpenState();
}

function closeTimelineModal() {
  const modal = document.getElementById("timeline-modal");
  const body = document.getElementById("timeline-modal-body");
  if (!modal || modal.hidden) {
    return;
  }
  modal.hidden = true;
  syncModalOpenState();
  if (body) {
    body.innerHTML = "";
  }
}

const MODAL_IDS = ["country-modal", "compare-modal", "conflict-modal", "timeline-modal", "help-modal", "intro-modal", "product-modal"];
const MODAL_SHELL_IDS = ["map", "top-controls", "left-panel", "map-mode-toggle", "compare-hub-panel", "quiz-hub-panel", "news-hub-panel", "mobile-panel-controls"];
let activeModalElement = null;
let modalFocusReturnTarget = null;

function getModalDialog(modal) {
  return modal?.querySelector("[role='dialog']") || null;
}

function getModalFocusableElements(modal) {
  return [...(modal?.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])") || [])]
    .filter(element => !element.hidden && element.getAttribute("aria-hidden") !== "true" && element.getClientRects().length > 0);
}

function focusActiveModal(modal) {
  if (activeModalElement !== modal || modal.hidden) {
    return;
  }
  const initialTarget = modal.querySelector("[data-modal-initial-focus]")
    || modal.querySelector("button[id$='-modal-close']")
    || getModalDialog(modal);
  initialTarget?.focus({ preventScroll: true });
}

function syncModalOpenState() {
  const openModals = MODAL_IDS
    .map(id => document.getElementById(id))
    .filter(modal => modal && !modal.hidden);
  const activeModal = openModals[openModals.length - 1] || null;
  const hasOpenModal = Boolean(activeModal);

  document.body.classList.toggle("modal-open", hasOpenModal);

  MODAL_SHELL_IDS.forEach(id => {
    const element = document.getElementById(id);
    if (!element) {
      return;
    }
    element.toggleAttribute("inert", hasOpenModal);
    if (hasOpenModal) {
      element.setAttribute("aria-hidden", "true");
    } else {
      element.removeAttribute("aria-hidden");
    }
  });

  MODAL_IDS.forEach(id => {
    const modal = document.getElementById(id);
    if (modal) {
      modal.setAttribute("aria-hidden", modal === activeModal ? "false" : "true");
    }
  });

  if (activeModal === activeModalElement) {
    return;
  }

  if (activeModal && !activeModalElement) {
    const focusedElement = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const searchInput = document.getElementById("map-search-input");
    modalFocusReturnTarget = focusedElement?.closest("#search-suggestions")
      ? searchInput
      : (focusedElement && focusedElement !== document.body ? focusedElement : searchInput);
  }
  activeModalElement = activeModal;

  if (activeModal) {
    focusActiveModal(activeModal);
  } else {
    const returnTarget = modalFocusReturnTarget;
    modalFocusReturnTarget = null;
    if (returnTarget?.isConnected) {
      returnTarget.focus({ preventScroll: true });
    }
  }
}

function openCountryModal() {
  const modal = document.getElementById("country-modal");
  const dialog = document.querySelector("#country-modal .country-modal-dialog");
  if (!modal) {
    return;
  }
  closeMobileHubPanels();
  closeMobilePanels();
  modal.hidden = false;
  dialog?.scrollTo({ top: 0, behavior: "auto" });
  syncModalOpenState();
  syncMobilePanelControlState();
}

function closeCountryModal() {
  countryPanelRenderToken += 1;
  countryTradeRequest?.controller.abort();
  const modal = document.getElementById("country-modal");
  if (!modal || modal.hidden) {
    return;
  }
  modal.hidden = true;
  syncModalOpenState();
  syncMobilePanelControlState();
}

function getReligionSummaryLabel(religion) {
  const summary = String(religion?.summary || "").trim();
  return summary;
}

function getReligionCompositionForDisplay(religion) {
  const composition = Array.isArray(religion?.composition) ? religion.composition.filter(Boolean) : [];
  if (composition.length) {
    return composition;
  }

  const summary = String(religion?.summary || "").trim();
  if (!summary) {
    return [];
  }

  const parts = summary
    .split("/")
    .map(item => item.trim())
    .filter(Boolean);

  if (!parts.length) {
    return [{ name: summary, percentage: 100, estimated: true }];
  }

  const basePercentage = Math.floor((1000 / parts.length)) / 10;
  return parts.map((item, index) => ({
    name: item,
    percentage: index === parts.length - 1
      ? Number((100 - basePercentage * (parts.length - 1)).toFixed(1))
      : basePercentage,
    estimated: true
  }));
}

function translateHistoryText(value) {
  if (!value) {
    return "Sin datos";
  }

  const replacements = [
    [/constitutional monarchy/gi, "monarquia constitucional"],
    [/parliamentary monarchy/gi, "monarquia parlamentaria"],
    [/absolute monarchy/gi, "monarquia absoluta"],
    [/elective monarchy/gi, "monarquia electiva"],
    [/federal monarchy/gi, "monarquia federal"],
    [/federal republic/gi, "republica federal"],
    [/parliamentary republic/gi, "republica parlamentaria"],
    [/presidential republic/gi, "republica presidencialista"],
    [/semi-presidential republic/gi, "republica semipresidencialista"],
    [/constitutional republic/gi, "republica constitucional"],
    [/democratic republic/gi, "republica democratica"],
    [/republic/gi, "republica"],
    [/presidentialism/gi, "presidencialismo"],
    [/parliamentary system/gi, "sistema parlamentario"],
    [/unitary state/gi, "estado unitario"],
    [/federal state/gi, "estado federal"],
    [/sovereign state/gi, "estado soberano"],
    [/dependent territory/gi, "territorio dependiente"],
    [/country/gi, "pais"],
    [/state/gi, "estado"],
    [/empire/gi, "imperio"],
    [/kingdom/gi, "reino"],
    [/sultanate/gi, "sultanato"],
    [/colony/gi, "colonia"],
    [/commonwealth/gi, "mancomunidad"],
    [/union/gi, "union"],
    [/federation/gi, "federacion"],
    [/grand duchy/gi, "gran ducado"],
    [/duchy/gi, "ducado"]
  ];

  let translated = String(value);

  for (const [pattern, replacement] of replacements) {
    translated = translated.replace(pattern, replacement);
  }

  return translated;
}

function scrollCountrySectionIntoView(sectionId) {
  const dialog = document.querySelector("#country-modal .country-modal-dialog");
  const section = document.getElementById(sectionId);
  if (!dialog || !section) {
    return;
  }
  if (section.tagName?.toLowerCase() === "details") {
    section.open = true;
  }
  document.querySelectorAll("[data-country-nav]").forEach(button => {
    const active = button.dataset.countryNav === sectionId;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  const offset = Math.max(0, section.offsetTop - 90);
  dialog.scrollTo({ top: offset, behavior: "smooth" });
}

async function activateCountrySection(sectionId) {
  if (!sectionId || currentPanelState.type !== "country") {
    return;
  }
  const countryCode = currentPanelState.code;
  const isCurrentSection = () => currentPanelState.type === "country"
    && currentPanelState.code === countryCode
    && currentPanelState.countryActiveSection === sectionId
    && document.getElementById("country-modal")?.hidden === false;
  const loadedSections = new Set(currentPanelState.countryLoadedSections || ["country-section-general"]);
  loadedSections.add(sectionId);
  currentPanelState.countryLoadedSections = [...loadedSections];
  currentPanelState.countryActiveSection = sectionId;

  if (sectionId === "country-section-military") {
    await loadCountryConflictDetail(currentPanelState.code);
  }

  if (!isCurrentSection()) return;

  if (
    !deferredDataStatus.runtimeCuration
    && (sectionId === "country-section-history" || sectionId === "country-section-military")
  ) {
    await loadRuntimeCuration();
  }
  if (!isCurrentSection()) return;
  rerenderCurrentPanel();
  setTimeout(() => {
    if (isCurrentSection()) scrollCountrySectionIntoView(sectionId);
  }, 80);
}

function getConflictsSinceFormation(country) {
  const formationYear = country.history?.year;
  const conflicts = Array.isArray(country?.military?.conflicts)
    ? country.military.conflicts
    : (Array.isArray(country?.conflicts) ? country.conflicts : []);

  if (!formationYear) {
    return conflicts;
  }

  return conflicts.filter(conflict => {
    const conflictStartYear = extractConflictStartYear(conflict);

    if (!conflictStartYear) {
      return true;
    }

    return conflictStartYear >= formationYear;
  });
}

function translateConflictName(name) {
  let translated = cleanConflictName(name);

  for (const [pattern, replacement] of getConflictNameAliases()) {
    if (pattern.test(translated)) {
      return replacement;
    }
  }

  const replacements = [
    [/^\d{4}\s+/i, ""],
    [/^World War II$/i, "Segunda Guerra Mundial"],
    [/^World War I$/i, "Primera Guerra Mundial"],
    [/^Battle of /i, "Batalla de "],
    [/^Second Battle of /i, "Segunda batalla de "],
    [/^Third Battle of /i, "Tercera batalla de "],
    [/^First Battle of /i, "Primera batalla de "],
    [/^Fourth Battle of /i, "Cuarta batalla de "],
    [/^Action of /i, "Accion de "],
    [/^Actions of /i, "Acciones de "],
    [/^Raid off /i, "Incursion frente a "],
    [/^Raid on /i, "Incursion sobre "],
    [/^Raid in /i, "Incursion en "],
    [/^Offensive of /i, "Ofensiva de "],
    [/^Offensive in /i, "Ofensiva en "],
    [/^Counteroffensive of /i, "Contraofensiva de "],
    [/^Counteroffensive in /i, "Contraofensiva en "],
    [/^Clash of /i, "Enfrentamiento de "],
    [/^Clashes in /i, "Enfrentamientos en "],
    [/^Clashes of /i, "Enfrentamientos de "],
    [/^Struggle for /i, "Lucha por "],
    [/^Naval battle off /i, "Batalla naval de "],
    [/^Naval Battle of /i, "Batalla naval de "],
    [/^Siege of /i, "Sitio de "],
    [/^Operation /i, "Operacion "],
    [/^Campaign of /i, "Campana de "],
    [/^Campaign /i, "Campana "],
    [/^Front in /i, "Frente en "],
    [/^Front of /i, "Frente de "],
    [/^Invasion of /i, "Invasion de "],
    [/^War of /i, "Guerra de "],
    [/^War in /i, "Guerra en "],
    [/^War between /i, "Guerra entre "],
    [/^Civil war of /i, "Guerra civil de "],
    [/^Civil War of /i, "Guerra civil de "],
    [/^Front in the /i, "Frente en "],
    [/^Landing in /i, "Desembarco en "],
    [/^Capture of /i, "Captura de "],
    [/^Bombings in /i, "Bombardeos en "],
    [/^Bombing of /i, "Bombardeo de "],
    [/^Airstrikes? on /i, "Ataques aereos sobre "],
    [/^Airstrikes? in /i, "Ataques aereos en "],
    [/^Battle for /i, "Batalla por "],
    [/^Battle in /i, "Batalla en "],
    [/^Skirmish at /i, "Escaramuza de "],
    [/^Skirmish in /i, "Escaramuza en "],
    [/^Occupation of /i, "Ocupacion de "],
    [/^Liberation of /i, "Liberacion de "],
    [/^Expedition to /i, "Expedicion a "],
    [/^Expedition against /i, "Expedicion contra "],
    [/^Crisis in /i, "Crisis en "]
  ];

  for (const [pattern, replacement] of replacements) {
    translated = translated.replace(pattern, replacement);
  }

  translated = translated
    .replace(/\bthe\b/gi, "")
    .replace(/\bof\b/gi, "de")
    .replace(/\bin\b/gi, "en")
    .replace(/\boff\b/gi, "frente a")
    .replace(/\bfront\b/gi, "frente")
    .replace(/\bborder\b/gi, "fronterizo")
    .replace(/\bconflict\b/gi, "conflicto")
    .replace(/\bcivil war\b/gi, "guerra civil")
    .replace(/\bcampaign\b/gi, "campana")
    .replace(/\bbattle\b/gi, "batalla")
    .replace(/\bsiege\b/gi, "sitio")
    .replace(/\boffensive\b/gi, "ofensiva")
    .replace(/\bcounteroffensive\b/gi, "contraofensiva")
    .replace(/\boccupation\b/gi, "ocupacion")
    .replace(/\blanding\b/gi, "desembarco")
    .replace(/\bwar\b/gi, "guerra")
    .replace(/\band\b/gi, "y")
    .replace(/\bstrip\b/gi, "franja")
    .replace(/\bbank\b/gi, "banco")
    .replace(/\bwestern\b/gi, "occidental")
    .replace(/\beastern\b/gi, "oriental")
    .replace(/\bnorthern\b/gi, "norte")
    .replace(/\bsouthern\b/gi, "sur")
    .replace(/\bfirst\b/gi, "primera")
    .replace(/\bsecond\b/gi, "segunda")
    .replace(/\bthird\b/gi, "tercera")
    .replace(/\bfourth\b/gi, "cuarta")
    .replace(/\s+/g, " ")
    .trim();

  return translated.charAt(0).toUpperCase() + translated.slice(1);
}

function conflictDedupKey(conflict) {
  const canonicalName = normalizeText(conflict.name)
    .replace(/\bde las\b/g, "de")
    .replace(/\bde los\b/g, "de")
    .replace(/\bla\b/g, "")
    .replace(/\bel\b/g, "")
    .replace(/\blos\b/g, "")
    .replace(/\blas\b/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const endPart = conflict.ongoing ? "actualidad" : (conflict.endYear ?? conflict.startYear ?? "sin-fin");
  return `${canonicalName}|${conflict.startYear}|${endPart}`;
}

function formatConflictPeriod(conflict) {
  const rawYear = conflict?.startYear;
  const startYear = rawYear == null || String(rawYear).trim() === "" ? NaN : Number(rawYear);
  if (!Number.isFinite(startYear)) {
    return currentLanguage === "en" ? " (date pending)" : " (fecha pendiente)";
  }

  if (conflict.ongoing) {
    return ` (${formatHistoricalYear(startYear)}-actualidad)`;
  }

  const endYear = Number(conflict.endYear ?? startYear);

  if (!Number.isFinite(endYear) || endYear === startYear) {
    return ` (${formatHistoricalYear(startYear)})`;
  }

  return ` (${formatHistoricalYear(startYear)}-${formatHistoricalYear(endYear)})`;
}

function formatConflictTitle(conflict) {
  const name = String(conflict?.name || "").trim();
  const period = formatConflictPeriod(conflict);
  const normalize = value => value.replace(/[\u2013\u2014]/g, "-").replace(/\s+/g, " ").trim();
  return normalize(name).endsWith(normalize(period)) ? name : name + period;
}

function extractYearsFromText(value) {
  return [...new Set(
    [...String(value || "").matchAll(/\b(1[0-9]{3}|20[0-9]{2}|2100)\b/g)].map(match => Number(match[1]))
  )].sort((a, b) => a - b);
}

function extractConflictStartYear(conflict) {
  if (!conflict) {
    return null;
  }

  if (typeof conflict === "object" && conflict.startYear) {
    return Number(conflict.startYear);
  }

  return extractYearsFromText(typeof conflict === "object" ? conflict.name : conflict)[0] || null;
}

function extractConflictEndYear(conflict) {
  if (!conflict) {
    return null;
  }

  if (typeof conflict === "object" && conflict.endYear) {
    return Number(conflict.endYear);
  }

  const years = extractYearsFromText(typeof conflict === "object" ? conflict.name : conflict);
  return years.length > 1 ? years.at(-1) : null;
}

function cleanConflictName(name) {
  return String(name || "")
    .replace(/\s*\(([^)]*?\b\d{4}\b[^)]*?)\)\s*$/u, (_, suffix) => {
      const alias = suffix.match(/^([^,\d]+),\s*\d{4}\s*$/u);
      return alias ? ` (${alias[1].trim()})` : "";
    })
    .replace(/\s+(?:de|en)?\s*\d{4}(?:\s*[-â€“â€”]\s*\d{4})?\s*$/u, "")
    .replace(/\s*[-â€“â€”]\s*\d{4}(?:\s*[-â€“â€”]\s*\d{4})?\s*$/u, "")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeConflictForDisplay(conflict) {
  if (!conflict) {
    return null;
  }

  const rawName = conflict.name || conflict;
  const translatedName = translateConflictName(rawName);
  const detail = CONFLICT_DETAIL_OVERRIDES[translatedName] || CONFLICT_DETAIL_OVERRIDES[rawName] || {};
  const inferredChronologyStart = getConflictChronologySortYear(translatedName, detail);
  const startYear = extractConflictStartYear(conflict) || inferredChronologyStart;
  const parsedEndYear = extractConflictEndYear(conflict);
  const chronologyYears = (detail?.chronology || []).map(item => Number(item?.year)).filter(Number.isFinite);
  const inferredChronologyEnd = chronologyYears.length ? Math.max(...chronologyYears) : null;
  const endYear = conflict.ongoing ? null : (parsedEndYear ?? inferredChronologyEnd ?? startYear ?? null);
  const cleanedName = cleanConflictName(translatedName) || translatedName;

  if (!cleanedName) {
    return null;
  }

  return {
    name: cleanedName,
    startYear: startYear || null,
    endYear,
    ongoing: Boolean(conflict.ongoing),
    sourceName: rawName,
    declaredParent: typeof conflict === "object" ? (conflict.parent || conflict.war || "") : "",
    declaredCampaign: typeof conflict === "object" ? (conflict.campaign || "") : ""
  };
}

function sortConflicts(conflicts) {
  return [...conflicts].sort((a, b) => {
    const yearA = a.startYear ?? Number.MAX_SAFE_INTEGER;
    const yearB = b.startYear ?? Number.MAX_SAFE_INTEGER;

    if (yearA !== yearB) {
      return yearA - yearB;
    }

    const endA = a.endYear ?? yearA;
    const endB = b.endYear ?? yearB;

    if (endA !== endB) {
      return endA - endB;
    }

    return String(a.name || "").localeCompare(String(b.name || ""), "es");
  });
}

function isGenericConflictHierarchyLabel(value = "") {
  return /^(conflicto regional de|campana vinculada a conflicto regional de)\b/.test(normalizeText(value));
}

function hasProvisionalConflictHierarchy(conflict = {}) {
  return isGenericConflictHierarchyLabel(conflict?.declaredParent || conflict?.parent || conflict?.war || "")
    || isGenericConflictHierarchyLabel(conflict?.declaredCampaign || conflict?.campaign || "");
}

function getConflictHierarchyState(conflict = {}, detail = {}, parentName = "") {
  const hierarchyConfidence = normalizeText(detail?.hierarchyConfidence || conflict?.hierarchyConfidence || "");
  const explicitParent = detail?.parent || detail?.war || conflict?.parent || conflict?.war || "";
  const hierarchyVerified = Boolean(parentName)
    && !isGenericConflictHierarchyLabel(explicitParent)
    && hierarchyConfidence === "alta";
  const hierarchyProvisional = hasProvisionalConflictHierarchy(conflict) && !hierarchyVerified;
  return {
    hierarchyProvisional,
    hierarchySuggested: Boolean(parentName) && hierarchyProvisional,
    hierarchyVerified
  };
}

function getConflictParentName(conflict) {
  const conflictName = typeof conflict === "object" ? conflict?.name : conflict;
  const normalized = normalizeText(conflictName);
  const declaredParent = cleanConflictName(translateConflictName(conflict?.declaredParent || conflict?.parent || conflict?.war || ""));
  const normalizedDeclaredParent = normalizeText(declaredParent);
  const isGenericDeclaredParent = isGenericConflictHierarchyLabel(declaredParent);
  if (declaredParent && normalizedDeclaredParent !== normalized && !isGenericDeclaredParent) {
    return declaredParent;
  }

  const match = CONFLICT_PARENT_RULES.find(rule =>
    rule.matches.some(token => normalized.includes(normalizeText(token)))
  );
  if (match?.parent) {
    return match.parent;
  }

  if (/^batalla de |^primera batalla de |^segunda batalla de |^tercera batalla de |^sitio de |^desembarco de /i.test(conflictName)) {
    if (/\b(1940|1941|1942|1943|1944|1945)\b/.test(conflictName) || /normandia|francia|berlin|caen|brest|montecassino|guam|labuan|el alamein|gazala|midway|guadalcanal/i.test(conflictName)) {
      return "Segunda Guerra Mundial";
    }
    if (/\b(1914|1915|1916|1917|1918)\b/.test(conflictName) || /verdun|somme|marne|ypres|jutlandia|aisne|cambrai|arras/i.test(conflictName)) {
      return "Primera Guerra Mundial";
    }
  }

  return null;
}

function inferConflictType(conflict, detail = {}) {
  const explicit = normalizeText(detail.type || conflict?.type || "");
  if (explicit) {
    return explicit;
  }

  const normalized = normalizeText(conflict?.name || conflict || "");
  if (/batalla|siege|sitio|desembarco|raid|incursion|choque|enfrentamiento/.test(normalized)) {
    return "batalla o combate";
  }
  if (/campana|campaign|ofensiva|contraofensiva|frente/.test(normalized)) {
    return "campana militar";
  }
  if (normalized.includes("primera guerra mundial") || normalized.includes("segunda guerra mundial")) {
    return "guerra mundial";
  }
  if (/guerra civil|rebelion|levantamiento|intifada|insurgenc|separatista|crisis politica/.test(normalized)) {
    return "conflicto interno";
  }
  if (/ocupacion|intervencion|invasion/.test(normalized)) {
    return "intervencion u ocupacion";
  }
  return "guerra interestatal";
}

function inferConflictScope(conflict, detail = {}) {
  const explicit = normalizeText(detail.scope || detail.scale || conflict?.scope || conflict?.scale || "");
  if (explicit) {
    return explicit;
  }

  const normalized = normalizeText(conflict?.name || conflict || "");
  if (/batalla|sitio|desembarco|raid|incursion|choque/.test(normalized)) {
    return "subregional";
  }
  if (normalized.includes("guerra mundial")) {
    return "global";
  }
  if (/guerra civil|rebelion|levantamiento|intifada|insurgenc/.test(normalized)) {
    return "nacional";
  }
  return "regional";
}

function inferConflictRegion(conflict, detail = {}, countryName = "") {
  const explicit = detail.region || detail.normalizedRegion || conflict?.region || conflict?.normalizedRegion;
  if (explicit) {
    return explicit;
  }

  const normalized = normalizeText(conflict?.name || conflict || "");
  if (/malvinas|triple alianza|surinam|haiti|costarricense|chaco|pacifico|chapultepec|obligado/.test(normalized)) {
    return "America Latina y el Caribe";
  }
  if (/yom kippur|seis dias|gaza|iran|iraq|siria|afganistan|kargil|china|india|corea|vietnam|israel|palestin|jord[aá]n|arab/.test(normalized)) {
    return "Asia y Medio Oriente";
  }
  if (/mundial|verdun|somme|marne|ypres|kosovo|espanola|ucran|ardenas|midway|guadalcanal|alamein|gazala|jutlandia|normandia|stalingrado|kursk/.test(normalized)) {
    return "Europa";
  }
  if (/congo|kivu|sahara|sudan|etiop|eritrea|somali|darfur|ogaden|ruanda|uganda|burundi|libia/.test(normalized)) {
    return "Africa";
  }
  return countryName ? `${countryName} y su entorno regional` : "Region indeterminada";
}

function getConflictRegionFilterKey(region = "") {
  const normalized = normalizeText(region);
  if (!normalized) {
    return "otras";
  }
  if (/europa|balcanes|caucaso/.test(normalized)) {
    return "europa";
  }
  if (/asia|medio oriente|golfo|levante/.test(normalized)) {
    return "asia";
  }
  if (/africa/.test(normalized)) {
    return "africa";
  }
  if (/america|caribe/.test(normalized)) {
    return "america";
  }
  return "otras";
}

function inferConflictLevel(conflict, detail = {}, parentName = null) {
  const explicit = normalizeText(detail.level || "");
  if (explicit) {
    return explicit;
  }

  const normalized = normalizeText(`${conflict?.name || conflict || ""} ${detail.type || conflict?.type || ""}`);
  if (CONFLICT_CAMPAIGN_MARKERS.some(marker => marker === "frente" ? normalized.startsWith("frente ") : normalized.includes(marker))) {
    return "campaign";
  }
  if (/batalla|battle|sitio|siege|combate|asalto|raid|incursion|operacion|bombardeo|ataque|emboscada|desembarco|hundimiento/.test(normalized)) {
    return "battle";
  }
  if (!parentName) {
    return "war";
  }
  return "battle";
}

function getConflictLevelLabel(level) {
  const labels = {
    war: currentLanguage === "en" ? "War" : "Guerra",
    campaign: currentLanguage === "en" ? "Campaign" : "Campaña",
    battle: currentLanguage === "en" ? "Battle" : "Batalla"
  };
  return labels[level] || (currentLanguage === "en" ? "Conflict" : "Conflicto");
}

function inferConflictOutcomeKey(detail = {}) {
  const normalized = normalizeText(detail.outcome || "");
  if (!normalized) {
    return "other";
  }
  if (/curso|ongoing|sin resolver|parcialmente congelado/.test(normalized)) {
    return "ongoing";
  }
  if (/armistic|alto el fuego|cese del fuego/.test(normalized)) {
    return "ceasefire";
  }
  if (/independenc|secesion/.test(normalized)) {
    return "independence";
  }
  if (/victoria|derrota|liberacion|retirada|colapso|captura/.test(normalized)) {
    return "victory";
  }
  return "other";
}

function getConflictOutcomeLabel(key) {
  const labels = {
    victory: currentLanguage === "en" ? "Victory / defeat" : "Victoria / derrota",
    ceasefire: currentLanguage === "en" ? "Ceasefire / armistice" : "Armisticio / alto el fuego",
    independence: currentLanguage === "en" ? "Independence / secession" : "Independencia / secesion",
    ongoing: currentLanguage === "en" ? "Ongoing / unresolved" : "En curso / sin resolver",
    other: currentLanguage === "en" ? "Other outcome" : "Otro desenlace"
  };
  return labels[key] || labels.other;
}

function getConflictCountryRelationship(detail = {}, country = null) {
  if (!country || !Array.isArray(detail.participants)) {
    return null;
  }

  const namesToMatch = uniqueNormalizedList([
    country.name,
    country.general?.officialName,
    ...(country.general?.historicalNames || [])
  ]);

  const matchedSides = detail.participants.filter(side =>
    [...(side.members || []), ...(side.organizations || [])].some(member =>
      namesToMatch.some(name => normalizeText(member) === normalizeText(name))
    )
  );

  if (!matchedSides.length) {
    return null;
  }

  return {
    sideLabels: matchedSides.map(side => side.side).filter(Boolean),
    participants: matchedSides
  };
}

function getConflictTypeLabel(type) {
  const labels = {
    "guerra mundial": currentLanguage === "en" ? "World war" : "Guerra mundial",
    "guerra interestatal": currentLanguage === "en" ? "Interstate war" : "Guerra interestatal",
    "conflicto interno": currentLanguage === "en" ? "Internal conflict" : "Conflicto interno",
    "intervencion u ocupacion": currentLanguage === "en" ? "Intervention or occupation" : "Intervencion u ocupacion",
    "batalla o combate": currentLanguage === "en" ? "Battle or combat" : "Batalla o combate",
    "campana militar": currentLanguage === "en" ? "Military campaign" : "Campana militar",
    "guerra de independencia": currentLanguage === "en" ? "War of independence" : "Guerra de independencia",
    "conflicto fronterizo": currentLanguage === "en" ? "Border conflict" : "Conflicto fronterizo",
    levantamiento: currentLanguage === "en" ? "Uprising" : "Levantamiento",
    desembarco: currentLanguage === "en" ? "Landing operation" : "Desembarco",
    batalla: currentLanguage === "en" ? "Battle" : "Batalla",
    campana: currentLanguage === "en" ? "Campaign" : "Campana",
    "crisis politica": currentLanguage === "en" ? "Political crisis" : "Crisis politica",
    "escalada militar": currentLanguage === "en" ? "Military escalation" : "Escalada militar"
  };
  return labels[type] || type || (currentLanguage === "en" ? "Conflict" : "Conflicto");
}

function getConflictScopeLabel(scope) {
  const labels = {
    global: currentLanguage === "en" ? "Global" : "Global",
    mundial: currentLanguage === "en" ? "Global" : "Mundial",
    internacional: currentLanguage === "en" ? "International" : "Internacional",
    local: "Local",
    regional: currentLanguage === "en" ? "Regional" : "Regional",
    nacional: currentLanguage === "en" ? "Domestic" : "Nacional",
    subregional: currentLanguage === "en" ? "Subregional" : "Subregional"
  };
  return labels[scope] || scope || (currentLanguage === "en" ? "Regional" : "Regional");
}

function assignBattlesToCampaigns(campaigns, battles) {
  const remainingBattles = [];

  battles.forEach(battle => {
    const battleKey = normalizeText(battle.name);
    const match = campaigns.find(campaign => {
      const keywords = normalizeText(campaign.name)
        .split(/\s+/)
        .filter(token => token.length >= 4 && !CONFLICT_CAMPAIGN_MARKERS.includes(token));
      return keywords.some(token => battleKey.includes(token));
    });

    if (match) {
      match.battles = match.battles || [];
      match.battles.push(battle);
      return;
    }

    remainingBattles.push(battle);
  });

  return {
    campaigns,
    battles: remainingBattles
  };
}

function buildConflictGroups(conflicts) {
  const cleanedConflicts = sortConflicts(uniqueBy(conflicts.map(normalizeConflictForDisplay), conflictDedupKey));

  const groupedWars = new Map();
  const firstByName = new Map();
  for (const item of cleanedConflicts) {
    const key = normalizeText(item.name);
    if (!firstByName.has(key)) firstByName.set(key, item);
  }
  const standalone = [];

  cleanedConflicts.forEach(conflict => {
    const parentName = getConflictParentName(conflict);
    if (!parentName) {
      const detail = CONFLICT_DETAIL_OVERRIDES[conflict.name] || {};
      const hierarchy = getConflictHierarchyState(conflict, detail, parentName);
      standalone.push({
        ...conflict,
        level: inferConflictLevel(conflict, detail, null),
        hierarchyProvisional: hierarchy.hierarchyProvisional,
        campaigns: [],
        battles: []
      });
      return;
    }

    const parentKey = normalizeText(parentName);
    let group = groupedWars.get(parentKey);
    if (!group) {
      const warConflict = firstByName.get(parentKey) || {
        name: parentName,
        startYear: conflict.startYear,
        endYear: conflict.endYear,
        ongoing: false
      };
      group = { ...warConflict, level: "war", campaigns: [], battles: [] };
      groupedWars.set(parentKey, group);
    }

    if (normalizeText(conflict.name) !== parentKey) {
      const detail = CONFLICT_DETAIL_OVERRIDES[conflict.name] || {};
      const level = inferConflictLevel(conflict, detail, parentName);
      const hierarchy = getConflictHierarchyState(conflict, detail, parentName);
      const enriched = {
        ...conflict,
        level,
        battles: [],
        parentName,
        hierarchyProvisional: hierarchy.hierarchyProvisional
      };
      if (level === "campaign") {
        group.campaigns.push(enriched);
      } else {
        group.battles.push(enriched);
      }
    }
  });

  const merged = sortConflicts([
    ...groupedWars.values(),
    ...standalone.filter(conflict => !groupedWars.has(normalizeText(conflict.name)))
  ]);

  return merged.map(group => {
    const sortedCampaigns = sortConflicts(group.campaigns || []).map(campaign => ({ ...campaign, battles: [] }));
    const assignment = assignBattlesToCampaigns(sortedCampaigns, sortConflicts(group.battles || []));
    return {
      ...group,
      campaigns: assignment.campaigns.map(campaign => ({
        ...campaign,
        battles: sortConflicts(campaign.battles || [])
      })),
      battles: assignment.battles
    };
  });
}

function matchesConflictFilter(group, filter) {
  if (filter === "all") {
    return true;
  }

  const detail = CONFLICT_DETAIL_OVERRIDES[group.name] || {};
  const type = inferConflictType(group, detail);
  const scope = inferConflictScope(group, detail);
  const regionKey = getConflictRegionFilterKey(inferConflictRegion(group, detail));
  const outcomeKey = inferConflictOutcomeKey(detail);
  const sideLabels = (detail.participants || []).map(side => normalizeText(side.side));

  if (filter === "ongoing") return Boolean(group.ongoing || outcomeKey === "ongoing");
  if (filter === "historical") return !group.ongoing && outcomeKey !== "ongoing";
  if (filter === "global") return scope === "global";
  if (filter === "regional") return scope === "regional";
  if (filter === "internal") return type === "conflicto interno";
  if (filter === "interstate") return type === "guerra interestatal" || type === "intervencion u ocupacion";
  if (filter.startsWith("region:")) return regionKey === filter.split(":")[1];
  if (filter.startsWith("outcome:")) return outcomeKey === filter.split(":")[1];
  if (filter.startsWith("side:")) return sideLabels.some(side => side.includes(filter.split(":")[1]));

  return true;
}

function getConflictFilterState() {
  return {
    primary: currentPanelState.conflictFilter || "all",
    region: currentPanelState.conflictRegion || "all",
    outcome: currentPanelState.conflictOutcome || "all",
    side: currentPanelState.conflictSide || "all"
  };
}

function filterConflictGroups(groups, filters = "all") {
  const normalizedFilters = typeof filters === "string" ? { primary: filters } : (filters || {});
  return groups.filter(group =>
    matchesConflictFilter(group, normalizedFilters.primary || "all")
    && matchesConflictFilter(group, normalizedFilters.region || "all")
    && matchesConflictFilter(group, normalizedFilters.outcome || "all")
    && matchesConflictFilter(group, normalizedFilters.side || "all")
  );
}

function renderConflictFilters(groups) {
  const activeFilters = currentPanelState.type === "country"
    ? getConflictFilterState()
    : { primary: "all", region: "all", outcome: "all", side: "all" };
  const filteredCount = filterConflictGroups(groups, activeFilters).length;

  const primaryOptions = [
    { key: "all", label: currentLanguage === "en" ? "All" : "Todos" },
    { key: "ongoing", label: currentLanguage === "en" ? "Ongoing" : "Vigentes" },
    { key: "historical", label: currentLanguage === "en" ? "Historical" : "Historicos" },
    { key: "interstate", label: currentLanguage === "en" ? "Interstate" : "Interestatales" },
    { key: "internal", label: currentLanguage === "en" ? "Internal" : "Internos" },
    { key: "regional", label: currentLanguage === "en" ? "Regional" : "Regionales" },
    { key: "global", label: currentLanguage === "en" ? "Global" : "Globales" }
  ].filter(option => option.key === "all" || filterConflictGroups(groups, { primary: option.key }).length > 0);

  const regionOptions = [
    { key: "all", label: currentLanguage === "en" ? "Any region" : "Cualquier region" },
    ...uniqueBy(groups.map(group => {
      const detail = CONFLICT_DETAIL_OVERRIDES[group.name] || {};
      const key = getConflictRegionFilterKey(inferConflictRegion(group, detail));
      const labelMap = {
        europa: "Europa",
        asia: currentLanguage === "en" ? "Asia / Middle East" : "Asia / Medio Oriente",
        africa: "Africa",
        america: currentLanguage === "en" ? "America / Caribbean" : "America / Caribe",
        otras: currentLanguage === "en" ? "Other regions" : "Otras regiones"
      };
      return { key: `region:${key}`, label: labelMap[key] || key };
    }), item => item.key)
  ];

  const outcomeOptions = [
    { key: "all", label: currentLanguage === "en" ? "Any outcome" : "Cualquier desenlace" },
    ...uniqueBy(groups.map(group => {
      const key = inferConflictOutcomeKey(CONFLICT_DETAIL_OVERRIDES[group.name] || {});
      return { key: `outcome:${key}`, label: getConflictOutcomeLabel(key) };
    }), item => item.key)
  ];

  const sideOptions = [
    { key: "all", label: currentLanguage === "en" ? "Any side" : "Cualquier bando" },
    ...uniqueBy(
      groups.flatMap(group =>
        (CONFLICT_DETAIL_OVERRIDES[group.name]?.participants || []).map(side => ({
          key: `side:${normalizeText(side.side)}`,
          label: side.side
        }))
      ),
      item => item.key
    )
  ].slice(0, 12);

  const renderRow = (options, activeKey, attr) => `
    <div class="timeline-filters conflict-filters${attr !== "data-conflict-filter" ? " timeline-filters-secondary" : ""}">
      ${options.map(option => `
        <button
          type="button"
          class="timeline-filter${option.key === activeKey ? " is-active" : ""}"
          ${attr}="${escapeHtml(option.key)}"
        >${escapeHtml(option.label)}</button>
      `).join("")}
    </div>
  `;

  return [
    renderRow(primaryOptions, activeFilters.primary, "data-conflict-filter"),
    renderRow(regionOptions, activeFilters.region, "data-conflict-region"),
    renderRow(outcomeOptions, activeFilters.outcome, "data-conflict-outcome"),
    renderRow(sideOptions, activeFilters.side, "data-conflict-side"),
    `<p class="compare-note">${currentLanguage === "en" ? "Visible conflicts" : "Conflictos visibles"}: ${formatNumber(filteredCount)} / ${formatNumber(groups.length)}</p>`
  ].join("");
}

function renderConflictOverview(groups, country) {
  const wars = groups.filter(group => group.level === "war").length;
  const battles = groups.reduce((sum, group) =>
    sum
    + (group.level === "battle" ? 1 : 0)
    + (group.battles?.length || 0)
    + (group.campaigns || []).reduce((campaignSum, campaign) => campaignSum + (campaign.battles?.length || 0), 0), 0);
  const ongoing = groups.filter(group => group.ongoing).length;
  const global = groups.filter(group => group.level === "war" && inferConflictScope(group, CONFLICT_DETAIL_OVERRIDES[group.name] || {}) === "global").length;
  const regional = groups.filter(group => group.level === "war" && inferConflictScope(group, CONFLICT_DETAIL_OVERRIDES[group.name] || {}) === "regional").length;
  const latestConflict = groups
    .slice()
    .sort((a, b) => Number(b.startYear || b.endYear || 0) - Number(a.startYear || a.endYear || 0))[0];

  return `
      <div class="country-overview-grid relation-overview-grid conflict-overview-grid">
        <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Wars" : "Guerras"}</span><strong class="overview-value">${formatNumber(wars)}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Battles" : "Batallas"}</span><strong class="overview-value">${formatNumber(battles)}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Ongoing" : "Vigentes"}</span><strong class="overview-value">${formatNumber(ongoing)}</strong></div>
        <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Global wars" : "Guerras globales"}</span><strong class="overview-value">${formatNumber(global)}</strong></div>
        <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Regional wars" : "Guerras regionales"}</span><strong class="overview-value">${formatNumber(regional)}</strong></div>
      </div>
      <p class="data-source-note"><b>${currentLanguage === "en" ? "Regional focus" : "Foco regional"}:</b> ${escapeHtml(translateContinentName(country?.continent || "Unknown"))}</p>
      ${latestConflict ? `<p class="data-source-note"><b>${currentLanguage === "en" ? "Most linked conflict" : "Conflicto mas vinculado"}:</b> ${escapeHtml(latestConflict.name)}${Number.isFinite(Number(latestConflict.startYear)) ? ` (${escapeHtml(formatHistoricalYear(latestConflict.startYear))})` : ""}</p>` : ""}
    `;
}

function renderRelatedConflictSummary(groups) {
  const related = [...new Set(
    groups.flatMap(group => {
      const detail = CONFLICT_DETAIL_OVERRIDES[group.name] || {};
      return Array.isArray(detail.related) ? detail.related : [];
    }).filter(Boolean)
  )];

  if (!related.length) {
    return "";
  }

  return `
    <div class="relation-group">
      <p class="relation-title">${currentLanguage === "en" ? "Related conflicts" : "Conflictos relacionados"}</p>
      ${renderRelationChips(related)}
    </div>
  `;
}

function buildGenericRelatedConflicts(conflict) {
  const related = [];
  if (conflict?.parentName) {
    related.push(conflict.parentName);
  }
  const normalized = normalizeText(conflict?.name || "");
  if (normalized.includes("primera guerra mundial")) {
    related.push("Segunda Guerra Mundial");
  }
  if (normalized.includes("segunda guerra mundial")) {
    related.push("Primera Guerra Mundial");
  }
  if (normalized.includes("guerra ruso-ucraniana") || normalized.includes("donbas")) {
    related.push("Guerra de Crimea");
  }
  if (/midway|guadalcanal|alamein|gazala|ardenas/.test(normalized)) {
    related.push("Segunda Guerra Mundial");
  }
  if (/tet|khe sanh|long tan|hamburger hill|vietnamita fase/.test(normalized)) {
    related.push("Guerra de Vietnam");
  }
  if (/gaza|yom kippur|seis dias|israel|palestin/.test(normalized)) {
    related.push("Guerras arabe-israelies");
  }
  if (/congo|kivu|ruanda/.test(normalized)) {
    related.push("Segunda guerra del Congo");
  }
  if (/sahara|saharaui/.test(normalized)) {
    related.push("Guerra del Sahara Occidental");
  }
  if (/sudan|darfur|sursudan/.test(normalized)) {
    related.push("Segunda guerra civil sudanesa");
  }
  return [...new Set(related)];
}

function renderConflictWikipediaField(labelEs, labelEn, value) {
  if (!value || (Array.isArray(value) && !value.length)) {
    return "";
  }

  const label = currentLanguage === "en" ? labelEn : labelEs;
  const normalizeItem = item => String(item || "")
    .replace(/&#\d+;?/g, " ")
    .replace(/&#x[a-f0-9]+;?/gi, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, " ")
    .replace(/&&&&+[^ \n]*/g, " ")
    .replace(/Expresi[oó]n err[oó]nea:[^.;\n]*/gi, " ")
    .replace(/(?:^|\s)(?:ver|vease|v[eé]ase)\s+(?:el\s+)?anexo(?:$|\s)/gi, " ")
    .replace(/\b(?:ver|mostrar|ocultar)\b/gi, " ")
    .replace(/Â·/g, " · ")
    .replace(/Â/g, " ")
    .replace(/\bTotal:\s*Total:/gi, "Total:")
    .replace(/\b([\p{L}\p{N}][\p{L}\p{N}.-]*(?:\s+[\p{L}\p{N}][\p{L}\p{N}.-]*)+)\s+\1\b/gu, "$1")
    .replace(/\b([\p{L}\p{N}][\p{L}\p{N}.-]*)\s+\1\b/gu, "$1")
    .replace(/\?{2,}/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
  const shouldDrop = item => {
    const normalized = normalizeItem(item).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return !normalized
      || normalized === "vease el anexo"
      || normalized === "ver anexo"
      || normalized === "beligerantes"
      || normalized === "belligerents";
  };

  if (Array.isArray(value)) {
    const items = value.some(item => Array.isArray(item))
      ? value
        .map(entry => (entry || []).map(normalizeItem).filter(item => !shouldDrop(item)).join(", "))
        .filter(item => !shouldDrop(item))
      : uniqueNormalizedList(value.map(normalizeItem).filter(item => !shouldDrop(item)));
    if (!items.length) {
      return "";
    }
    return `
      <div class="conflict-modal-side">
        <strong>${escapeHtml(label)}</strong>
        <p>${escapeHtml(items.join(" · "))}</p>
      </div>
    `;
  }

  if (shouldDrop(value)) {
    return "";
  }

  return `
    <div class="conflict-modal-side">
      <strong>${escapeHtml(label)}</strong>
      <p>${escapeHtml(normalizeItem(value))}</p>
    </div>
  `;
}

function getConflictCurationStatusLabel(status) {
  const key = normalizeText(status || "");
  if (!key) return "";
  const labels = {
    estructural: currentLanguage === "en" ? "Structural curation" : "Curaduria estructural",
    manual: currentLanguage === "en" ? "Manual curation" : "Curaduria manual",
    verificado: currentLanguage === "en" ? "Verified detail" : "Detalle verificado"
  };
  return labels[key] || String(status || "");
}

function getConflictConfidenceLabel(confidence) {
  const key = normalizeText(confidence || "");
  if (!key) return "";
  const labels = {
    parcial: currentLanguage === "en" ? "Partial confidence" : "Confianza parcial",
    alta: currentLanguage === "en" ? "High confidence" : "Confianza alta",
    media: currentLanguage === "en" ? "Medium confidence" : "Confianza media",
    baja: currentLanguage === "en" ? "Low confidence" : "Confianza baja"
  };
  return labels[key] || String(confidence || "");
}

function renderConflictTrustBadges(detail = {}) {
  const badges = [
    getConflictCurationStatusLabel(detail.curationStatus),
    getConflictConfidenceLabel(detail.dataConfidence),
    detail.hierarchyVerified
      ? (currentLanguage === "en" ? "Verified hierarchy" : "Jerarquia verificada")
      : "",
    detail.hierarchySuggested
      ? (currentLanguage === "en" ? "Parent link pending" : "Asociacion pendiente")
      : detail.hierarchyProvisional
      ? (currentLanguage === "en" ? "Hierarchy pending" : "Jerarquia pendiente")
      : ""
  ].filter(Boolean);

  if (!badges.length) {
    return "";
  }

  const label = currentLanguage === "en" ? "Data quality" : "Calidad del dato";
  return `
    <div class="conflict-trust-badges" aria-label="${escapeHtml(label)}">
      ${badges.map(item => `<span class="conflict-trust-badge">${escapeHtml(item)}</span>`).join("")}
    </div>
  `;
}

function getSafeConflictSourceUrl(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value.trim());
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password ? url.href : "";
  } catch {
    return "";
  }
}

function renderConflictHierarchySources(sources = []) {
  const items = (Array.isArray(sources) ? sources : [])
    .map(item => typeof item === "string" ? { label: item, url: "" } : item)
    .map(item => ({
      label: String(item?.label || item?.url || "").trim(),
      url: getSafeConflictSourceUrl(item?.url)
    }))
    .filter(item => item.label)
    .filter((item, index, list) => index === list.findIndex(candidate => candidate.label === item.label && candidate.url === item.url));

  if (!items.length) {
    return "";
  }

  return `
    <div class="conflict-modal-section conflict-hierarchy-sources">
      <h4>${currentLanguage === "en" ? "Hierarchy sources" : "Fuentes de la jerarquia"}</h4>
      <ul class="data-source-list">
        ${items.map(item => `<li>${item.url
          ? `<a class="conflict-source-link" href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer">${escapeHtml(item.label)}</a>`
          : escapeHtml(item.label)}</li>`).join("")}
      </ul>
    </div>
  `;
}

function getConflictRecordedField(conflict, detail, field) {
  const record = Object.prototype.hasOwnProperty.call(detail, field) ? detail : conflict;
  const value = record[field];
  const structural = (record.curationBatch || detail.curationBatch || conflict.curationBatch) === "safe-structured-conflict-curation-2026-06";
  // Hide only identified generated templates, not all facts in a structural batch.
  if (["cause", "outcome", "consequences"].includes(field)) {
    if (typeof value !== "string") return "";
    const text = sanitizeConflictModalText(value);
    if (!structural) return text;
    const key = normalizeText(text);
    const template = field === "cause"
      ? /^(?:accion militar de .+ vinculada a .+ centrada en control territorial rutas posiciones o fuerzas en .+|operacion de .+ dentro de .+ organizada alrededor de objetivos militares y politicos en .+|confrontacion interna de .+ por poder politico seguridad territorial o legitimidad estatal en .+|confrontacion de .+ ligada al control colonial rutas imperiales o administracion territorial en .+|confrontacion de .+ asociada a autonomia politica independencia o reorganizacion del poder estatal en .+|insurgencia o campana irregular de .+ relacionada con control local seguridad interna y autoridad estatal en .+|conflicto fronterizo de .+ por delimitacion control de pasos o presencia militar en .+|intervencion militar de .+ con participacion externa y objetivos estrategicos o de seguridad en .+|confrontacion armada de .+ entre actores estatales o fuerzas organizadas por control seguridad o influencia en .+)$/
      : field === "outcome"
        ? /^(?:conflicto activo o con efectos abiertos el seguimiento se mantiene por su impacto politico y de seguridad en .+|desenlace tactico registrado dentro de .+ las cifras especificas se mantienen sin consolidar cuando no hay fuente fina en la ficha|cierre historico registrado para .+ el resultado se interpreta en la ficha como cambio de control posicion militar o equilibrio politico en .+)$/
        : /^(?:contribuyo a la evolucion operacional de .+ y a la lectura territorial o militar de .+|afecto la estabilidad institucional el control territorial y la memoria politica de .+|influyo en el orden colonial las rutas estrategicas y la administracion territorial de .+|incidio en procesos de soberania legitimidad politica y reorganizacion territorial en .+|influyo en la seguridad regional la diplomacia y la comparacion historica de conflictos en .+)$/;
    const region = record.normalizedRegion || record.region || detail.normalizedRegion || detail.region || conflict.normalizedRegion || conflict.region;
    if (typeof region === "string" && !key.endsWith(" " + normalizeText(region)) && !key.endsWith("cuando no hay fuente fina en la ficha")) return text;
    return template.test(key) ? "" : text;
  }
  if (!Array.isArray(value)) return [];
  if (!structural) return value;
  return value.filter(item => {
    if (field === "participants") return !(/^(?:actor registrado|estados participantes registrados|oponente o fuerza local documentada)$/.test(normalizeText(item?.side || ""))
      && normalizeText(item?.casualties || "") === "no consolidado en fuentes livianas" && !item?.troops && !item?.organizations?.length);
    if (field === "chronology") return !/^(?:inicio registrado del conflicto o accion militar|cierre registrado de la fase principal)$/.test(normalizeText(getConflictChronologyText(item)));
    if (field === "treaties") return typeof item !== "string" || !/^cierre o arreglo posterior pendiente de curaduria especifica [^ ]+$/.test(normalizeText(item));
    return true;
  });
}

function getConflictModalContent(conflict, countryName = "") {
  const detail = CONFLICT_DETAIL_OVERRIDES[conflict.name] || {};
  const type = inferConflictType(conflict, detail);
  const scope = inferConflictScope(conflict, detail);
  const region = inferConflictRegion(conflict, detail, countryName);
  const parentName = conflict.parentName || getConflictParentName(conflict);
  const hierarchy = getConflictHierarchyState(conflict, detail, parentName);
  const hierarchyProvisional = hierarchy.hierarchyProvisional;
  const level = conflict.level || inferConflictLevel(conflict, detail, parentName);
  const participants = dedupeConflictParticipants(getConflictRecordedField(conflict, detail, "participants")
    .filter(item => item && typeof item === "object" && !Array.isArray(item)));
  const contextCountry = countryName
    ? getCountryValues().find(country => [country.name, country.general?.officialName, ...(country.general?.historicalNames || [])]
      .some(name => normalizeText(name) === normalizeText(countryName)))
    : null;
  const countryRelationship = getConflictCountryRelationship({ ...detail, participants }, contextCountry);
  const chronology = getConflictRecordedField(conflict, detail, "chronology")
    .map(item => {
      const rawYear = item?.year;
      const year = (typeof rawYear === "number" || (typeof rawYear === "string" && rawYear.trim())) && Number.isFinite(Number(rawYear)) ? Number(rawYear) : null;
      const rawText = getConflictChronologyText(item);
      return { year, text: typeof rawText === "string" ? sanitizeConflictModalText(rawText) : "" };
    })
    .filter(item => item.text)
    .sort((a, b) => {
      const yearA = a.year ?? Number.MAX_SAFE_INTEGER;
      const yearB = b.year ?? Number.MAX_SAFE_INTEGER;
      if (yearA !== yearB) {
        return yearA - yearB;
      }
      return 0;
    });
  return {
    title: formatConflictTitle(conflict),
    level,
    parentName,
    hierarchyProvisional,
    hierarchySuggested: hierarchy.hierarchySuggested,
    hierarchyVerified: hierarchy.hierarchyVerified,
    type,
    scope,
    region,
    countryRelationship,
    cause: getConflictRecordedField(conflict, detail, "cause"),
    participants,
    chronology,
    battles: Array.isArray(conflict.battles) ? conflict.battles : [],
    campaigns: Array.isArray(conflict.campaigns) ? conflict.campaigns : [],
    related: (Array.isArray(detail.related) && detail.related.length) ? detail.related : buildGenericRelatedConflicts(conflict),
    outcome: getConflictRecordedField(conflict, detail, "outcome"),
    consequences: getConflictRecordedField(conflict, detail, "consequences"),
    curationStatus: detail.curationStatus || conflict.curationStatus || ((detail.curationBatch || conflict.curationBatch) ? "estructural" : ""),
    dataConfidence: detail.dataConfidence || conflict.dataConfidence || "",
    hierarchyConfidence: detail.hierarchyConfidence || conflict.hierarchyConfidence || "",
    hierarchySources: detail.hierarchySources || conflict.hierarchySources || [],
    datePrecision: detail.datePrecision || conflict.datePrecision || "",
    curationNote: detail.curationNote || conflict.curationNote || "",
    sourceDispute: detail.sourceDispute ?? conflict.sourceDispute ?? "",
    treaties: getConflictRecordedField(conflict, detail, "treaties"),
    wikipedia: detail.wikipedia ?? conflict.wikipedia ?? null
  };
}

function sanitizeConflictModalText(value = "") {
  return String(value ?? "")
    .replace(/&#\d+;?/g, " ")
    .replace(/&#x[a-f0-9]+;?/gi, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, " ")
    .replace(/&&&&+[^ \n]*/g, " ")
    .replace(/(?:\s*[;:·|-]\s*)?(?:Bajas|Fuerzas en combate|Beligerantes|Figuras politicas|Figuras políticas)\s*:\s*(?=(?:Bando|Aliados|Eje|Estados Unidos|Reino Unido|China|Union Sovietica|Unión Soviética)\b)/gi, " · ")
    .replace(/Expresi[oó]n err[oó]nea:[^.;\n]*/gi, " ")
    .replace(/(?:^|\s)(?:ver|vease|v[eé]ase)\s+el?\s+anexo(?:$|\s)/gi, " ")
    .replace(/\b(?:ver|mostrar|ocultar)\b/gi, " ")
    .replace(/\bBando\s+1\s*:\s*/gi, "")
    .replace(/\bBando\s+2\s*:\s*/gi, "")
    .replace(/\bBando\s+3\s*:\s*/gi, "")
    .replace(/Â·/g, " · ")
    .replace(/Â/g, " ")
    .replace(/â€“|â€”/g, "-")
    .replace(/\bTotal:\s*Total:/gi, "Total:")
    .replace(/\b([\p{L}\p{N}][\p{L}\p{N}.-]*(?:\s+[\p{L}\p{N}][\p{L}\p{N}.-]*)+)\s+\1\b/gu, "$1")
    .replace(/\b([\p{L}\p{N}][\p{L}\p{N}.-]*)\s+\1\b/gu, "$1")
    .replace(/\?{2,}/g, " - ")
    .replace(/\s+/g, " ")
    .trim();
}

function registerConflictModal(conflict, countryName = "") {
  const key = `conflict-${conflictModalCounter += 1}`;
  conflictModalRegistry.set(key, {
    conflict,
    countryName
  });
  return key;
}

function isConflictHierarchyProvisionalForDisplay(conflict = {}) {
  if (typeof conflict?.hierarchyProvisional === "boolean") {
    return conflict.hierarchyProvisional;
  }
  const detail = CONFLICT_DETAIL_OVERRIDES[conflict?.name] || {};
  const parentName = conflict?.parentName || getConflictParentName(conflict);
  return getConflictHierarchyState(conflict, detail, parentName).hierarchyProvisional;
}

function countProvisionalConflictEntries(groups = []) {
  return groups.reduce((count, group) => {
    const campaignCount = (group?.campaigns || []).reduce((sum, campaign) =>
      sum + Number(isConflictHierarchyProvisionalForDisplay(campaign))
        + (campaign?.battles || []).filter(isConflictHierarchyProvisionalForDisplay).length, 0);
    return count
      + Number(isConflictHierarchyProvisionalForDisplay(group))
      + (group?.battles || []).filter(isConflictHierarchyProvisionalForDisplay).length
      + campaignCount;
  }, 0);
}

function renderConflictHierarchyNotice(groups = []) {
  const count = countProvisionalConflictEntries(groups);
  if (!count) {
    return "";
  }
  const message = currentLanguage === "en"
    ? `${formatNumber(count)} linked action${count === 1 ? "" : "s"} still use a suggested parent while its historical source is reviewed.`
    : `${formatNumber(count)} ${count === 1 ? "accion vinculada aun usa" : "acciones vinculadas aun usan"} una guerra sugerida mientras se verifica la fuente historica.`;
  return `<p class="conflict-hierarchy-notice" role="note">${escapeHtml(message)}</p>`;
}

function renderConflictHierarchyMarker(conflict = {}) {
  if (!isConflictHierarchyProvisionalForDisplay(conflict)) {
    return "";
  }
  const label = currentLanguage === "en" ? "Pending source" : "Fuente pendiente";
  return `<span class="conflict-hierarchy-marker" data-conflict-hierarchy="pending">${escapeHtml(label)}</span>`;
}

function renderConflicts(conflicts, prebuiltGroups = null) {
  if (!conflicts || !conflicts.length) {
    return "<p>Sin datos</p>";
  }

  const groupedConflicts = Array.isArray(prebuiltGroups) ? prebuiltGroups : buildConflictGroups(conflicts);
  const filteredConflicts = filterConflictGroups(
    groupedConflicts,
    currentPanelState.type === "country" ? getConflictFilterState() : "all"
  );
  const defaultVisibleLimit = isMobileLayout() ? 8 : 16;
  const visibleLimit = Math.max(defaultVisibleLimit, Number(currentPanelState.conflictVisibleLimit) || 0);
  const visibleConflicts = filteredConflicts.slice(0, visibleLimit);
  const remainingConflicts = Math.max(0, filteredConflicts.length - visibleConflicts.length);

  if (!filteredConflicts.length) {
    return "<p>Sin datos</p>";
  }

  return `${renderConflictFilters(groupedConflicts)}${renderConflictHierarchyNotice(filteredConflicts)}<ul class="conflict-tree">${visibleConflicts
    .map(conflict => {
      const modalKey = registerConflictModal(conflict, currentPanelState?.code ? countriesData[currentPanelState.code]?.name : "");
      const groupKey = normalizeText(conflict.name);
      const defaultChildLimit = isMobileLayout() ? 3 : 5;
      const childLimit = Math.max(defaultChildLimit, Number(currentPanelState.conflictChildLimits?.[groupKey]) || 0);
      const allCampaigns = sortConflicts(conflict.campaigns || []);
      const allBattles = sortConflicts(conflict.battles || []);
      const campaigns = allCampaigns.slice(0, Math.max(1, Math.ceil(childLimit / 2)));
      const battles = allBattles.slice(0, childLimit);
      const detail = CONFLICT_DETAIL_OVERRIDES[conflict.name] || {};
      const type = getConflictTypeLabel(inferConflictType(conflict, detail));
      const scope = getConflictScopeLabel(inferConflictScope(conflict, detail));
      const region = inferConflictRegion(conflict, detail, currentPanelState?.code ? countriesData[currentPanelState.code]?.name : "");
      return `
        <li class="conflict-entry">
          <button type="button" class="conflict-trigger conflict-trigger-main" data-conflict-key="${modalKey}">
            <span class="conflict-trigger-copy">
              <span class="conflict-trigger-meta">${escapeHtml(type)} · ${escapeHtml(scope)} · ${escapeHtml(region)}</span>
              <span class="conflict-trigger-title">${escapeHtml(conflict.name)}${renderConflictHierarchyMarker(conflict)}</span>
            </span>
            <span class="conflict-trigger-period">${formatConflictPeriod(conflict).trim()}</span>
          </button>
          ${campaigns.length ? `<ul class="conflict-campaigns">${campaigns.map(campaign => {
            const campaignKey = registerConflictModal(campaign, currentPanelState?.code ? countriesData[currentPanelState.code]?.name : "");
            const allCampaignBattles = sortConflicts(campaign.battles || []);
            const campaignBattles = allCampaignBattles.slice(0, childLimit);
            return `<li>
              <button type="button" class="conflict-trigger conflict-trigger-campaign" data-conflict-key="${campaignKey}">
                <span class="conflict-trigger-title">${escapeHtml(campaign.name)}${renderConflictHierarchyMarker(campaign)}</span>
                <span class="conflict-trigger-period">${formatConflictPeriod(campaign).trim()}</span>
              </button>
              ${campaignBattles.length ? `<ul class="conflict-battles">${campaignBattles.map(battle => {
                const battleKey = registerConflictModal(battle, currentPanelState?.code ? countriesData[currentPanelState.code]?.name : "");
                return `<li><button type="button" class="conflict-trigger conflict-trigger-battle" data-conflict-key="${battleKey}"><span class="conflict-trigger-title">${escapeHtml(battle.name)}${renderConflictHierarchyMarker(battle)}</span><span class="conflict-trigger-period">${formatConflictPeriod(battle).trim()}</span></button></li>`;
              }).join("")}</ul>` : ""}
              ${allCampaignBattles.length > campaignBattles.length ? `<p class="compare-note">+${formatNumber(allCampaignBattles.length - campaignBattles.length)} ${currentLanguage === "en" ? "battles in this campaign" : "batallas en esta campana"}</p>` : ""}
            </li>`;
          }).join("")}</ul>` : ""}
          ${battles.length ? `<ul class="conflict-battles">${battles.map(battle => {
            const battleKey = registerConflictModal(battle, currentPanelState?.code ? countriesData[currentPanelState.code]?.name : "");
            return `<li><button type="button" class="conflict-trigger conflict-trigger-battle" data-conflict-key="${battleKey}"><span class="conflict-trigger-title">${escapeHtml(battle.name)}${renderConflictHierarchyMarker(battle)}</span><span class="conflict-trigger-period">${formatConflictPeriod(battle).trim()}</span></button></li>`;
          }).join("")}</ul>` : ""}
          ${(allCampaigns.length > campaigns.length || allBattles.length > battles.length) ? `
            <button type="button" class="conflict-child-more" data-conflict-expand-children="${escapeHtml(groupKey)}">
              ${currentLanguage === "en" ? "Show more related actions" : "Mostrar mas acciones relacionadas"}
            </button>
          ` : ""}
        </li>
      `;
    })
    .join("")}</ul>${remainingConflicts ? `
      <button type="button" class="panel-action-button conflict-load-more" data-conflict-load-more>
        ${currentLanguage === "en" ? "Show" : "Mostrar"} ${formatNumber(Math.min(defaultVisibleLimit, remainingConflicts))} ${currentLanguage === "en" ? "more" : "mas"}
        <span>${formatNumber(visibleConflicts.length)} / ${formatNumber(filteredConflicts.length)}</span>
      </button>
    ` : ""}`;
}

function getConflictModalEntryDetail(entry) {
  if (!entry) {
    return null;
  }
  if (entry.conflict) {
    return getConflictModalContent(entry.conflict, entry.countryName || "");
  }
  return entry.detail || entry;
}

function renderConflictCurationNotes(detail) {
  const date = typeof detail.datePrecision === "string" ? detail.datePrecision.trim() : "";
  const note = typeof detail.curationNote === "string" ? detail.curationNote.trim() : "";
  const dispute = typeof detail.sourceDispute === "string" ? detail.sourceDispute.trim() : "";
  if (!date && !note && !dispute) return "";
  return `<div class="conflict-modal-section conflict-curation-notes">
    <h4>${currentLanguage === "en" ? "Curation notes" : "Notas de curadur\u00eda"}</h4>
    ${date ? `<p><b>${currentLanguage === "en" ? "Date precision" : "Precisi\u00f3n de la fecha"}:</b> ${escapeHtml(date)}</p>` : ""}
    ${note ? `<p>${escapeHtml(note)}</p>` : ""}
    ${dispute && dispute !== note ? `<p><b>${currentLanguage === "en" ? "Source discrepancies" : "Diferencias entre fuentes"}:</b> ${escapeHtml(dispute)}</p>` : ""}
  </div>`;
}

function renderConflictTreaties(detail) {
  const treaties = Array.isArray(detail.treaties)
    ? [...new Set(detail.treaties.filter(item => typeof item === "string").map(item => item.trim()).filter(Boolean))]
    : [];
  if (!treaties.length) return "";
  return `<div class="conflict-modal-section conflict-treaties">
    <h4>${currentLanguage === "en" ? "Treaties and agreements" : "Tratados y acuerdos"}</h4>
    <ul class="data-source-list">${treaties.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
  </div>`;
}

function maybeEnhanceOpenConflictModal(key, entry, renderToken = conflictModalRenderToken) {
  if (!entry?.conflict?.name) {
    return;
  }

  loadWikipediaConflictDetails(entry.conflict.name)
    .then(loadedDetail => {
      const currentEntry = conflictModalRegistry.get(key);
      const modal = document.getElementById("conflict-modal");
      if (!loadedDetail || currentEntry !== entry || modal?.hidden !== false || renderToken !== conflictModalRenderToken) {
        return;
      }
      openConflictModal(key, { enhance: false });
    })
    .catch(error => {
      console.warn("No se pudo enriquecer el conflicto bajo demanda:", error);
    });
}

function openConflictModal(key, { enhance = true } = {}) {
  const modal = document.getElementById("conflict-modal");
  const body = document.getElementById("conflict-modal-body");
  const entry = conflictModalRegistry.get(key);
  if (!modal || !body || !entry) {
    return;
  }
  const detail = getConflictModalEntryDetail(entry);
  if (!detail) {
    return;
  }

  const renderToken = ++conflictModalRenderToken;
  const pendingText = currentLanguage === "en" ? "No documented detail in this profile." : "Sin detalle documentado en esta ficha.";
  body.innerHTML = `
    <h3 id="conflict-modal-title">${escapeHtml(detail.title)}</h3>
    <p class="conflict-modal-subtitle">${currentLanguage === "en" ? "Historical conflict summary" : "Resumen historico del conflicto"}</p>
    ${renderConflictTrustBadges(detail)}
    <div class="country-overview-grid relation-overview-grid conflict-overview-grid">
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Level" : "Nivel"}</span><strong class="overview-value">${escapeHtml(getConflictLevelLabel(detail.level))}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Type" : "Tipo"}</span><strong class="overview-value">${escapeHtml(getConflictTypeLabel(detail.type))}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Scope" : "Escala"}</span><strong class="overview-value">${escapeHtml(getConflictScopeLabel(detail.scope))}</strong></div>
      <div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Region" : "Region"}</span><strong class="overview-value">${escapeHtml(detail.region || "Sin datos")}</strong></div>
      ${detail.parentName ? `<div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Parent conflict" : "Conflicto padre"}</span><strong class="overview-value">${escapeHtml(detail.parentName)}</strong>${detail.hierarchySuggested ? `<small class="conflict-hierarchy-context">${currentLanguage === "en" ? "Suggested link pending source review" : "Asociacion sugerida pendiente de fuente"}</small>` : ""}</div>` : ""}
      ${detail.countryRelationship?.sideLabels?.length ? `<div class="overview-card"><span class="overview-label">${currentLanguage === "en" ? "Country side" : "Bando del pais"}</span><strong class="overview-value">${escapeHtml(detail.countryRelationship.sideLabels.join(" / "))}</strong></div>` : ""}
    </div>
    ${renderConflictHierarchySources(detail.hierarchySources)}
    ${renderConflictCurationNotes(detail)}
    <div class="conflict-modal-section">
      <h4>${currentLanguage === "en" ? "Why it started" : "Por que estallo"}</h4>
      <p${detail.cause ? "" : ' class="compare-note"'}>${escapeHtml(detail.cause || pendingText)}</p>
    </div>
      <div class="conflict-modal-section">
        <h4>${currentLanguage === "en" ? "Participants and sides" : "Participantes y bandos"}</h4>
      ${detail.participants.length ? detail.participants.map(item => `
        <div class="conflict-modal-side">
          <strong>${escapeHtml(sanitizeConflictModalText(item.side))}</strong>
          <p><b>${currentLanguage === "en" ? "Members" : "Integrantes"}:</b> ${escapeHtml(item.members.length ? item.members.map(sanitizeConflictModalText).join(", ") : pendingText)}</p>
          ${item.organizations && item.organizations.length ? `<p><b>${currentLanguage === "en" ? "Organizations" : "Organizaciones"}:</b> ${escapeHtml(item.organizations.map(sanitizeConflictModalText).join(", "))}</p>` : ""}
          ${item.troops ? `<p><b>${currentLanguage === "en" ? "Troops" : "Soldados"}:</b> ${escapeHtml(sanitizeConflictModalText(item.troops))}</p>` : ""}
          ${item.casualties ? `<p><b>${currentLanguage === "en" ? "Casualties" : "Bajas"}:</b> ${escapeHtml(sanitizeConflictModalText(item.casualties))}</p>` : ""}
        </div>
      `).join("") : `<p class="compare-note">${escapeHtml(pendingText)}</p>`}
    </div>
    ${detail.wikipedia ? `
      <div class="conflict-modal-section">
        <h4>${currentLanguage === "en" ? "Wikipedia infobox" : "Ficha de Wikipedia"}</h4>
        ${renderConflictWikipediaField("Fecha", "Date", detail.wikipedia.date)}
        ${renderConflictWikipediaField("Lugar", "Place", detail.wikipedia.place)}
        ${renderConflictWikipediaField("Casus belli", "Casus belli", detail.wikipedia.casusBelli)}
        ${renderConflictWikipediaField("Resultado", "Result", detail.wikipedia.result)}
        ${renderConflictWikipediaField("Cambios territoriales", "Territorial changes", detail.wikipedia.territorialChanges)}
        ${detail.participants?.length ? "" : renderConflictWikipediaField("Beligerantes", "Belligerents", detail.wikipedia.belligerents)}
        ${renderConflictWikipediaField("Figuras politicas", "Political figures", detail.wikipedia.commanders)}
        ${detail.participants?.some(item => item?.troops) ? "" : renderConflictWikipediaField("Fuerzas en combate", "Strength", detail.wikipedia.strength)}
        ${detail.participants?.some(item => item?.casualties) ? "" : renderConflictWikipediaField("Bajas", "Casualties", detail.wikipedia.casualties)}
      </div>
    ` : ""}
      <div class="conflict-modal-section">
        <h4>${currentLanguage === "en" ? "Internal chronology" : "Cronologia interna"}</h4>
        ${detail.chronology?.length ? `<ul class="data-source-list">
          ${detail.chronology.map(item => {
            const yearLabel = item.year != null ? `<b>${escapeHtml(formatHistoricalYear(item.year))}</b> · ` : "";
            return `<li>${yearLabel}${escapeHtml(item.text || item)}</li>`;
          }).join("")}
        </ul>` : `<p class="compare-note">${escapeHtml(pendingText)}</p>`}
      </div>
    ${detail.campaigns?.length ? `
      <div class="conflict-modal-section">
        <h4>${currentLanguage === "en" ? "Campaigns" : "Campanas"}</h4>
        <ul class="data-source-list">
          ${detail.campaigns
            .slice()
            .sort((a, b) => (a.startYear || 0) - (b.startYear || 0))
            .map(item => `<li><b>${escapeHtml(item.name || "Campana")}</b>${formatConflictPeriod(item)}</li>`)
            .join("")}
        </ul>
      </div>
    ` : ""}
    ${detail.battles?.length ? `
      <div class="conflict-modal-section">
        <h4>${currentLanguage === "en" ? "Campaigns and battles" : "Campanas y batallas"}</h4>
        <ul class="data-source-list">
          ${detail.battles.slice().sort((a, b) => (a.startYear || 0) - (b.startYear || 0)).map(item => `<li><b>${escapeHtml(item.name || "Batalla")}</b>${formatConflictPeriod(item)}</li>`).join("")}
        </ul>
      </div>
    ` : ""}
    <div class="conflict-modal-section">
      <h4>${currentLanguage === "en" ? "How it ended" : "Como se resolvio"}</h4>
      <p${detail.outcome ? "" : ' class="compare-note"'}>${escapeHtml(detail.outcome || pendingText)}</p>
    </div>
    <div class="conflict-modal-section">
      <h4>${currentLanguage === "en" ? "Consequences" : "Que cambio despues"}</h4>
      <p${detail.consequences ? "" : ' class="compare-note"'}>${escapeHtml(detail.consequences || pendingText)}</p>
    </div>
    ${renderConflictTreaties(detail)}
    ${detail.related?.length ? `
      <div class="conflict-modal-section">
        <h4>${currentLanguage === "en" ? "Related conflicts" : "Conflictos relacionados"}</h4>
        ${renderRelationChips(detail.related)}
      </div>
    ` : ""}
  `;

  modal.hidden = false;
  syncModalOpenState();
  if (enhance) {
    maybeEnhanceOpenConflictModal(key, entry, renderToken);
  }
}

function closeConflictModal() {
  conflictModalRenderToken += 1;
  const modal = document.getElementById("conflict-modal");
  const body = document.getElementById("conflict-modal-body");
  if (!modal || modal.hidden) {
    return;
  }
  modal.hidden = true;
  syncModalOpenState();
  if (body) {
    body.innerHTML = "";
  }
}

function clearSelection() {
  lastInteractionAt = Date.now();
  if (!selectedLayers.length && !selectedLayer && !continentBoundsLayer) {
    selectionMode = "country";
    return;
  }
  if (viewer) {
    viewer.camera.cancelFlight();
  }
  if (isMobileLayout()) {
    closeMobilePanels();
  }

  mapStyleCore.withEntityEventsSuspended(activeGeoJsonDataSource?.entities, () => {
    selectedLayers.forEach(layer => {
      if (layer) {
        layer.setStyle(getCountryThemeStyle(layer.code));
      }
    });
    selectedLayer = null;
    selectedLayers = [];

    if (continentBoundsLayer) {
      map.removeLayer(continentBoundsLayer);
      continentBoundsLayer = null;
    }

    selectionMode = "country";
  });
  requestMapRenderSafe("clear-selection");
}

function updateLayerSelection(nextLayers, nextMode, highlightStyle) {
  const previousLayers = selectedLayers.filter(Boolean);
  const nextValidLayers = (nextLayers || []).filter(Boolean);
  const nextSet = new Set(nextValidLayers);

  mapStyleCore.withEntityEventsSuspended(activeGeoJsonDataSource?.entities, () => {
    previousLayers.forEach(layer => {
      if (!nextSet.has(layer)) {
        layer.setStyle(getCountryThemeStyle(layer.code));
      }
    });

    nextValidLayers.forEach(layer => {
      layer.setStyle(highlightStyle);
    });

    selectedLayers = nextValidLayers;
    selectedLayer = nextMode === "country" ? (nextValidLayers[0] || null) : null;
    selectionMode = nextMode;
  });
}

function getLinkedCodes(code) {
  return [code, ...(TERRITORY_LINKS[code] || [])];
}

function getCountryLayerByCodeOrName(rawCode, fallbackName = "") {
  const candidates = uniqueNormalizedList([
    rawCode,
    String(rawCode || "").trim().toUpperCase(),
    resolveCountryCode(rawCode, fallbackName),
    resolveCountryCode("", fallbackName)
  ]).filter(Boolean);

  for (const candidate of candidates) {
    const directLayer = countryLayers.get(candidate);
    if (directLayer) {
      return directLayer;
    }
  }

  const normalizedCandidates = new Set();
  candidates.forEach(candidate => {
    buildCountryLookupVariants(candidate).forEach(variant => normalizedCandidates.add(variant));
  });
  buildCountryLookupVariants(fallbackName).forEach(variant => normalizedCandidates.add(variant));

  if (!normalizedCandidates.size) {
    return null;
  }

  for (const [layerCode, layer] of countryLayers.entries()) {
    const countryName = countriesData[layer.code]?.name || countriesData[layerCode]?.name || "";
    const layerVariants = [
      layerCode,
      layer.code,
      layer.featureName,
      countryName
    ].flatMap(value => buildCountryLookupVariants(value));

    if (layerVariants.some(variant => normalizedCandidates.has(variant))) {
      return layer;
    }
  }

  return null;
}

function buildCountryLookupVariants(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return [];
  }

  const variants = new Set();
  const queue = [raw, repairMojibake(raw)];

  while (queue.length) {
    const current = queue.pop();
    const normalized = normalizeText(current);
    if (!normalized || variants.has(normalized)) {
      continue;
    }

    variants.add(normalized);

    const withoutParentheses = normalized.replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
    const punctuationSimplified = normalized
      .replace(/[.'",]/g, " ")
      .replace(/&/g, " and ")
      .replace(/\s+/g, " ")
      .trim();
    const expandedAbbreviations = punctuationSimplified
      .replace(/\brep\b/g, "republic")
      .replace(/\bdem\b/g, "democratic")
      .replace(/\bis\b/g, "islands")
      .replace(/\bst\b/g, "saint")
      .replace(/\bn\b/g, "north")
      .replace(/\bs\b/g, "south")
      .replace(/\bw\b/g, "western")
      .replace(/\be\b/g, "eastern")
      .replace(/\s+/g, " ")
      .trim();

    [withoutParentheses, punctuationSimplified, expandedAbbreviations].forEach(variant => {
      if (variant && !variants.has(variant)) {
        queue.push(variant);
      }
    });
  }

  return Array.from(variants);
}

function buildNormalizedAliasIndex(aliasTable = {}) {
  const index = new Map();
  Object.entries(aliasTable).forEach(([alias, code]) => {
    buildCountryLookupVariants(alias).forEach(variant => {
      index.set(variant, code);
    });
  });
  return index;
}

function findCountryCodeByNameFallback(rawName) {
  const variants = buildCountryLookupVariants(rawName);
  if (!variants.length) {
    return null;
  }

  for (const variant of variants) {
    const overrideCode = mapNameAliasIndex.get(variant) || mapNameAliasOverrides[variant];
    if (overrideCode && countriesData[overrideCode]) {
      return overrideCode;
    }

    if (countryAliases.has(variant)) {
      const aliasCode = countryAliases.get(variant);
      if (aliasCode && countriesData[aliasCode]) {
        return aliasCode;
      }
    }

    if (countryCodeByEnglishName.has(variant)) {
      const englishNameCode = countryCodeByEnglishName.get(variant);
      if (englishNameCode && countriesData[englishNameCode]) {
        return englishNameCode;
      }
    }
  }

  for (const [code, country] of Object.entries(countriesData)) {
    const candidateVariants = new Set();
    [
      code,
      country?.name,
      country?.general?.officialName,
      ...(country?.general?.historicalNames || [])
    ].forEach(name => {
      buildCountryLookupVariants(name).forEach(variant => candidateVariants.add(variant));
    });

    if (variants.some(variant => candidateVariants.has(variant))) {
      return code;
    }
  }

  return null;
}

function resolveCountryCode(rawCode, rawName = "") {
  const normalizedRawCode = String(rawCode || "").trim().toUpperCase();
  if (normalizedRawCode && countriesData[normalizedRawCode]) {
    return normalizedRawCode;
  }

  const strippedCode = normalizedRawCode.replace(/[^A-Z0-9-]/g, "");
  if (strippedCode && countriesData[strippedCode]) {
    return strippedCode;
  }

  const fallbackCode = findCountryCodeByNameFallback(rawName);
  if (fallbackCode) {
    return fallbackCode;
  }

  return null;
}

function setCountrySelection(layers) {
  lastInteractionAt = Date.now();
  const layerList = Array.isArray(layers) ? layers : [layers];
  const alreadySelected =
    selectionMode === "country" &&
    selectedLayers.length === layerList.length &&
    selectedLayers.every((layer, index) => layer === layerList[index]);

  if (alreadySelected) {
    return;
  }

  if (viewer) {
    viewer.camera.cancelFlight();
  }
  if (continentBoundsLayer) {
    map.removeLayer(continentBoundsLayer);
    continentBoundsLayer = null;
  }
  updateLayerSelection(layerList, "country", COUNTRY_HIGHLIGHT_STYLE);
  requestMapRenderSafe("country-selection");
}

function setContinentSelection(layers) {
  lastInteractionAt = Date.now();
  const alreadySelected =
    selectionMode === "continent" &&
    selectedLayers.length === layers.length &&
    selectedLayers.every((layer, index) => layer === layers[index]);

  if (alreadySelected) {
    return;
  }

  if (viewer) {
    viewer.camera.cancelFlight();
  }
  updateLayerSelection(layers, "continent", CONTINENT_HIGHLIGHT_STYLE);

  continentBoundsLayer = createLayerGroup(layers);
  requestMapRenderSafe("group-selection");
}

function fitLayerBounds(layerOrGroup) {
  const bounds = layerOrGroup?.getBounds?.();

  if (bounds) {
    focusRectangle(bounds);
  }
}

function dismissSearchInput() {
  const input = document.getElementById("map-search-input");
  hideSuggestions();

  if (document.activeElement === input) {
    input.blur();
  }
}

async function showCountrySeries(button, code) {
  const root = button.closest("[data-country-series]");
  const status = root.querySelector("[data-country-series-status]");
  const en = currentLanguage === "en";
  const isCurrent = () => root.isConnected && currentPanelState.type === "country" && currentPanelState.code === code &&
    document.getElementById("country-modal")?.hidden === false;
  button.disabled = true;
  status.textContent = en ? "Loading indicator history…" : "Cargando series históricas…";
  try {
    if (!await ensureDeferredUiModule("countrySeries")) throw new Error("Country series module unavailable");
    if (!isCurrent()) return;
    const series = window.GeoRiskCountrySeries;
    const payload = await fetchCountryDataJson(`./data/countries/series/${encodeURIComponent(code)}.json?v=${APP_VERSION}`,
      data => series.isCountrySeries(data, code));
    if (isCurrent()) series.mountCountrySeries(root, payload, currentLanguage, escapeHtml);
  } catch (error) {
    if (!isCurrent()) return;
    console.warn("No se pudieron cargar las series históricas:", error);
    status.textContent = en ? "Could not load the series. Try again." : "No se pudo cargar la serie. Volvé a intentar.";
    button.disabled = false;
  }
}

let countryTradeRequest = null;

async function showCountryTrade(button, code) {
  const root = button.closest("[data-country-trade]");
  const status = root.querySelector("[data-trade-status]");
  const language = currentLanguage;
  const en = language === "en";
  countryTradeRequest?.controller.abort();
  const controller = new AbortController();
  const request = { controller, root };
  countryTradeRequest = request;
  const isCurrent = () => !controller.signal.aborted && root.isConnected && currentPanelState.code === code;
  button.disabled = true;
  status.textContent = en ? "Loading merchandise trade…" : "Cargando comercio de mercancías…";
  try {
    const loaded = await Promise.all(["trade", "seriesCompare"].map(ensureDeferredUiModule));
    if (!isCurrent()) return;
    if (!loaded.every(Boolean)) throw new Error("Trade interface unavailable");
    const trade = window.GeoRiskTradeUi;
    const payload = await fetchCountryDataJson(`./data/countries/trade/${encodeURIComponent(code)}.json?v=${APP_VERSION}`,
      data => trade.isMerchandiseTrade(data, code), 20000, controller.signal);
    if (isCurrent()) trade.mountTrade(root, payload, language, escapeHtml, window.GeoRiskSeriesCompare.renderSeriesFigure);
  } catch {
    if (isCurrent()) status.textContent = en ? "Could not load merchandise trade. Try again." : "No se pudo cargar el comercio de mercancías. Volvé a intentar.";
  } finally {
    button.disabled = false;
    if (countryTradeRequest === request) countryTradeRequest = null;
    if (controller.signal.aborted) status.textContent = "";
  }
}

async function renderCountry(country, fallbackName) {
  const renderToken = ++countryPanelRenderToken;
  const loadedModules = await Promise.all([
    ensureDeferredUiModule("countryPanel"),
    ensureDeferredUiModule("timelineConflicts")
  ]);
  if (renderToken !== countryPanelRenderToken || loadedModules.some(loaded => !loaded)) return;
  const countryCode = getCountryCodeByObject(country);
  if (countryCode) {
    appStore?.setState({ selectedCode: countryCode }, "country-render");
  }
  if (countryCode && country?.metadata?.isIndex) {
    const defaultTimelineFilters =
      typeof timelineConflictUi.getDefaultTimelineFilters === "function"
        ? timelineConflictUi.getDefaultTimelineFilters()
        : {
            timelineFilter: "all",
            timelineCentury: "all",
            timelineIntensity: "all",
            timelineRelevance: "all",
            timelineMode: "full",
            conflictFilter: "all"
          };
    currentPanelState = {
      type: "country",
      code: countryCode,
      fallbackName,
      ...defaultTimelineFilters,
      countryViewMode: currentPanelState.countryViewMode || "full",
      countryLoadLanguage: currentLanguage
    };
    const panel = document.getElementById("country-panel");
    if (panel && typeof countryPanelUi.renderSkeleton === "function") {
      panel.innerHTML = countryPanelUi.renderSkeleton(country, currentLanguage, escapeHtml);
      openCountryModal();
    }
    const detailedCountry = await loadCountryDetail(countryCode);
    if (renderToken !== countryPanelRenderToken || currentPanelState.type !== "country"
      || currentPanelState.code !== countryCode || document.getElementById("country-modal")?.hidden) return;
    if (detailedCountry && !detailedCountry.metadata?.isIndex) {
      await renderCountry(detailedCountry, fallbackName);
    } else if (panel) {
      panel.innerHTML = countryPanelUi.renderLoadError(country, currentLanguage, escapeHtml);
      currentPanelState.countryLoadLanguage = currentLanguage;
    }
    return;
  }
  const symbolAssets = getCountrySymbolAssets(country, countryCode);
  try {
  const defaultTimelineFilters =
    typeof timelineConflictUi.getDefaultTimelineFilters === "function"
      ? timelineConflictUi.getDefaultTimelineFilters()
      : {
          timelineFilter: "all",
          timelineCentury: "all",
          timelineIntensity: "all",
          timelineRelevance: "all",
          timelineMode: "full",
          conflictFilter: "all"
        };
  const timelineFilter =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.timelineFilter || defaultTimelineFilters.timelineFilter)
      : defaultTimelineFilters.timelineFilter;
  const timelineCentury =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.timelineCentury || defaultTimelineFilters.timelineCentury)
      : defaultTimelineFilters.timelineCentury;
  const timelineIntensity =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.timelineIntensity || defaultTimelineFilters.timelineIntensity)
      : defaultTimelineFilters.timelineIntensity;
  const timelineRelevance =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.timelineRelevance || defaultTimelineFilters.timelineRelevance)
      : defaultTimelineFilters.timelineRelevance;
  const timelineMode =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.timelineMode || defaultTimelineFilters.timelineMode || "full")
      : (defaultTimelineFilters.timelineMode || "full");
  const conflictFilter =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.conflictFilter || defaultTimelineFilters.conflictFilter)
      : defaultTimelineFilters.conflictFilter;
  const preserveConflictState = currentPanelState.type === "country" && currentPanelState.code === countryCode;
  const sameOpenProfile = preserveConflictState && document.getElementById("country-modal")?.hidden === false;
  const preserveSeries = sameOpenProfile && currentPanelState.countryLoadLanguage === currentLanguage;
  const conflictRegion = preserveConflictState ? (currentPanelState.conflictRegion || "all") : "all";
  const conflictOutcome = preserveConflictState ? (currentPanelState.conflictOutcome || "all") : "all";
  const conflictSide = preserveConflictState ? (currentPanelState.conflictSide || "all") : "all";
  const conflictVisibleLimit = preserveConflictState ? (currentPanelState.conflictVisibleLimit || 0) : 0;
  const conflictChildLimits = preserveConflictState ? (currentPanelState.conflictChildLimits || {}) : {};
  const countryLoadedSections = preserveConflictState
    ? (currentPanelState.countryLoadedSections || ["country-section-general"])
    : ["country-section-general"];
  const countryActiveSection = preserveConflictState
    ? (currentPanelState.countryActiveSection || "country-section-general")
    : "country-section-general";
  const countryViewMode =
    currentPanelState.type === "country" && currentPanelState.code === countryCode
      ? (currentPanelState.countryViewMode || "full")
      : "full";
  currentPanelState = { type: "country", code: countryCode, fallbackName, timelineFilter, timelineCentury, timelineIntensity, timelineRelevance, timelineMode, conflictFilter, conflictRegion, conflictOutcome, conflictSide, conflictVisibleLimit, conflictChildLimits, countryViewMode, countryLoadedSections, countryActiveSection, countryLoadLanguage: currentLanguage };
  const conflictsSinceFormation = getConflictsSinceFormation(country);
  const shouldRenderMilitaryDetail =
    countryLoadedSections.includes("country-section-military")
    && countryViewMode !== "compact";
  if (shouldRenderMilitaryDetail) {
    await ensureConflictAliasesLoaded();
    if (renderToken !== countryPanelRenderToken) return;
  }
  const conflictGroups = shouldRenderMilitaryDetail ? buildConflictGroups(conflictsSinceFormation) : [];
  const conflictCountHint = getCountryConflictCount(country) || conflictsSinceFormation.length;
  const countrySectionDescriptors =
    typeof countryPanelUi.getSectionDescriptors === "function"
      ? countryPanelUi.getSectionDescriptors(currentLanguage)
      : [
          { id: "country-section-general", label: t("general") },
          { id: "country-section-history", label: t("history") },
          { id: "country-section-economy", label: t("economy") },
          { id: "country-section-military", label: t("military") },
          { id: "country-section-politics", label: t("politics") },
          { id: "country-section-relations", label: t("relations") },
          { id: "country-section-religion", label: t("religion") },
          { id: "country-section-sources", label: currentLanguage === "en" ? "Sources" : "Fuentes" }
        ];
  const viewModes = typeof countryPanelUi.getViewModes === "function"
    ? countryPanelUi.getViewModes(currentLanguage)
    : [
        { key: "full", label: currentLanguage === "en" ? "Full" : "Completa" },
        { key: "teaching", label: currentLanguage === "en" ? "Class" : "Docente" },
        { key: "compact", label: currentLanguage === "en" ? "Compact" : "Compacta" }
      ];
  const executiveSummary = typeof countryPanelUi.buildExecutiveSummary === "function"
    ? countryPanelUi.buildExecutiveSummary(country, { language: currentLanguage, formatNumber })
    : "";
  const notesKey = typeof countryPanelUi.getNotesStorageKey === "function"
    ? countryPanelUi.getNotesStorageKey(countryCode)
    : `geo-risk-country-notes:${countryCode || "unknown"}`;
  const previousNotes = document.querySelector("[data-country-notes]");
  const hasUnsavedNotes = previousNotes?.dataset.unsaved === "true" && previousNotes.dataset.countryNotes === countryCode;
  const storedNotes = countryCode ? readLocalPreference(notesKey, false) : "";
  const savedNotes = hasUnsavedNotes ? previousNotes.value : (storedNotes || "");
  const sectionQualityItems = typeof countryPanelUi.buildSectionQuality === "function"
    ? countryPanelUi.buildSectionQuality(country, currentLanguage)
    : [];

  if (typeof countryPanelUi.renderProfile !== "function") {
    throw new Error("El modulo diferido de ficha no expone renderProfile.");
  }

  const panel = document.getElementById("country-panel");
  if (!panel) {
    throw new Error("No se encontro el panel de ficha pais.");
  }

  const profileHtml = countryPanelUi.renderProfile({
    country,
    fallbackName,
    countryCode,
    symbolAssets,
    language: currentLanguage,
    viewMode: countryViewMode,
    viewModes,
    executiveSummary,
    sectionDescriptors: countrySectionDescriptors,
    activeSection: countryActiveSection,
    loadedSections: countryLoadedSections,
    overviewStats: getCountryOverviewStats(country),
    curationItems: getCountryCurationTodoItems(country, conflictGroups, conflictCountHint),
    curationActions: getCountryCurationActions(country, conflictGroups, conflictCountHint),
    conflictCount: conflictCountHint,
    conflicts: conflictsSinceFormation,
    conflictGroups,
    shouldRenderMilitaryDetail,
    savedNotes,
    sectionQualityItems,
    organizationCount: getCountryOrganizationCount(country),
    qualityConflictCount: conflictsSinceFormation.length,
    translate: t,
    noData: t("noData"),
    formatNumber,
    escapeHtml,
    renderers: {
      renderFlagVisual,
      renderCoatVisual,
      renderCapitalProfiles,
      renderLanguages,
      renderSubdivisionSummary,
      renderRelationChips,
      renderSymbolShowcase,
      renderCities,
      translateContinentName,
      translateHistoryText,
      renderTimeline,
      formatInflation,
      renderEconomyMiniMetrics,
      renderList,
      renderConflictOverview,
      renderRelatedConflictSummary,
      renderConflicts,
      renderOrganizations,
      renderRivals,
      renderRelationNetwork,
      renderReligionMiniMetrics,
      renderReligion
    }
  });

  const previousTrade = panel.querySelector("[data-country-trade]");
  const seriesPreserved = countryPanelUi.replaceProfileContent(panel, profileHtml, {
    preserveNavigationFocus: sameOpenProfile,
    preserveSeries
  });
  if (!seriesPreserved) {
    panel.querySelector("[data-load-country-series]")?.addEventListener("click", event => void showCountrySeries(event.currentTarget, countryCode));
  }
  const tradeRoot = panel.querySelector("[data-country-trade]");
  if (tradeRoot && tradeRoot !== previousTrade) {
    tradeRoot.querySelector("[data-load-country-trade]")?.addEventListener("click", event => void showCountryTrade(event.currentTarget, countryCode));
  }
  if (countryTradeRequest && !countryTradeRequest.root.isConnected) countryTradeRequest.controller.abort();

  countryPanelUi.bindRelationExplorer?.(panel, {
    language: currentLanguage,
    country,
    loadPeer: loadCountryDetail,
    openBilateral: peer => {
      closeCountryModal();
      void openBilateralComparison([countryCode, peer]);
    },
    openCountry: async code => {
      if (await openCountryByCode(code, countriesData[code]?.name)) {
        if (currentPanelState.code === code) await activateCountrySection("country-section-relations");
      }
    },
    normalizeText
  });
  for (const control of panel.querySelectorAll("[data-research-organization]")) {
    control.addEventListener("click", () => {
      closeCountryModal();
      void openResearch({ reference: { kind: "organization", id: control.dataset.researchOrganization,
        label: control.dataset.organizationLabel } });
    });
  }

  renderNewsHub(countryCode);

  const compareButton = document.getElementById("add-to-compare-button");
  if (compareButton && countryCode) {
    compareButton.addEventListener("click", () => addCountryToCompare(countryCode));
    syncCountryCompareButton(countryCode);
  }
  const notesInput = document.querySelector("[data-country-notes]");
  if (notesInput && countryCode) {
    const notesStatus = document.querySelector("[data-country-notes-status]");
    const unsavedMessage = currentLanguage === "en"
      ? "Not saved. Copy your notes before closing this profile or changing country."
      : "No se guardaron. Copia las notas antes de cerrar esta ficha o cambiar de pais.";
    notesInput.dataset.unsaved = String(hasUnsavedNotes);
    if (notesStatus && (hasUnsavedNotes || storedNotes === false)) {
      notesStatus.textContent = hasUnsavedNotes ? unsavedMessage : (currentLanguage === "en"
        ? "Saved notes could not be read. They have not been deleted."
        : "No se pudieron leer las notas guardadas. No se borraron.");
    }
    notesInput.addEventListener("input", event => {
      const saved = writeLocalPreference(notesKey, event.target.value || "", false);
      notesInput.dataset.unsaved = String(!saved);
      if (notesStatus) {
        notesStatus.textContent = saved ? (currentLanguage === "en" ? "Notes saved." : "Notas guardadas.") : unsavedMessage;
      }
    });
  }
  const primaryActions = panel.querySelector(".country-primary-actions");
  if (primaryActions && countryCode) {
    const link=document.createElement("button");
    link.type="button";
    link.className="panel-action-button";
    const previous=networkReturn?.code===countryCode ? networkReturn.context : null;
    link.textContent=currentLanguage==="en" ? (previous?"Return to network":"Relationship network") : (previous?"Volver a la red":"Red de vínculos");
    link.addEventListener("click",()=>{
      networkReturn=undefined;
      closeCountryModal();
      void openNetwork(previous || {codes:[countryCode]});
    });
    primaryActions.append(link);
    addResearchAction(primaryActions, () => {
      closeCountryModal();
      void openResearch({ reference: researchCountry(countryCode, country) });
    });
  }

  renderThemeSummary();
  openCountryModal();
  } catch (error) {
    if (renderToken !== countryPanelRenderToken) return;
    console.error(`No se pudo renderizar la ficha de ${country?.name || fallbackName || "pais"}:`, error);
    const countryCode = getCountryCodeByObject(country);
    currentPanelState = { type: "country", code: countryCode, fallbackName };
    document.getElementById("country-panel").innerHTML = `
      <div class="country-title">
        ${renderFlagVisual(countryCode, country?.name || fallbackName || "Pais", "country-flag", symbolAssets.flagSrc)}
        <div class="country-heading">
          <h2>${escapeHtml(country?.name || fallbackName || "Pais")}</h2>
          <p class="country-official-name">${escapeHtml(country?.general?.officialName || country?.name || fallbackName || t("noData"))}</p>
        </div>
        ${renderCoatVisual(countryCode, `${country?.name || fallbackName || "Pais"} escudo`, symbolAssets.coatSrc)}
      </div>
      <div class="country-overview-grid relation-overview-grid">
        <div class="overview-card"><span class="overview-label">${t("population")}</span><strong class="overview-value">${formatNumber(country?.general?.population || 0)}</strong></div>
        <div class="overview-card"><span class="overview-label">${t("continent")}</span><strong class="overview-value">${escapeHtml(translateContinentName(country?.continent || "Unknown"))}</strong></div>
      </div>
      <p><b>${currentLanguage === "en" ? "Official name" : "Nombre oficial"}:</b> ${escapeHtml(country?.general?.officialName || country?.name || fallbackName || t("noData"))}</p>
      <p><b>${t("politicalSystem")}:</b> ${escapeHtml(country?.politics?.system || t("noData"))}</p>
      <p><b>${t("gdp")}:</b> ${country?.economy?.gdp ? `US$ ${formatNumber(Math.round(country.economy.gdp))}` : t("noData")}</p>
      <p><b>${t("inflation")}:</b> ${formatInflation(country?.economy?.inflation)}</p>
      <p class="data-source-note">${currentLanguage === "en" ? "The full tab could not be rendered, but the country was identified correctly." : "La ficha completa no pudo renderizarse, pero el pais fue identificado correctamente."}</p>
    `;
    renderNewsHub(countryCode);
    renderThemeSummary();
    openCountryModal();
  }
}

function renderContinent(continent, countries) {
  countryPanelRenderToken += 1;
  const timelineFilter =
    currentPanelState.type === "continent" && currentPanelState.continent === continent
      ? (currentPanelState.timelineFilter || "all")
      : "all";
  const timelineCentury =
    currentPanelState.type === "continent" && currentPanelState.continent === continent
      ? (currentPanelState.timelineCentury || "all")
      : "all";
  const timelineIntensity =
    currentPanelState.type === "continent" && currentPanelState.continent === continent
      ? (currentPanelState.timelineIntensity || "all")
      : "all";
  const timelineRelevance =
    currentPanelState.type === "continent" && currentPanelState.continent === continent
      ? (currentPanelState.timelineRelevance || "all")
      : "all";
  const timelineMode =
    currentPanelState.type === "continent" && currentPanelState.continent === continent
      ? (currentPanelState.timelineMode || "full")
      : "full";
  currentPanelState = { type: "continent", continent, countries, timelineFilter, timelineCentury, timelineIntensity, timelineRelevance, timelineMode };
  const totalPopulation = countries.reduce(
    (sum, country) => sum + (country.general?.population || 0),
    0
  );
  const aggregateTimeline = buildAggregateTimeline(countries, continent);

  document.getElementById("country-panel").innerHTML = `
    <h2>${continent}</h2>
    <p><b>${t("population")} total:</b> ${formatNumber(totalPopulation)}</p>
    <p><b>${currentLanguage === "en" ? "Countries shown" : "Cantidad de paises mostrados"}:</b> ${countries.length}</p>
    <p><b>${currentLanguage === "en" ? "Countries in this continent" : "Paises del continente"}:</b></p>
    ${renderCountryActionList(countries, country => formatNumber(country.general?.population || 0))}
    <p><b>${currentLanguage === "en" ? "Regional timeline" : "Timeline regional"}:</b></p>
    ${renderTimelineCollection(aggregateTimeline)}
  `;

  renderNewsHub();

  renderThemeSummary();
  openCountryModal();
}

function renderReligionSelection(religionName, countries, totalNominal) {
  countryPanelRenderToken += 1;
  currentPanelState = { type: "religion", religionName, countries, totalNominal };
  const denominationMode = isKnownReligionDenomination(religionName);
  document.getElementById("country-panel").innerHTML = `
    <h2>${religionName}</h2>
    <div class="country-overview-grid relation-overview-grid">
      <div class="overview-card">
        <span class="overview-label">${denominationMode
          ? (currentLanguage === "en" ? "Countries recorded" : "Paises registrados")
          : (currentLanguage === "en" ? "Majority countries" : "Paises con mayoria")}</span>
        <strong class="overview-value">${formatNumber(countries.length)}</strong>
      </div>
      <div class="overview-card">
        <span class="overview-label">${currentLanguage === "en" ? "Estimated population" : "Poblacion estimada"}</span>
        <strong class="overview-value">${formatNumber(Math.round(totalNominal || 0))}</strong>
      </div>
    </div>
    <p><b>${denominationMode
      ? (currentLanguage === "en" ? "Estimated population in countries with this denomination" : "Poblacion estimada en paises con esta denominacion")
      : (currentLanguage === "en" ? "Estimated population where it is the majority" : "Poblacion estimada en paises donde es mayoritaria")}:</b> ${formatNumber(Math.round(totalNominal || 0))}</p>
    <p><b>${currentLanguage === "en" ? "Share of world population" : "Porcentaje de la poblacion mundial"}:</b> ${formatPercentage(worldPopulationTotal ? (totalNominal / worldPopulationTotal) * 100 : 0)}</p>
    <p><b>${denominationMode
      ? (currentLanguage === "en" ? "Countries and territories with this denomination recorded" : "Paises y territorios con esta denominacion registrada")
      : (currentLanguage === "en" ? "Countries and territories where it is the majority religion" : "Paises y territorios donde es la religion mayoritaria")}:</b></p>
    ${renderCountryActionList(countries, country => {
      const percentage = country.religion?.composition
        ? Math.round(getReligionSelectionNominalPopulation(country, religionName) / Math.max(country.general?.population || 1, 1) * 1000) / 10
        : 0;
      return percentage ? `${percentage}%` : "";
    })}
  `;

  renderNewsHub();

  renderThemeSummary();
  openCountryModal();
}

function renderEmpty(name) {
  countryPanelRenderToken += 1;
  currentPanelState = { type: "empty", name };
  document.getElementById("country-panel").innerHTML = `
    <h2>${escapeHtml(name)}</h2>
    <div class="empty-state-card">
      <strong>${currentLanguage === "en" ? "Profile not curated yet" : "Ficha todavia no curada"}</strong>
      <p>${currentLanguage === "en"
        ? "GeoRisk identified the map entity, but there is no structured local profile for it yet."
        : "GeoRisk identifico la entidad del mapa, pero todavia no hay una ficha local estructurada para este caso."}</p>
      <span>${currentLanguage === "en" ? "Suggested next step: add aliases and baseline data." : "Siguiente paso sugerido: agregar aliases y datos base."}</span>
    </div>
  `;

  renderNewsHub();

  renderThemeSummary();
  closeCountryModal();
}

function getRenderProfileLabel() {
  const preset = getPerformancePreset();
  const runtimeLabel = runtimeGetRenderProfileText({
    language: currentLanguage,
    isMobile: isMobileLayout(),
    currentMapMode,
    resolutionScale: preset.resolutionScale
  });
  return `${runtimeLabel} · ${getQualityPresetLabel()}`;
}

function recordMapDegradation(reason, details = {}) {
  reducedPerformanceMode = true;
  reducedPerformanceReason = reason;
  mapDegradationLog.add(reason, {
    mode: currentMapMode,
    theme: currentTheme,
    qualityPreset,
    ...details
  });
  updateAppStatusPanel(details);
}

function updateAppStatusPanel(extra = {}) {
  const renderChip = document.getElementById("render-profile-chip");
  const datasetChip = document.getElementById("dataset-health-chip");

  if (renderChip) {
    const fpsSuffix = typeof extra.fps === "number"
      ? ` · ${Math.round(extra.fps)} FPS`
      : "";
    const modeLabel = {
      default: currentLanguage === "en" ? "explore" : "exploracion",
      analysis: currentLanguage === "en" ? "analysis" : "analisis",
      encyclopedia: currentLanguage === "en" ? "encyclopedia" : "enciclopedia",
      presentation: currentLanguage === "en" ? "presentation" : "presentacion"
    }[appMode] || appMode;
    const reducedLabel = typeof mapCore.getReducedPerformanceLabel === "function"
      ? mapCore.getReducedPerformanceLabel({
          language: currentLanguage,
          active: reducedPerformanceMode,
          reason: reducedPerformanceReason
        })
      : (reducedPerformanceMode ? (currentLanguage === "en" ? "Reduced performance mode" : "Modo rendimiento reducido") : "");
    const reducedSuffix = reducedPerformanceMode ? ` · ${escapeHtml(reducedLabel)}` : "";
    renderChip.innerHTML = `<strong>${currentLanguage === "en" ? "Render" : "Render"}:</strong> ${escapeHtml(getRenderProfileLabel())} · ${escapeHtml(modeLabel)}${fpsSuffix}${reducedSuffix}`;
  }

  if (datasetChip) {
    const countries = getCountryValues();
    const total = countries.length;
    const avgQuality = total
      ? Math.round(countries.reduce((sum, country) => sum + (country.metadata?.quality?.score || 0), 0) / total)
      : 0;
    const loadStateParts = [
      deferredDataStatus.countryIndex ? (currentLanguage === "en" ? "index" : "indice") : null,
      deferredDataStatus.runtimeCuration ? (currentLanguage === "en" ? "curation" : "curaduria") : null,
      deferredDataStatus.wikipediaConflicts ? (currentLanguage === "en" ? "conflicts" : "conflictos") : null,
      currentLanguage === "en" ? "details on demand" : "detalle bajo demanda"
    ].filter(Boolean);
    const trustLabel = currentLanguage === "en" ? "sources by section" : "fuentes por seccion";
    const estimatedLabel = currentLanguage === "en" ? "estimates marked" : "estimados marcados";
    datasetChip.title = currentLanguage === "en"
      ? "Open dataset health: quality score, sources, estimates and pending curation."
      : "Abrir salud del dataset: calidad, fuentes, estimaciones y curaduria pendiente.";
    datasetChip.innerHTML = `<strong>${currentLanguage === "en" ? "Data" : "Datos"}:</strong> ${currentLanguage === "en" ? "validated" : "validado"} · ${avgQuality}/100 · ${total} ${currentLanguage === "en" ? "entries" : "entradas"} · ${trustLabel} · ${estimatedLabel} · ${escapeHtml(loadStateParts.join(" / "))}`;
  }
}

function showFatalError(message) {
  const banner = document.getElementById("fatal-error-banner");
  if (!banner) {
    return;
  }

  banner.hidden = false;
  banner.textContent = message;
  const reloadLink = document.createElement("a");
  reloadLink.href = window.location.href;
  reloadLink.textContent = currentLanguage === "en" ? "Reload" : "Recargar";
  banner.append(reloadLink);
}

function registerCountryAlias(alias, value, overwrite = false) {
  buildCountryLookupVariants(alias).forEach(variant => {
    if (overwrite || !countryAliases.has(variant) || countryAliases.get(variant) === value) {
      countryAliases.set(variant, value);
    }
  });
}

function registerFeatureNameAliases(featureNameByCode = {}) {
  Object.entries(featureNameByCode).forEach(([code, featureName]) => {
    if (!featureName || !countriesData[code]) {
      return;
    }

    registerCountryAlias(featureName, code, true);
  });
}

function registerReligionAlias(alias, value) {
  const normalizedAlias = normalizeText(alias);

  if (!normalizedAlias) {
    return;
  }

  religionAliases.set(normalizedAlias, value);
}

function registerLookupAlias(map, alias, value) {
  const normalizedAlias = normalizeText(alias);

  if (!normalizedAlias) {
    return;
  }

  map.set(normalizedAlias, value);
}

function registerSuggestion(label, type, value, subtitle, aliases = []) {
  const normalizedLabel = normalizeText(label);
  if (!normalizedLabel) {
    return;
  }

  const normalizedAliases = aliases.map(normalizeText).filter(Boolean);
  const existing = suggestionItems.find(
    item => item.type === type && item.normalizedLabel === normalizedLabel && item.value === value
  );
  if (existing) {
    existing.normalizedAliases = [...new Set([...existing.normalizedAliases, ...normalizedAliases])];
    return;
  }

  suggestionItems.push({
    label,
    normalizedLabel,
    normalizedAliases: [...new Set(normalizedAliases)],
    type,
    value,
    subtitle
  });
}

function getCountryLanguages(country) {
  return Array.isArray(country?.general?.languages) ? country.general.languages.filter(Boolean) : [];
}

function getCountryBlocs(country) {
  const relations = country?.politics?.relations || {};
  return uniqueNormalizedList([
    ...(relations.blocs || []),
    ...(relations.militaryBlocs || []),
    ...(relations.economicBlocs || []),
    ...(relations.diplomaticBlocs || [])
  ].map(normalizeCategoryLabel));
}

function getCountryConflictsForSearch(country) {
  return Array.isArray(country?.military?.conflicts)
    ? country.military.conflicts
    : (Array.isArray(country?.conflicts) ? country.conflicts : []);
}

function getConflictLabel(conflict) {
  return normalizeCategoryLabel(conflict?.name || conflict);
}

function getConflictAliasList(conflict) {
  const label = getConflictLabel(conflict);
  const aliases = [label];
  const normalized = normalizeText(label);
  if (normalized.includes("guerra")) {
    aliases.push(label.replace(/guerra/ig, "conflicto"));
  }
  if (normalized.includes("battle")) {
    aliases.push(label.replace(/battle/ig, "batalla"));
  }
  return uniqueNormalizedList(aliases);
}

function getHistoryPeriodLabelFromYear(year) {
  const numericYear = Number(year) || 0;
  if (!numericYear) {
    return "";
  }
  if (numericYear >= 2000) return "Siglo XXI";
  if (numericYear >= 1900) return "Siglo XX";
  if (numericYear >= 1800) return "Siglo XIX";
  if (numericYear >= 1500) return "Edad Moderna";
  if (numericYear >= 500) return "Edad Media";
  return "Antiguedad";
}

function getCountriesByLanguage(languageLabel) {
  return getCountryValues()
    .filter(country => getCountryLanguages(country).some(language => normalizeText(language) === normalizeText(languageLabel)))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByBloc(blocLabel) {
  return getCountryValues()
    .filter(country => getCountryBlocs(country).some(bloc => normalizeText(bloc) === normalizeText(blocLabel)))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByMetropole(metropoleLabel) {
  return getCountryValues()
    .filter(country => normalizeText(country?.politics?.relations?.exMetropole) === normalizeText(metropoleLabel))
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByConflict(conflictLabel) {
  return getCountryValues()
    .filter(country =>
      getCountryConflictsForSearch(country).some(conflict =>
        getConflictAliasList(conflict).some(alias => normalizeText(alias) === normalizeText(conflictLabel))
      )
    )
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByPeriod(periodLabel) {
  return getCountryValues()
    .filter(country => {
      const year = country?.history?.year;
      if (getHistoryPeriodLabelFromYear(year) === periodLabel) {
        return true;
      }

      return (country?.history?.events || []).some(event => getHistoryPeriodLabelFromYear(event?.year) === periodLabel);
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function pushSearchHistory(query) {
  const normalized = normalizeText(query);
  if (!normalized) {
    return;
  }
  searchHistory = [query.trim(), ...searchHistory.filter(item => normalizeText(item) !== normalized)].slice(0, 10);
  writeLocalPreference(STORAGE_KEYS.searchHistory, JSON.stringify(searchHistory), false);
  renderSearchMemory();
}

function saveCurrentSearch(query) {
  const normalized = normalizeText(query);
  if (!normalized) {
    return;
  }
  savedSearches = [query.trim(), ...savedSearches.filter(item => normalizeText(item) !== normalized)].slice(0, 12);
  writeLocalPreference(STORAGE_KEYS.savedSearches, JSON.stringify(savedSearches));
  renderSearchMemory();
}

function renderSearchQueryChips(filters = null, noResults = false) {
  const container = document.getElementById("search-query-chips");
  if (!container) {
    return;
  }

  const chips = [];
  if (noResults) chips.push(currentLanguage === "en" ? "No matches. Edit the query or remove a condition." : "Sin coincidencias. Editá la consulta o quitá una condición.");
  if (filters?.continent) chips.push(translateContinentName(filters.continent));
  if (filters?.religion) chips.push(filters.religion);
  if (filters?.system) chips.push(filters.system.replace(/^__|__$/g, ""));
  if (filters?.organization) chips.push(filters.organization);
  if (filters?.historyType) chips.push(filters.historyType);
  if (filters?.origin) chips.push(filters.origin.replace(/^__|__$/g, ""));
  if (filters?.rival) chips.push(filters.rival);
  if (filters?.language) chips.push(`${currentLanguage === "en" ? "Language" : "Idioma"}: ${filters.language}`);
  if (filters?.bloc) chips.push(`${currentLanguage === "en" ? "Bloc" : "Bloque"}: ${filters.bloc}`);
  if (filters?.metropole) chips.push(`${currentLanguage === "en" ? "Metropole" : "Metropoli"}: ${filters.metropole}`);
  if (filters?.period) chips.push(filters.period);
  if (filters?.conflict) chips.push(filters.conflict);
  if (filters?.minPopulation && !filters.numeric?.some(item => item.metric === "population")) chips.push(`Min ${compactNumber(filters.minPopulation)}`);
  const metricLabels = currentLanguage === "en"
    ? { population: "Population", gdp: "GDP (US$)", gdpPerCapita: "GDP per capita (US$)", formation: "Formation year" }
    : { population: "Población", gdp: "PBI (US$)", gdpPerCapita: "PBI per cápita (US$)", formation: "Año de formación" };
  for (const item of filters?.numeric || []) {
    const dateOrNumber = item.metric === "formation" ? formatHistoricalYear : formatNumber;
    chips.push(`${metricLabels[item.metric]} ${item.op === "between" ? `${dateOrNumber(item.min)}–${dateOrNumber(item.max)}` : `${item.op} ${dateOrNumber(item.min)}`}`);
  }

  if (!chips.length) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }

  container.hidden = false;
  container.innerHTML = chips.map(chip => `<span class="search-chip">${escapeHtml(chip)}</span>`).join("");
}

function renderSearchMemory({ reveal = true } = {}) {
  const wrapper = document.getElementById("search-memory");
  const historyList = document.getElementById("search-history-list");
  const savedList = document.getElementById("saved-search-list");
  if (!wrapper || !historyList || !savedList) {
    return;
  }

  const historyItems = searchHistory.slice(0, 6);
  const savedItems = savedSearches.slice(0, 6);
  wrapper.hidden = !reveal || (!historyItems.length && !savedItems.length);

  historyList.innerHTML = historyItems
    .map(item => `<button type="button" class="search-memory-chip" data-search-memory="${escapeHtml(item)}">${escapeHtml(item)}</button>`)
    .join("");
  savedList.innerHTML = savedItems
    .map(item => `<button type="button" class="search-memory-chip" data-search-memory="${escapeHtml(item)}">${escapeHtml(item)}</button>`)
    .join("");
}

function getReligionFamilyByName(religionName) {
  const normalizedName = normalizeText(religionName);
  return (
    RELIGION_FAMILY_RULES.find(rule =>
      rule.matches.some(token => normalizedName.includes(normalizeText(token)))
    ) || null
  );
}

function getReligionKeyAndLabel(religionName) {
  const family = getReligionFamilyByName(religionName);
  if (family) {
    return {
      key: family.key,
      label: family.label
    };
  }

  return {
    key: normalizeText(religionName),
    label: religionName
  };
}

function formatReligionDenominationLabel(denominationName, familyLabel) {
  const normalizedName = normalizeText(denominationName);
  const normalizedFamily = normalizeText(familyLabel);

  if (!normalizedName) {
    return familyLabel;
  }

  const genericPatterns = [
    /^cristian(os|as)?$/,
    /^musulman(es|as)?$/,
    /^islam$/,
    /^hindu(es)?$/,
    /^budista(s)?$/,
    /^judi(o|a|os|as)$/,
    /^sij(s)?$/,
    /^sintoista(s)?$/,
    /^zoroastro(s)?$/,
    /^ateos agnosticos sin afiliacion$/,
    /^otras religiones$/
  ];

  if (normalizedName === normalizedFamily || genericPatterns.some(pattern => pattern.test(normalizedName))) {
    return familyLabel;
  }

  const escapedFamilyLabel = familyLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  let branch = String(denominationName || "")
    .replace(new RegExp(`^${escapedFamilyLabel}\\s*`, "i"), "")
    .replace(new RegExp(`^${escapedFamilyLabel}\\s*\\/\\s*`, "i"), "")
    .replace(/^Cristianos?\s+/i, "")
    .replace(/^Cristianismo\s+/i, "")
    .replace(/^Musulmanes?\s+/i, "")
    .replace(/^Islam(ismo)?\s+/i, "")
    .replace(/^Hindues?\s+/i, "")
    .replace(/^Budistas?\s+/i, "")
    .replace(/^Judios?\s+/i, "")
    .replace(/^Sijs?\s+/i, "")
    .replace(/^Sintoistas?\s+/i, "")
    .replace(/^Zoroastros?\s+/i, "")
    .trim();

  if (!branch) {
    return familyLabel;
  }

  return toDisplayTitleCase(branch);
}

function getReligionFamilyTotals(country) {
  const composition = Array.isArray(country?.religion?.composition) ? country.religion.composition : [];
  const summary = country?.religion?.summary || "";

  if (!composition.length && summary) {
    const religionInfo = getReligionKeyAndLabel(summary);
    return [
      {
        key: religionInfo.key,
        label: religionInfo.label,
        percentage: 100
      }
    ];
  }

  const totals = new Map();

  composition.forEach(entry => {
    if (!entry?.name) {
      return;
    }

    const religionInfo = getReligionKeyAndLabel(entry.name);
    const current = totals.get(religionInfo.key) || {
      key: religionInfo.key,
      label: religionInfo.label,
      percentage: 0
    };

    current.percentage += Number(entry.percentage) || 0;
    totals.set(religionInfo.key, current);
  });

  return [...totals.values()].sort((a, b) => b.percentage - a.percentage);
}

function getMajorityReligionGroups(country) {
  const totals = getReligionFamilyTotals(country);
  if (!totals.length) {
    return [];
  }

  const maxPercentage = totals[0].percentage || 0;
  if (!maxPercentage) {
    return [];
  }

  return totals.filter(entry => entry.percentage === maxPercentage);
}

function isReligionMajorityInCountry(country, religionName) {
  const requestedReligion = getReligionKeyAndLabel(religionName);
  return getMajorityReligionGroups(country).some(entry => entry.key === requestedReligion.key);
}

function getReligionNominalPopulation(country, religionName) {
  const population = country.general?.population || 0;
  const requestedReligion = getReligionKeyAndLabel(religionName);
  const match = getReligionFamilyTotals(country).find(entry => entry.key === requestedReligion.key);
  return population * (((match?.percentage) || 0) / 100);
}

function getReligionDenominationPercentage(country, denominationName) {
  const requested = normalizeText(denominationName);
  if (!requested) {
    return 0;
  }

  return getReligionCompositionForDisplay(country?.religion).reduce((sum, entry) => {
    if (!entry?.name) {
      return sum;
    }
    const family = getReligionKeyAndLabel(entry.name);
    const denominationLabel = formatReligionDenominationLabel(entry.name, family.label);
    const candidates = [entry.name, denominationLabel].map(normalizeText);
    return candidates.includes(requested)
      ? sum + (Number(entry.percentage) || 0)
      : sum;
  }, 0);
}

function getReligionDenominationNominalPopulation(country, denominationName) {
  const population = country.general?.population || 0;
  return population * (getReligionDenominationPercentage(country, denominationName) / 100);
}

function getReligionDenominationMatches(denominationName) {
  return getCountryValues()
    .filter(country => getReligionDenominationPercentage(country, denominationName) > 0)
    .sort((a, b) =>
      getReligionDenominationNominalPopulation(b, denominationName) -
      getReligionDenominationNominalPopulation(a, denominationName)
    );
}

function isKnownReligionDenomination(religionName) {
  return religionDenominationAliases.has(normalizeText(religionName));
}

function getReligionSelectionNominalPopulation(country, religionName) {
  return isKnownReligionDenomination(religionName)
    ? getReligionDenominationNominalPopulation(country, religionName)
    : getReligionNominalPopulation(country, religionName);
}

function getReligionThemeKey(country) {
  const [majority] = getMajorityReligionGroups(country);
  return majority?.key || "otras";
}

function getPoliticalThemeInfo(country) {
  const system = normalizeText(normalizePoliticalSystemCategory(country.politics?.system));

  if (!system) {
    return { key: "otros", label: "Otros" };
  }

  if (system.includes("teocracia")) {
    return { key: "teocracia", label: "Teocracias" };
  }

  if (system.includes("semipresid")) {
    return { key: "semipresidencialismo", label: "Semipresidencialismos" };
  }

  if (system.includes("monarquia absoluta")) {
    return { key: "monarquia_absoluta", label: "Monarquias absolutas" };
  }

  if (system.includes("monarquia constitucional")) {
    return { key: "monarquia_constitucional", label: "Monarquias constitucionales" };
  }

  if (system.includes("parlament")) {
    return { key: "parlamentarismo", label: "Parlamentarismos" };
  }

  if (system.includes("presidenc")) {
    return { key: "presidencialismo", label: "Presidencialismos" };
  }

  return { key: "otros", label: "Otros" };
}

function getPopulationThemeInfo(country) {
  const population = country.general?.population || 0;
  return THEME_STYLES.population.find(bucket => population >= bucket.min) || THEME_STYLES.population.at(-1);
}

function getBucketThemeInfo(value, buckets) {
  return buckets.find(bucket => value >= bucket.min) || buckets.at(-1);
}

function getCountryConflictCount(country) {
  const declaredCount = Number(country?.military?.conflictCount || country?.metadata?.publicProfile?.conflictCount || 0);
  if (declaredCount > 0) {
    return declaredCount;
  }
  if (Array.isArray(country?.military?.conflicts)) {
    return country.military.conflicts.length;
  }
  return Array.isArray(country?.conflicts) ? country.conflicts.length : 0;
}

function getCountryWarParticipationCount(country) {
  const code = country?.code || getCountryCodeByObject(country) || country?.name || "";
  const conflictCount = getCountryConflictCount(country);
  const cacheKey = `${code}:${countriesDataRevision}:${conflictCount}`;
  if (!warParticipationCountCache.has(cacheKey)) {
    const estimatedCount = hasCompleteCountryConflicts(country) && conflictRulesReady
      ? buildConflictGroups(getConflictsSinceFormation(country)).length
      : conflictCount;
    warParticipationCountCache.set(cacheKey, estimatedCount);
  }
  return warParticipationCountCache.get(cacheKey);
}

function getCountryOrganizationCount(country) {
  return Array.isArray(country?.politics?.organizations) ? country.politics.organizations.length : 0;
}

function getCountryRivalCount(country) {
  const currentRivals = country?.politics?.relations?.currentRivals;
  if (Array.isArray(currentRivals)) {
    return uniqueNormalizedList(currentRivals).length;
  }
  return (country?.politics?.rivals || []).filter(rival =>
    typeof rival === "string" || rival?.type === "actual"
  ).length;
}

function getCountryReligionDiversity(country) {
  return getReligionCompositionForDisplay(country?.religion).length;
}

function getCountryMilitaryActive(country) {
  return Number(country?.military?.active) || 0;
}

function getCountryFormationYear(country) {
  return Number(country?.history?.year) || 0;
}

function getCountryExportBreadth(country) {
  return Array.isArray(country?.economy?.exports) ? country.economy.exports.filter(Boolean).length : 0;
}

function getCountryIndustryBreadth(country) {
  return Array.isArray(country?.economy?.industries) ? country.economy.industries.filter(Boolean).length : 0;
}

function getCountryQualityScore(country) {
  return Number(country?.metadata?.quality?.score) || 0;
}

function getCountryLanguageDiversity(country) {
  return Array.isArray(country?.general?.languages) ? country.general.languages.filter(Boolean).length : 0;
}

function getCountryDiplomaticReach(country) {
  const relations = country?.politics?.relations || {};
  const organizations = getCountryOrganizationCount(country);
  const blocs = getCountryBlocs(country).length;
  const allies = (relations.militaryAllies || []).length + (relations.economicPartners || []).length + (relations.diplomaticPartners || []).length;
  const rivals = uniqueNormalizedList([...(relations.currentRivals || []), ...(relations.historicalRivals || [])]).length;
  const disputes = uniqueNormalizedList([...(relations.disputes || []), ...(relations.disputedTerritories || [])]).length;
  return organizations + blocs + allies + Math.min(rivals, 6) + disputes;
}

function getCountryCapitalShare(country) {
  const capitalPopulation = Number(country?.general?.capital?.population) || 0;
  const population = Number(country?.general?.population) || 0;
  if (!capitalPopulation || !population) {
    return 0;
  }
  return (capitalPopulation / population) * 100;
}

function clampThemeValue(value, min, max) {
  if (!Number.isFinite(value)) {
    return min;
  }
  return Math.min(max, Math.max(min, value));
}

function getCountryApproxAreaKm2ByCode(code) {
  if (typeof countryAreaCache[code] === "number") {
    return countryAreaCache[code];
  }

  const layer = countryLayers.get(code);
  const rect = layer?.getBounds?.();
  if (!rect) {
    countryAreaCache[code] = 0;
    return 0;
  }

  const earthRadiusKm = 6371;
  const width = Math.abs(Cesium.Math.negativePiToPi(rect.east - rect.west));
  const latFactor = Math.abs(Math.sin(rect.north) - Math.sin(rect.south));
  const area = Math.abs(earthRadiusKm * earthRadiusKm * width * latFactor);
  countryAreaCache[code] = area;
  return area;
}

function getCountryPopulationDensity(country, code) {
  const population = Number(country?.general?.population) || 0;
  const area = getCountryApproxAreaKm2ByCode(code);
  if (!population || !area) {
    return 0;
  }
  return population / area;
}

function getCountryUrbanizationShare(country) {
  const population = Number(country?.general?.population) || 0;
  if (!population) {
    return 0;
  }

  const cityPopulation = (country?.general?.cities || [])
    .map(city => Number(city?.population) || 0)
    .filter(value => value > 0)
    .sort((a, b) => b - a)
    .slice(0, 3)
    .reduce((sum, value) => sum + value, 0);

  return clampThemeValue((cityPopulation / population) * 100, 0, 100);
}

function getCountryPopulationGrowth(country, code) {
  if (typeof populationGrowthByCode[code] === "number") {
    return populationGrowthByCode[code];
  }

  const urbanization = getCountryUrbanizationShare(country);
  const inflation = Number(country?.economy?.inflation) || 0;
  const conflicts = getCountryConflictCount(country);
  const estimate = 0.4 + Math.min(2.6, urbanization / 28) - Math.min(1.8, Math.abs(inflation) / 35) - Math.min(1.4, conflicts / 18);
  return clampThemeValue(estimate, -2.5, 4.5);
}

function getCountryLifeExpectancyEstimate(country, code) {
  const gdpPerCapita = Number(country?.economy?.gdpPerCapita) || 0;
  const urbanization = getCountryUrbanizationShare(country);
  const inflation = Number(country?.economy?.inflation) || 0;
  const conflicts = getCountryConflictCount(country);
  const continentAdjustments = {
    Europe: 3.2,
    Oceania: 2.8,
    America: 1.4,
    Asia: 0.7,
    Africa: -3.6,
    Antarctica: -2
  };
  const estimate = 47
    + Math.min(22, Math.log10(gdpPerCapita + 1) * 6.1)
    + Math.min(11, urbanization * 0.14)
    + (continentAdjustments[country?.continent] || 0)
    - Math.min(7.5, conflicts * 0.18)
    - Math.min(4.5, Math.abs(inflation) / 12);
  return clampThemeValue(estimate, 45, 85);
}

function getCountryUnemploymentEstimate(country, code) {
  const gdpPerCapita = Number(country?.economy?.gdpPerCapita) || 0;
  const inflation = Number(country?.economy?.inflation) || 0;
  const conflicts = getCountryConflictCount(country);
  const industryBreadth = getCountryIndustryBreadth(country);
  const populationGrowth = getCountryPopulationGrowth(country, code);
  const estimate = 14
    - Math.min(7, Math.log10(gdpPerCapita + 1))
    + Math.min(8, Math.abs(inflation) / 10)
    + Math.min(6, conflicts * 0.16)
    - Math.min(4.5, industryBreadth * 0.32)
    + Math.max(0, populationGrowth - 1.4) * 1.3;
  return clampThemeValue(estimate, 1.8, 28);
}

function getCountryDebtEstimate(country) {
  const gdpPerCapita = Number(country?.economy?.gdpPerCapita) || 0;
  const conflicts = getCountryConflictCount(country);
  const organizations = getCountryOrganizationCount(country);
  const rivals = getCountryRivalCount(country);
  const estimate = 24
    + Math.min(52, Math.log10(gdpPerCapita + 1) * 9.5)
    + Math.min(24, organizations * 0.75)
    + Math.min(18, conflicts * 0.45)
    + Math.min(10, rivals * 0.85);
  return clampThemeValue(estimate, 8, 165);
}

function getCountryMilitarySpendingEstimate(country) {
  const population = Number(country?.general?.population) || 0;
  const active = getCountryMilitaryActive(country);
  const conflicts = getCountryConflictCount(country);
  const rivals = getCountryRivalCount(country);
  const blocCount = (country?.politics?.relations?.militaryBlocs || []).length;
  const perThousand = population ? (active / population) * 1000 : 0;
  const estimate = 0.6 + (perThousand * 0.18) + (conflicts * 0.06) + (rivals * 0.1) + (blocCount * 0.35);
  return clampThemeValue(estimate, 0.3, 10.5);
}

function getCountryExportVolumeEstimate(country) {
  const gdp = Number(country?.economy?.gdp) || 0;
  const breadth = getCountryExportBreadth(country);
  const organizations = getCountryOrganizationCount(country);
  const resourceKey = getCountryNaturalResourceThemeKey(country);
  const baseRatio = 0.08 + Math.min(0.42, breadth * 0.035) + Math.min(0.08, organizations * 0.004);
  const resourceBonus = ["energeticos", "mineros", "agropecuarios"].includes(resourceKey) ? 0.1 : resourceKey === "diversificados" ? 0.14 : 0.04;
  return gdp * Math.min(0.85, baseRatio + resourceBonus);
}

function getCountryGdpPppEstimate(country) {
  const gdp = Number(country?.economy?.gdp) || 0;
  const gdpPerCapita = Number(country?.economy?.gdpPerCapita) || 0;
  const continentMultipliers = {
    Africa: 1.18,
    Asia: 1.12,
    America: 1.04,
    Europe: 0.98,
    Oceania: 1.01,
    Antarctica: 1
  };
  let multiplier = 1.08;
  if (gdpPerCapita < 3000) multiplier = 2.55;
  else if (gdpPerCapita < 8000) multiplier = 2.1;
  else if (gdpPerCapita < 15000) multiplier = 1.72;
  else if (gdpPerCapita < 30000) multiplier = 1.42;
  else if (gdpPerCapita < 50000) multiplier = 1.22;
  multiplier *= continentMultipliers[country?.continent] || 1;
  return gdp * multiplier;
}

function getCountryInflationHistoryScore(country) {
  const inflation = Number(country?.economy?.inflation) || 0;
  const historyType = normalizeText(country?.history?.type || "");
  const volatilityBonus = historyType.includes("guerra") || historyType.includes("revol") ? 4.5 : historyType.includes("civil") ? 6 : 0;
  return clampThemeValue(Math.abs(inflation) + volatilityBonus, -5, 130);
}

function getCountryNaturalResourceThemeKey(country) {
  const exportText = (country?.economy?.exports || []).join(" ");
  const industryText = (country?.economy?.industries || []).join(" ");
  const text = normalizeText(`${exportText} ${industryText}`);
  if (!text) {
    return "escasos";
  }

  const matches = {
    energeticos: /(petrol|gas|oil|hidrocarb|energy|energia|crudo)/.test(text),
    mineros: /(mineral|cobre|copper|oro|gold|lith|litio|hierro|iron|uran|diam|fosf)/.test(text),
    agropecuarios: /(soja|soy|coffee|cafe|cacao|cocoa|wheat|trigo|rice|arroz|maiz|corn|beef|ganad|fish|pesc)/.test(text),
    maritimos: /(puerto|port|shipping|pesca|fish|maritim|naval|logistic)/.test(text),
    industriales: /(tech|tecnolog|automotr|vehicle|machinery|maquinaria|electronics|electr|finance|servic|touris|turis)/.test(text)
  };
  const activeGroups = Object.entries(matches).filter(([, matched]) => matched).map(([key]) => key);
  if (activeGroups.length >= 3) {
    return "diversificados";
  }
  return activeGroups[0] || "escasos";
}

function getCountryGeopoliticalIndex(country) {
  const gdp = Number(country?.economy?.gdp) || 0;
  const population = Number(country?.general?.population) || 0;
  const active = getCountryMilitaryActive(country);
  const organizations = getCountryOrganizationCount(country);
  const rivals = getCountryRivalCount(country);
  const conflicts = getCountryWarParticipationCount(country);
  const blocs = getCountryBlocs(country).length;

  const score = Math.min(30, Math.log10(gdp + 1) * 2.65)
    + Math.min(20, Math.log10(population + 1) * 2.05)
    + Math.min(16, Math.log10(active + 1) * 2.6)
    + Math.min(12, organizations * 0.35)
    + Math.min(8, conflicts * 0.65)
    + Math.min(6, rivals * 0.55)
    + Math.min(8, blocs * 1.25);

  return clampThemeValue(score, 0, 100);
}

const RISK_NO_DATA_COLOR = "#9ca3af";
const radarThemes = new Set(["riskRadar", "riskMilitary", "riskEconomic", "riskDiplomatic", "riskTerritorial"]);

function getCountryRiskRadarComponents(country) {
  const military = country?.military || {};
  const economy = country?.economy || {};
  const relations = country?.politics?.relations || {};
  const isDetailed = !country?.metadata?.isIndex;
  const estimated = country?.metadata?.quality?.estimatedFields || [];
  const usable = (value, path) => Number.isFinite(value) && !estimated.includes(path);
  const conflictExposure = Number.isFinite(military.conflictCount)
    ? Math.min(100, military.conflictCount * 14) : null;
  const militaryPressure = usable(military.active, "military.active") && military.active >= 0
    ? Math.min(100, Math.log10(military.active + 1) * 13) : null;
  const rivalryPressure = isDetailed && Array.isArray(relations.currentRivals) && Array.isArray(relations.disputedTerritories)
    ? Math.min(100, (getCountryRivalCount(country) + relations.disputedTerritories.length) * 18) : null;
  const economicStress = usable(economy.inflation, "economy.inflation") && usable(economy.gdpPerCapita, "economy.gdpPerCapita") && economy.gdpPerCapita > 0
    ? Math.min(100, Math.max(0, economy.inflation) * 2.2 + Math.max(0, 28000 - economy.gdpPerCapita) / 700) : null;
  const diplomaticBuffer = isDetailed && Array.isArray(country?.politics?.organizations) && Array.isArray(relations.blocs)
    ? Math.min(35, getCountryOrganizationCount(country) * 0.7 + getCountryDiplomaticReach(country) * 0.35) : null;
  const coverage = [conflictExposure, militaryPressure, rivalryPressure, economicStress, diplomaticBuffer]
    .filter(Number.isFinite).length;
  const risk = coverage === 5
    ? clampThemeValue(
        conflictExposure * 0.28 + militaryPressure * 0.18 + rivalryPressure * 0.2
        + economicStress * 0.18 - diplomaticBuffer * 0.35, 0, 100)
    : null;

  return { risk, conflictExposure, militaryPressure, rivalryPressure, economicStress, diplomaticBuffer, coverage };
}

function getCountryRiskRadar(country) {
  return getCountryRiskRadarComponents(country).risk;
}

function getCountryRiskDimension(country, dimension) {
  const components = getCountryRiskRadarComponents(country);
  return {
    riskMilitary: components.militaryPressure,
    riskEconomic: components.economicStress,
    riskDiplomatic: components.diplomaticBuffer === null ? null : 100 - components.diplomaticBuffer * 2.35,
    riskTerritorial: components.rivalryPressure
  }[dimension];
}

function getCountryBlocLabel(country) {
  return (country?.politics?.relations?.blocs || []).slice(0, 2).join(", ") || t("noData");
}

function getCountryNewsTopics(country) {
  const base = country?.general?.officialName || country?.name || "";
  const encoded = value => encodeURIComponent(value);
  return {
    general: `https://news.google.com/search?q=${encoded(`"${base}" actualidad`)}&hl=es-419&gl=AR&ceid=AR:es-419`,
    politics: `https://news.google.com/search?q=${encoded(`"${base}" politica gobierno elecciones`)}&hl=es-419&gl=AR&ceid=AR:es-419`,
    economy: `https://news.google.com/search?q=${encoded(`"${base}" economia comercio inflacion`)}&hl=es-419&gl=AR&ceid=AR:es-419`,
    conflict: `https://news.google.com/search?q=${encoded(`"${base}" conflicto seguridad guerra`)}&hl=es-419&gl=AR&ceid=AR:es-419`,
    diplomacy: `https://news.google.com/search?q=${encoded(`"${base}" diplomacia relaciones exteriores acuerdo`)}&hl=es-419&gl=AR&ceid=AR:es-419`
  };
}

function getReligionBranchThemeKey(country) {
  const majority = getMajorityReligionGroups(country)[0]?.key || "";
  if (majority.includes("crist")) {
    return "cristianismo";
  }
  if (majority.includes("islam")) {
    return "islam";
  }
  if (majority.includes("hindu")) {
    return "hinduismo";
  }
  if (majority.includes("bud")) {
    return "budismo";
  }
  if (majority.includes("juda")) {
    return "judaismo";
  }
  if (majority.includes("afili")) {
    return "noafiliados";
  }
  return "otras";
}

function getExMetropoleThemeKey(country) {
  return country.politics?.relations?.exMetropole || "Sin datos";
}

function getBlocThemeKey(country) {
  const blocs = country.politics?.relations?.blocs || [];
  return blocs[0] || "Otros";
}

function getCountryStyleCacheKey(code) {
  if (typeof mapStyleCore.createStyleCacheKey === "function") {
    return mapStyleCore.createStyleCacheKey({
      code,
      theme: currentTheme,
      mode: currentMapMode,
      overlayBucket: getCurrentOverlayBucket(),
      dataRevision: countriesDataRevision
    });
  }
  return `${code || ""}::${currentTheme}::${currentMapMode}::${getCurrentOverlayBucket()}::${countriesDataRevision}`;
}

function getCountryThemeStyle(code) {
  const cacheKey = getCountryStyleCacheKey(code);
  const cached = countryStyleCache.get(cacheKey);
  if (cached) {
    return cached;
  }
  return countryStyleCache.set(cacheKey, buildCountryThemeStyle(code));
}

function buildCountryThemeStyle(code) {
  const country = countriesData[code];
  const adapt = style => {
    if (typeof mapStyleCore.adaptStyleForMode === "function") {
      return mapStyleCore.adaptStyleForMode(style, {
        mode: currentMapMode,
        defaultStyle: DEFAULT_STYLE,
        isMobile: isMobileLayout()
      });
    }
    if (currentMapMode !== "2d") return style;
    return { ...style, weight: Math.max(1.2, (style.weight || DEFAULT_STYLE.weight) - 0.25), fillOpacity: Math.max(0.06, (style.fillOpacity || DEFAULT_STYLE.fillOpacity) - 0.08) };
  };

  if (!country) {
    return adapt(DEFAULT_STYLE);
  }

  if (currentTheme === "continent") {
    const fillColor = THEME_STYLES.continent[country.continent || "Unknown"] || THEME_STYLES.continent.Unknown;
    return adapt({ ...DEFAULT_STYLE, color: "#274c77", fillColor, fillOpacity: 0.82 });
  }

  if (currentTheme === "religion") {
    const fillColor = THEME_STYLES.religion[getReligionThemeKey(country)] || THEME_STYLES.religion.otras;
    return adapt({ ...DEFAULT_STYLE, color: "#5a2a2a", fillColor, fillOpacity: 0.82 });
  }

  if (currentTheme === "politics") {
    const info = getPoliticalThemeInfo(country);
    const fillColor = THEME_STYLES.politics[info.key] || THEME_STYLES.politics.otros;
    return adapt({ ...DEFAULT_STYLE, color: "#2b2d42", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "population") {
    const fillColor = getPopulationThemeInfo(country).color;
    return adapt({ ...DEFAULT_STYLE, color: "#1b4332", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "density") {
    const fillColor = getBucketThemeInfo(getCountryPopulationDensity(country, code), THEME_STYLES.density).color;
    return adapt({ ...DEFAULT_STYLE, color: "#6a040f", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "urbanization") {
    const fillColor = getBucketThemeInfo(getCountryUrbanizationShare(country), THEME_STYLES.urbanization).color;
    return adapt({ ...DEFAULT_STYLE, color: "#0f4c5c", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "lifeExpectancy") {
    const fillColor = getBucketThemeInfo(getCountryLifeExpectancyEstimate(country, code), THEME_STYLES.lifeExpectancy).color;
    return adapt({ ...DEFAULT_STYLE, color: "#0b3d20", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "populationGrowth") {
    const fillColor = getBucketThemeInfo(getCountryPopulationGrowth(country, code), THEME_STYLES.populationGrowth).color;
    return adapt({ ...DEFAULT_STYLE, color: "#8d0801", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "gdp") {
    const value = country.economy?.gdp;
    const fillColor = Number.isFinite(value) ? getBucketThemeInfo(value, THEME_STYLES.gdp).color : RISK_NO_DATA_COLOR;
    return adapt({ ...DEFAULT_STYLE, color: "#1b4332", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "gdpPerCapita") {
    const value = country.economy?.gdpPerCapita;
    const fillColor = Number.isFinite(value) ? getBucketThemeInfo(value, THEME_STYLES.gdpPerCapita).color : RISK_NO_DATA_COLOR;
    return adapt({ ...DEFAULT_STYLE, color: "#023047", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "inflation") {
    const fillColor = getBucketThemeInfo(country.economy?.inflation ?? -1000, THEME_STYLES.inflation).color;
    return adapt({ ...DEFAULT_STYLE, color: "#5f0f40", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "inflationHistory") {
    const fillColor = getBucketThemeInfo(getCountryInflationHistoryScore(country), THEME_STYLES.inflationHistory).color;
    return adapt({ ...DEFAULT_STYLE, color: "#7f0000", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "unemployment") {
    const fillColor = getBucketThemeInfo(getCountryUnemploymentEstimate(country, code), THEME_STYLES.unemployment).color;
    return adapt({ ...DEFAULT_STYLE, color: "#7f0000", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "debt") {
    const fillColor = getBucketThemeInfo(getCountryDebtEstimate(country), THEME_STYLES.debt).color;
    return adapt({ ...DEFAULT_STYLE, color: "#3c096c", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "militaryActive") {
    const fillColor = getBucketThemeInfo(getCountryMilitaryActive(country), THEME_STYLES.militaryActive).color;
    return adapt({ ...DEFAULT_STYLE, color: "#5b0000", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "militarySpending") {
    const fillColor = getBucketThemeInfo(getCountryMilitarySpendingEstimate(country), THEME_STYLES.militarySpending).color;
    return adapt({ ...DEFAULT_STYLE, color: "#4a0404", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "formationYear") {
    const fillColor = getBucketThemeInfo(getCountryFormationYear(country), THEME_STYLES.formationYear).color;
    return adapt({ ...DEFAULT_STYLE, color: "#5f0f40", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "religionBranch") {
    const fillColor = THEME_STYLES.religionBranch[getReligionBranchThemeKey(country)] || THEME_STYLES.religionBranch.otras;
    return adapt({ ...DEFAULT_STYLE, color: "#3c096c", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "exMetropole") {
    const fillColor = THEME_STYLES.exMetropole[getExMetropoleThemeKey(country)] || THEME_STYLES.exMetropole["Sin datos"];
    return adapt({ ...DEFAULT_STYLE, color: "#274c77", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "bloc") {
    const fillColor = THEME_STYLES.bloc[getBlocThemeKey(country)] || THEME_STYLES.bloc.Otros;
    return adapt({ ...DEFAULT_STYLE, color: "#1d3557", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "conflicts") {
    const fillColor = getBucketThemeInfo(getCountryConflictCount(country), THEME_STYLES.conflicts).color;
    return adapt({ ...DEFAULT_STYLE, color: "#5b0000", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "organizations") {
    const fillColor = getBucketThemeInfo(getCountryOrganizationCount(country), THEME_STYLES.organizations).color;
    return adapt({ ...DEFAULT_STYLE, color: "#184e77", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "rivals") {
    const fillColor = getBucketThemeInfo(getCountryRivalCount(country), THEME_STYLES.rivals).color;
    return adapt({ ...DEFAULT_STYLE, color: "#6a040f", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "religionDiversity") {
    const fillColor = getBucketThemeInfo(getCountryReligionDiversity(country), THEME_STYLES.religionDiversity).color;
    return adapt({ ...DEFAULT_STYLE, color: "#6d28d9", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "historyType") {
    const key = normalizeText(country.history?.type || "otros");
    const fillColor = THEME_STYLES.historyType[key] || THEME_STYLES.historyType.otros;
    return adapt({ ...DEFAULT_STYLE, color: "#3c096c", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "exportBreadth") {
    const fillColor = getBucketThemeInfo(getCountryExportBreadth(country), THEME_STYLES.exportBreadth).color;
    return adapt({ ...DEFAULT_STYLE, color: "#133c55", fillColor, fillOpacity: 0.86 });
  }

  if (currentTheme === "exportVolume") {
    const fillColor = getBucketThemeInfo(getCountryExportVolumeEstimate(country), THEME_STYLES.exportVolume).color;
    return adapt({ ...DEFAULT_STYLE, color: "#133c55", fillColor, fillOpacity: 0.86 });
  }

  if (currentTheme === "industryBreadth") {
    const fillColor = getBucketThemeInfo(getCountryIndustryBreadth(country), THEME_STYLES.industryBreadth).color;
    return adapt({ ...DEFAULT_STYLE, color: "#365314", fillColor, fillOpacity: 0.86 });
  }

  if (currentTheme === "capitalShare") {
    const fillColor = getBucketThemeInfo(getCountryCapitalShare(country), THEME_STYLES.capitalShare).color;
    return adapt({ ...DEFAULT_STYLE, color: "#581c87", fillColor, fillOpacity: 0.86 });
  }

  if (currentTheme === "gdpPpp") {
    const fillColor = getBucketThemeInfo(getCountryGdpPppEstimate(country), THEME_STYLES.gdpPpp).color;
    return adapt({ ...DEFAULT_STYLE, color: "#0b3d20", fillColor, fillOpacity: 0.86 });
  }

  if (currentTheme === "naturalResources") {
    const fillColor = THEME_STYLES.naturalResources[getCountryNaturalResourceThemeKey(country)] || THEME_STYLES.naturalResources.escasos;
    return adapt({ ...DEFAULT_STYLE, color: "#1d3557", fillColor, fillOpacity: 0.84 });
  }

  if (currentTheme === "geopoliticalIndex") {
    const fillColor = getBucketThemeInfo(getCountryGeopoliticalIndex(country), THEME_STYLES.geopoliticalIndex).color;
    return adapt({ ...DEFAULT_STYLE, color: "#240046", fillColor, fillOpacity: 0.86 });
  }

  if (currentTheme === "riskRadar") {
    const value = getCountryRiskRadar(country);
    const fillColor = value === null ? RISK_NO_DATA_COLOR : getBucketThemeInfo(value, THEME_STYLES.riskRadar).color;
    return adapt({ ...DEFAULT_STYLE, color: "#6a040f", fillColor, fillOpacity: 0.88 });
  }

  if (["riskMilitary", "riskEconomic", "riskDiplomatic", "riskTerritorial"].includes(currentTheme)) {
    const value = getCountryRiskDimension(country, currentTheme);
    const fillColor = value === null ? RISK_NO_DATA_COLOR : getBucketThemeInfo(value, THEME_STYLES.riskDimension).color;
    return adapt({ ...DEFAULT_STYLE, color: "#7f1d1d", fillColor, fillOpacity: 0.87 });
  }

  if (currentTheme === "qualityScore") {
    const fillColor = getBucketThemeInfo(getCountryQualityScore(country), THEME_STYLES.qualityScore).color;
    return adapt({ ...DEFAULT_STYLE, color: "#0b3d20", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "languageDiversity") {
    const fillColor = getBucketThemeInfo(getCountryLanguageDiversity(country), THEME_STYLES.languageDiversity).color;
    return adapt({ ...DEFAULT_STYLE, color: "#5a189a", fillColor, fillOpacity: 0.85 });
  }

  if (currentTheme === "diplomaticReach") {
    const fillColor = getBucketThemeInfo(getCountryDiplomaticReach(country), THEME_STYLES.diplomaticReach).color;
    return adapt({ ...DEFAULT_STYLE, color: "#003049", fillColor, fillOpacity: 0.85 });
  }

  return adapt(DEFAULT_STYLE);
}

function refreshLoadedCountryLayers() {
  if (!countryLayers?.size) {
    return;
  }

  countryLayers.forEach((layer, code) => {
    const country = countriesData[code];
    if (!country) {
      return;
    }
    layer.featureName = country.name || layer.featureName;
    layer.entities.forEach(entity => {
      entity.countryName = country.name || entity.countryName;
    });
    if (!selectedLayers.includes(layer)) {
      layer.setStyle(getCountryThemeStyle(code));
    }
  });
  registerFeatureNameAliases(
    Object.fromEntries(
      [...countryLayers.entries()].map(([code, layer]) => [code, countriesData[code]?.name || layer.featureName || code])
    )
  );
  renderMapLabels();
  requestSceneRender();
}

function refreshCountryStyles() {
  if (isCameraNavigating && currentMapMode === "3d") {
    return;
  }
  const nextSignature = [
    currentTheme,
    currentMapMode,
    getCurrentOverlayBucket(),
    countriesDataRevision,
    selectionMode,
    selectedLayers.map(layer => layer.code).join(",")
  ].join("|");
  if (
    countryLayers.size &&
    typeof mapStyleCore.shouldRefreshStyles === "function" &&
    !mapStyleCore.shouldRefreshStyles(lastStyleRefreshSignature, nextSignature)
  ) {
    return;
  }
  lastStyleRefreshSignature = nextSignature;

  mapStyleCore.withEntityEventsSuspended(activeGeoJsonDataSource?.entities, () => {
    const highlightedLayers = new Set(selectedLayers);
    countryLayers.forEach((layer, code) => {
      if (!highlightedLayers.has(layer)) {
        layer.setStyle(getCountryThemeStyle(code));
      }
    });

    selectedLayers.forEach(layer => {
      if (selectionMode === "country") {
        layer.setStyle(COUNTRY_HIGHLIGHT_STYLE);
      } else if (selectionMode === "religion") {
        layer.setStyle(RELIGION_HIGHLIGHT_STYLE);
      } else {
        layer.setStyle(CONTINENT_HIGHLIGHT_STYLE);
      }
    });
  });

  viewer?.scene?.requestRender?.();
}

function renderThemeLegend() {
  const container = document.getElementById("theme-legend");
  if (!container) {
    return;
  }

  let items = [];

  if (currentTheme === "continent") {
    items = Object.entries(THEME_STYLES.continent).map(([label, color]) => ({
      label: translateContinentName(label),
      color
    }));
  } else if (currentTheme === "religion") {
    items = Object.entries(THEME_STYLES.religion).map(([label, color]) => ({
      label: normalizeCategoryLabel(label),
      color
    }));
  } else if (currentTheme === "politics") {
    items = Object.entries(THEME_STYLES.politics).map(([label, color]) => ({
      label: normalizeCategoryLabel(label),
      color
    }));
  } else if (currentTheme === "population") {
    items = THEME_STYLES.population.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "density") {
    items = THEME_STYLES.density.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "urbanization") {
    items = THEME_STYLES.urbanization.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "lifeExpectancy") {
    items = THEME_STYLES.lifeExpectancy.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "populationGrowth") {
    items = THEME_STYLES.populationGrowth.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "gdp") {
    items = THEME_STYLES.gdp.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "gdpPerCapita") {
    items = THEME_STYLES.gdpPerCapita.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "inflation") {
    items = THEME_STYLES.inflation.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "inflationHistory") {
    items = THEME_STYLES.inflationHistory.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "unemployment") {
    items = THEME_STYLES.unemployment.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "debt") {
    items = THEME_STYLES.debt.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "militaryActive") {
    items = THEME_STYLES.militaryActive.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "militarySpending") {
    items = THEME_STYLES.militarySpending.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "formationYear") {
    items = THEME_STYLES.formationYear.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "religionBranch") {
    items = Object.entries(THEME_STYLES.religionBranch).map(([label, color]) => ({
      label: normalizeCategoryLabel(label),
      color
    }));
  } else if (currentTheme === "exMetropole") {
    items = Object.entries(THEME_STYLES.exMetropole).map(([label, color]) => ({
      label,
      color
    }));
  } else if (currentTheme === "bloc") {
    items = Object.entries(THEME_STYLES.bloc).map(([label, color]) => ({
      label,
      color
    }));
  } else if (currentTheme === "conflicts") {
    items = THEME_STYLES.conflicts.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "organizations") {
    items = THEME_STYLES.organizations.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "rivals") {
    items = THEME_STYLES.rivals.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "religionDiversity") {
    items = THEME_STYLES.religionDiversity.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "historyType") {
    items = Object.entries(THEME_STYLES.historyType).map(([label, color]) => ({
      label: normalizeCategoryLabel(label),
      color
    }));
  } else if (currentTheme === "exportBreadth") {
    items = THEME_STYLES.exportBreadth.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "exportVolume") {
    items = THEME_STYLES.exportVolume.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "industryBreadth") {
    items = THEME_STYLES.industryBreadth.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "capitalShare") {
    items = THEME_STYLES.capitalShare.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "gdpPpp") {
    items = THEME_STYLES.gdpPpp.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "naturalResources") {
    items = Object.entries(THEME_STYLES.naturalResources).map(([label, color]) => ({
      label: normalizeCategoryLabel(label),
      color
    }));
  } else if (currentTheme === "geopoliticalIndex") {
    items = THEME_STYLES.geopoliticalIndex.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "riskRadar") {
    items = [...THEME_STYLES.riskRadar.map(item => ({
      label: item.label,
      color: item.color
    })), { label: t("noData"), color: RISK_NO_DATA_COLOR }];
  } else if (["riskMilitary", "riskEconomic", "riskDiplomatic", "riskTerritorial"].includes(currentTheme)) {
    items = [...THEME_STYLES.riskDimension.map(item => ({
      label: item.label,
      color: item.color
    })), { label: t("noData"), color: RISK_NO_DATA_COLOR }];
  } else if (currentTheme === "qualityScore") {
    items = THEME_STYLES.qualityScore.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "languageDiversity") {
    items = THEME_STYLES.languageDiversity.map(item => ({
      label: item.label,
      color: item.color
    }));
  } else if (currentTheme === "diplomaticReach") {
    items = THEME_STYLES.diplomaticReach.map(item => ({
      label: item.label,
      color: item.color
    }));
  }

  const disclosure = document.getElementById("map-layer-information");
  if (currentTheme === "gdp" || currentTheme === "gdpPerCapita") items.push({ label: t("noData"), color: RISK_NO_DATA_COLOR });
  if (disclosure) disclosure.hidden = !items.length && !getThemeMetricConfig();
  if (!items.length) {
    container.hidden = true;
    container.innerHTML = "";
    return;
  }

  const proxyNote = THEME_PROXY_KEYS.has(currentTheme)
    ? `<p class="legend-note">${currentLanguage === "en" ? "Estimated layer built from local indicators and derived proxies." : "Capa estimada armada con indicadores locales y proxies derivados."}</p>`
    : "";

  container.hidden = false;
  container.innerHTML = `<strong>${currentLanguage === "en" ? "Legend" : "Leyenda"}</strong><ul class="map-legend-list">${items
    .map(item => `<li class="legend-item"><span class="legend-swatch" aria-hidden="true" style="background:${item.color}"></span>${escapeHtml(item.label)}</li>`)
    .join("")}</ul>${proxyNote}`;
}

function getCurrentThemeSelectedCountry() {
  return currentPanelState.type === "country" && currentPanelState.code && countriesData[currentPanelState.code]
    ? countriesData[currentPanelState.code]
    : null;
}

function getThemeMetricConfig(theme = currentTheme) {
  const en = currentLanguage === "en";
  const configs = {
    gdp: {
      title: en ? "Nominal GDP" : "PBI nominal",
      description: en ? "GDP in current US dollars." : "PBI en dólares estadounidenses corrientes.",
      getter: country => country.economy?.gdp,
      formatter: value => `US$ ${compactNumber(value)}`
    },
    gdpPerCapita: {
      title: en ? "GDP per capita" : "PBI por habitante",
      description: en ? "Current US dollars per person." : "Dólares estadounidenses corrientes por persona.",
      getter: country => country.economy?.gdpPerCapita,
      formatter: value => `US$ ${formatNumber(Math.round(value))}`
    },
    politics: {
      title: en ? "Political system" : "Sistema político",
      description: en ? "Categories recorded in country profiles." : "Categorías registradas en las fichas de país.",
      getter: country => country.politics?.system,
      formatter: normalizeCategoryLabel
    },
    density: {
      title: currentLanguage === "en" ? "Population density" : "Densidad de poblacion",
      description: currentLanguage === "en"
        ? "Estimates inhabitants per square kilometer using population and mapped surface."
        : "Estima habitantes por kilometro cuadrado usando poblacion y superficie cartografiada.",
      formatter: value => `${formatNumber(Math.round(value || 0))} hab/km²`,
      getter: (country, code) => getCountryPopulationDensity(country, code),
      estimated: false
    },
    urbanization: {
      title: currentLanguage === "en" ? "Urbanization" : "Urbanizacion",
      description: currentLanguage === "en"
        ? "Approximates the weight of major cities and the concentration of population in urban areas."
        : "Aproxima el peso de las grandes ciudades y la concentracion de poblacion en areas urbanas.",
      formatter: value => formatPercentage(value || 0),
      getter: country => getCountryUrbanizationShare(country),
      estimated: true
    },
    lifeExpectancy: {
      title: currentLanguage === "en" ? "Life expectancy" : "Esperanza de vida",
      description: currentLanguage === "en"
        ? "Derived estimate built from development, conflict exposure and urbanization."
        : "Estimacion derivada a partir de desarrollo, exposicion al conflicto y urbanizacion.",
      formatter: value => `${formatNumber(Math.round((value || 0) * 10) / 10)} ${currentLanguage === "en" ? "years" : "anos"}`,
      getter: (country, code) => getCountryLifeExpectancyEstimate(country, code),
      estimated: true
    },
    populationGrowth: {
      title: currentLanguage === "en" ? "Demographic growth" : "Crecimiento demografico",
      description: currentLanguage === "en"
        ? "Uses local series when available and otherwise estimates the demographic trend."
        : "Usa series locales cuando existen y en otros casos estima la tendencia demografica.",
      formatter: value => formatPercentage(value || 0),
      getter: (country, code) => getCountryPopulationGrowth(country, code),
      estimated: true
    },
    unemployment: {
      title: currentLanguage === "en" ? "Unemployment" : "Desempleo",
      description: currentLanguage === "en"
        ? "Proxy based on inflation, conflict pressure, urbanization and growth."
        : "Proxy basado en inflacion, presion conflictiva, urbanizacion y crecimiento.",
      formatter: value => formatPercentage(value || 0),
      getter: (country, code) => getCountryUnemploymentEstimate(country, code),
      estimated: true
    },
    debt: {
      title: currentLanguage === "en" ? "Public debt" : "Deuda publica",
      description: currentLanguage === "en"
        ? "Debt-to-GDP estimate inferred from income level, inflation stress and conflict load."
        : "Estimacion de deuda sobre PBI inferida desde ingreso, tension inflacionaria y carga conflictiva.",
      formatter: value => formatPercentage(value || 0),
      getter: country => getCountryDebtEstimate(country),
      estimated: true
    },
    militarySpending: {
      title: currentLanguage === "en" ? "Military spending" : "Gasto militar",
      description: currentLanguage === "en"
        ? "Approximated as share of GDP from active personnel, conflict profile and geopolitical weight."
        : "Aproximado como porcentaje del PBI desde personal activo, perfil conflictivo y peso geopolitico.",
      formatter: value => formatPercentage(value || 0),
      getter: country => getCountryMilitarySpendingEstimate(country),
      estimated: true
    },
    exportVolume: {
      title: currentLanguage === "en" ? "Export volume" : "Volumen exportador",
      description: currentLanguage === "en"
        ? "Estimated export scale from GDP, export basket and resource profile."
        : "Escala exportadora estimada desde PBI, canasta exportadora y perfil de recursos.",
      formatter: value => `US$ ${compactNumber(value || 0)}`,
      getter: country => getCountryExportVolumeEstimate(country),
      estimated: true
    },
    gdpPpp: {
      title: currentLanguage === "en" ? "GDP PPP" : "PBI PPC",
      description: currentLanguage === "en"
        ? "Purchasing power estimate derived from GDP, income level and structural breadth."
        : "Estimacion de paridad de poder adquisitivo derivada de PBI, ingreso y amplitud estructural.",
      formatter: value => `US$ ${compactNumber(value || 0)}`,
      getter: country => getCountryGdpPppEstimate(country),
      estimated: true
    },
    naturalResources: {
      title: currentLanguage === "en" ? "Natural resources" : "Recursos naturales",
      description: currentLanguage === "en"
        ? "Classifies the country's extractive and productive resource profile."
        : "Clasifica el perfil extractivo y productivo dominante del pais.",
      formatter: value => normalizeCategoryLabel(value || (currentLanguage === "en" ? "No data" : "Sin datos")),
      getter: country => getCountryNaturalResourceThemeKey(country),
      estimated: false
    },
    geopoliticalIndex: {
      title: currentLanguage === "en" ? "Geopolitical index" : "Indice geopolitico",
      description: currentLanguage === "en"
        ? "Composite score combining demographics, economy, military capacity, organizations and conflict exposure."
        : "Indice compuesto que combina demografia, economia, capacidad militar, organizaciones y exposicion al conflicto.",
      formatter: value => `${formatNumber(Math.round((value || 0) * 10) / 10)} / 100`,
      getter: country => getCountryGeopoliticalIndex(country),
      estimated: true
    },
    riskRadar: {
      title: currentLanguage === "en" ? "Multi-variable risk radar" : "Radar de riesgo multiparametrico",
      description: currentLanguage === "en"
        ? "Explainable proxy combining conflict exposure, military pressure, rivals, economic stress and recorded diplomatic ties."
        : "Proxy explicable que combina exposicion a conflictos, presion militar, rivales, estrés económico y vínculos diplomáticos registrados.",
      formatter: value => `${formatNumber(Math.round((value || 0) * 10) / 10)} / 100`,
      getter: country => getCountryRiskRadar(country),
      estimated: true
    },
    riskMilitary: {
      title: currentLanguage === "en" ? "Military risk" : "Riesgo militar",
      description: currentLanguage === "en" ? "Proxy calculated from recorded active personnel." : "Proxy calculado a partir del personal activo registrado.",
      formatter: value => `${formatNumber(Math.round(value || 0))} / 100`,
      getter: country => getCountryRiskDimension(country, "riskMilitary"),
      estimated: true
    },
    riskEconomic: {
      title: currentLanguage === "en" ? "Economic risk" : "Riesgo economico",
      description: currentLanguage === "en" ? "Economic stress proxy using inflation and income buffer." : "Proxy de estres economico usando inflacion y amortiguador de ingreso.",
      formatter: value => `${formatNumber(Math.round(value || 0))} / 100`,
      getter: country => getCountryRiskDimension(country, "riskEconomic"),
      estimated: true
    },
    riskDiplomatic: {
      title: currentLanguage === "en" ? "Diplomatic risk" : "Riesgo diplomatico",
      description: currentLanguage === "en" ? "Inverse diplomatic buffer from organizations, blocs and relationships." : "Amortiguador diplomatico inverso a partir de organizaciones, bloques y relaciones.",
      formatter: value => `${formatNumber(Math.round(value || 0))} / 100`,
      getter: country => getCountryRiskDimension(country, "riskDiplomatic"),
      estimated: true
    },
    riskTerritorial: {
      title: currentLanguage === "en" ? "Territorial risk" : "Riesgo territorial",
      description: currentLanguage === "en" ? "Pressure from rivals, disputes and contested territories." : "Presion por rivales, disputas y territorios contestados.",
      formatter: value => `${formatNumber(Math.round(value || 0))} / 100`,
      getter: country => getCountryRiskDimension(country, "riskTerritorial"),
      estimated: true
    },
    qualityScore: {
      title: currentLanguage === "en" ? "Dataset quality" : "Calidad del dataset",
      description: currentLanguage === "en"
        ? "Reads the local curation quality score for each country profile."
        : "Lee el puntaje local de calidad y curaduria de cada ficha pais.",
      formatter: value => `${formatNumber(Math.round(value || 0))} / 100`,
      getter: country => getCountryQualityScore(country),
      estimated: false
    },
    languageDiversity: {
      title: currentLanguage === "en" ? "Language diversity" : "Diversidad linguistica",
      description: currentLanguage === "en"
        ? "Counts official and principal languages registered in the country profile."
        : "Cuenta idiomas oficiales y principales registrados en la ficha del pais.",
      formatter: value => `${formatNumber(Math.round(value || 0))} ${currentLanguage === "en" ? "languages" : "idiomas"}`,
      getter: country => getCountryLanguageDiversity(country),
      estimated: false
    },
    diplomaticReach: {
      title: currentLanguage === "en" ? "Diplomatic reach" : "Alcance diplomatico",
      description: currentLanguage === "en"
        ? "Proxy built from organizations, blocs, allies, rivals and disputes."
        : "Proxy armado a partir de organizaciones, bloques, aliados, rivales y disputas.",
      formatter: value => `${formatNumber(Math.round(value || 0))} ${currentLanguage === "en" ? "links" : "vinculos"}`,
      getter: country => getCountryDiplomaticReach(country),
      estimated: true
    }
  };

  return configs[theme] || null;
}

function renderThemeSummary() {
  const container = document.getElementById("theme-summary");
  if (!container) {
    return;
  }

  const metric = getThemeMetricConfig();
  if (!metric) {
    container.hidden = true;
    container.innerHTML = "";
    lastThemeSummarySignature = "";
    return;
  }

  if (radarThemes.has(currentTheme)) {
    const signature = `${currentTheme}:${currentLanguage}`;
    if (!container.hidden && lastThemeSummarySignature === signature) return;
    lastThemeSummarySignature = signature;
    container.hidden = false;
    container.innerHTML = `<p class="theme-summary-title">${escapeHtml(metric.title)}</p>
      <p class="theme-summary-description">${escapeHtml(metric.description)} ${currentLanguage === "en"
        ? "Coverage depends on the available profile fields. Open the observatory to inspect the formula and inputs."
        : "La cobertura depende de los campos disponibles en cada ficha. Consultá la fórmula y los insumos en el observatorio."}</p>`;
    return;
  }

  const entries = getCountryEntries();
  const values = entries
    .map(([code, country]) => ({
      code,
      country,
      value: metric.getter(country, code)
    }))
    .filter(item => item.value !== null && item.value !== undefined && item.value !== "" && !(typeof item.value === "number" && Number.isNaN(item.value)));

  if (!values.length) {
    container.hidden = true;
    container.innerHTML = "";
    lastThemeSummarySignature = "";
    return;
  }

  const numeric = values.every(item => typeof item.value === "number");
  const ordered = numeric ? [...values].sort((a, b) => b.value - a.value) : null;
  const leader = ordered?.[0];
  const average = numeric
    ? values.reduce((sum, item) => sum + item.value, 0) / Math.max(values.length, 1)
    : null;
  const selectedCountry = getCurrentThemeSelectedCountry();
  const selectedCode = selectedCountry ? getCountryCodeByObject(selectedCountry) : "";
  const selectedItem = selectedCode ? values.find(item => item.code === selectedCode) : null;
  const median = numeric
    ? ordered[Math.floor((values.length - 1) / 2)].value
    : null;
  const percentile = numeric && selectedItem
    ? Math.round((values.filter(item => item.value <= selectedItem.value).length / Math.max(values.length, 1)) * 100)
    : null;
  const summarySignature = JSON.stringify({
    theme: currentTheme,
    language: currentLanguage,
    selectedCode,
    leader: leader?.code || "",
    average: average === null ? null : Math.round(average * 100) / 100,
    median: median === null ? null : Math.round(median * 100) / 100,
    percentile,
    coverage: values.length,
    total: entries.length
  });
  if (!container.hidden && lastThemeSummarySignature === summarySignature) {
    return;
  }

  container.hidden = false;
  container.innerHTML = `
    <p class="theme-summary-title">${escapeHtml(metric.title)}</p>
    <p class="theme-summary-description">${escapeHtml(metric.description)}</p>
    <div class="theme-summary-grid">
      ${numeric ? `<div class="theme-summary-card">
        <span class="theme-summary-label">${currentLanguage === "en" ? "Global leader" : "Lider global"}</span>
        <strong class="theme-summary-value">${leader ? `${escapeHtml(leader.country.name)} · ${escapeHtml(metric.formatter(leader.value))}` : t("noData")}</strong>
      </div>
      <div class="theme-summary-card">
        <span class="theme-summary-label">${currentLanguage === "en" ? "Average" : "Promedio"}</span>
          <strong class="theme-summary-value">${average === null ? (currentLanguage === "en" ? "Categorical layer" : "Capa categorica") : escapeHtml(metric.formatter(average))}</strong>
      </div>
      <div class="theme-summary-card">
        <span class="theme-summary-label">${currentLanguage === "en" ? "Median / baseline" : "Mediana / base"}</span>
        <strong class="theme-summary-value">${median === null ? (currentLanguage === "en" ? "Categorical layer" : "Capa categorica") : escapeHtml(metric.formatter(median))}</strong>
      </div>` : ""}
      <div class="theme-summary-card">
        <span class="theme-summary-label">${currentLanguage === "en" ? "Profiles in this summary" : "Fichas incluidas en el resumen"}</span>
        <strong class="theme-summary-value">${formatNumber(values.length)} / ${formatNumber(entries.length)}</strong>
      </div>
      <div class="theme-summary-card">
        <span class="theme-summary-label">${currentLanguage === "en" ? "Selected country" : "Pais seleccionado"}</span>
        <strong class="theme-summary-value">${selectedItem ? `${escapeHtml(selectedItem.country.name)} · ${escapeHtml(metric.formatter(selectedItem.value))}` : selectedCountry ? escapeHtml(t("noData")) : (currentLanguage === "en" ? "Select a country" : "Selecciona un pais")}</strong>
      </div>
    </div>
    <p class="theme-summary-note">${selectedItem && percentile !== null ? `${currentLanguage === "en" ? "Selected country percentile" : "Percentil del pais seleccionado"}: ${percentile}. ` : ""}${metric.estimated ? (currentLanguage === "en" ? "Derived from local estimates or proxies." : "Derivada de estimaciones o proxies locales.") : (currentLanguage === "en" ? "Values from the local profiles." : "Valores de las fichas locales.")} ${currentLanguage === "en" ? "The layer has no common observation year." : "La capa carece de un año común de observación."}</p>
  `;
  lastThemeSummarySignature = summarySignature;
}

function getCountryNewsUrl(country, topic = activeNewsTopic) {
  const topicUrls = getCountryNewsTopics(country);
  return topicUrls[topic] || topicUrls.general;
}

function getCountryNewsPortalLinks(country) {
  const baseQuery = encodeURIComponent(country.general?.officialName || country.name);
  return [
    { label: "Google News", url: getCountryNewsUrl(country) },
    { label: "Reuters", url: `https://www.reuters.com/site-search/?query=${baseQuery}` },
    { label: "BBC", url: `https://www.bbc.co.uk/search?q=${baseQuery}` },
    { label: currentLanguage === "en" ? "External search" : "Busqueda externa", url: `https://www.google.com/search?tbm=nws&q=${baseQuery}` },
    { label: currentLanguage === "en" ? "Regional press" : "Prensa regional", url: `https://news.google.com/search?q=${encodeURIComponent(`"${country.name}" prensa regional noticias`)}&hl=es-419&gl=AR&ceid=AR:es-419` }
  ];
}

function getNewsTopicLabel(topic = activeNewsTopic, language = currentLanguage) {
  const labels = language === "en"
    ? { general: "General view", politics: "Politics", economy: "Economy", conflict: "Conflict and security", diplomacy: "Diplomacy" }
    : { general: "Panorama general", politics: "Politica", economy: "Economia", conflict: "Conflicto y seguridad", diplomacy: "Diplomacia" };
  return labels[topic] || labels.general;
}

function getNewsCacheKey(country, topic = activeNewsTopic) {
  return `${country?.code || country?.name || ""}:${topic}`;
}

function buildNewsQueries(country, topic = activeNewsTopic) {
  const topicTerms = {
    general: "actualidad",
    politics: "politica gobierno elecciones",
    economy: "economia comercio inflacion",
    conflict: "conflicto seguridad guerra",
    diplomacy: "diplomacia relaciones exteriores acuerdo"
  };
  const base = country.general?.officialName || country.name;
  const queries = uniqueNormalizedList([
    `"${base}" ${topicTerms[topic] || topicTerms.general}`,
    country.name !== base ? `"${country.name}" ${topicTerms[topic] || topicTerms.general}` : ""
  ]);

  return queries.filter(Boolean);
}

function canLoadNewsHeadlines() {
  return document.getElementById("news-hub-panel")?.open === true
    && document.visibilityState !== "hidden"
    && navigator.onLine !== false && navigator.connection?.saveData !== true;
}

function localizeNewsHeadlines(items, country, topic, language) {
  return items.map(item => ({
    ...item,
    date: item.stamp ? formatNewsDate(item.stamp, language) : "",
    summary: language === "en"
      ? `Recent ${getNewsTopicLabel(topic, language).toLowerCase()} coverage linked to ${country.name}.`
      : `Cobertura reciente de ${getNewsTopicLabel(topic, language).toLowerCase()} vinculada a ${country.name}.`
  }));
}

async function fetchNewsJson(url, signal) {
  if (signal?.aborted) throw new DOMException("Cancelled", "AbortError");
  const controller = new AbortController();
  let timer;
  let abort;
  const interrupted = new Promise((_, reject) => {
    abort = () => { controller.abort(); reject(new DOMException("Cancelled", "AbortError")); };
    signal?.addEventListener("abort", abort, { once: true });
    timer = setTimeout(() => {
      controller.abort();
      reject(new DOMException("News response timed out", "TimeoutError"));
    }, 2500);
  });
  try {
    // Keep the deadline active through the body read, even if a provider ignores abort.
    return await Promise.race([
      (async () => {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) { controller.abort(); return {}; }
        return response.json();
      })(),
      interrupted
    ]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

async function fetchCountryHeadlines(country, { topic = activeNewsTopic, language = currentLanguage, signal } = {}) {
  if (!country?.code || signal?.aborted) {
    return [];
  }

  for (const [key, value] of newsCache) {
    if (value.expires <= Date.now()) newsCache.delete(key);
  }
  const cacheKey = getNewsCacheKey(country, topic);
  const cached = newsCache.get(cacheKey);
  if (cached) {
    newsCache.delete(cacheKey);
    newsCache.set(cacheKey, cached);
    return localizeNewsHeadlines(cached.items, country, topic, language);
  }
  if (!canLoadNewsHeadlines()) return [];

  const collected = [];
  const seenUrls = new Set();

  const queries = buildNewsQueries(country, topic);
  for (const query of queries) {
    if (signal?.aborted || !canLoadNewsHeadlines()) return [];
    try {
      const url = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=ArtList&maxrecords=4&format=json&sort=DateDesc`;
      const payload = await fetchNewsJson(url, signal);
      if (signal?.aborted || !canLoadNewsHeadlines()) return [];
      const articles = Array.isArray(payload?.articles) ? payload.articles : [];
      if (!articles.length) {
        continue;
      }

      for (const article of articles.slice(0, 4)) {
        if (!article || typeof article !== "object") continue;
        const articleUrl = getSafeNewsUrl(article.url, "");
        if (!articleUrl || articleUrl.length > 2048 || seenUrls.has(articleUrl)
          || typeof article.title !== "string" || !article.title.trim()) {
          continue;
        }
        seenUrls.add(articleUrl);
        collected.push({
          title: article.title.slice(0, 600),
          source: typeof (article.sourceCommonName || article.domain) === "string"
            ? (article.sourceCommonName || article.domain).slice(0, 160) : new URL(articleUrl).hostname,
          stamp: typeof article.seendate === "string" ? article.seendate.slice(0, 40) : "",
          url: articleUrl
        });
        if (collected.length >= 4) {
          break;
        }
      }
      if (collected.length >= 4) {
        break;
      }
    } catch (error) {
      if (signal?.aborted || !canLoadNewsHeadlines()) return [];
      console.info(`Noticias en vivo no disponibles para ${country.name}:`, error?.name || error);
    }
  }

  if (!collected.length) return [];
  newsCache.set(cacheKey, { expires: Date.now() + NEWS_CACHE_TTL_MS, items: collected });
  while (newsCache.size > MAX_NEWS_CACHE_ENTRIES) newsCache.delete(newsCache.keys().next().value);
  return localizeNewsHeadlines(collected, country, topic, language);
}

function getSafeNewsUrl(value, fallbackUrl) {
  if (typeof value !== "string" || !value.trim()) return fallbackUrl;
  try {
    const url = new URL(value.trim());
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
      return url.href;
    }
  } catch {
    // The external result is optional; the curated search URL remains available.
  }
  return fallbackUrl;
}

function renderNewsArticle(headline, country, headlines = []) {
  const articleContainer = document.getElementById("news-hub-article");
  if (!articleContainer || !country) {
    return;
  }
  delete articleContainer.dataset.newsState;

  const fallbackUrl = getCountryNewsUrl(country);
  const item = headline || {
    title: currentLanguage === "en" ? `Recent coverage about ${country.name}` : `Cobertura reciente sobre ${country.name}`,
    source: currentLanguage === "en" ? "External search" : "Busqueda externa",
    date: "",
    summary: currentLanguage === "en"
      ? "Live headlines are unavailable. Open the external search for current coverage."
      : "No hay titulares en vivo disponibles. Abri la busqueda externa para ver cobertura actual.",
    url: fallbackUrl
  };
  const safeHeadlines = (headlines.length ? headlines : [item]).map(entry => ({
    ...entry,
    url: escapeHtml(getSafeNewsUrl(entry?.url, fallbackUrl))
  }));
  const safeItem = safeHeadlines[0];
  const relatedMarkup = typeof newsUi.buildRelatedList === "function"
    ? newsUi.buildRelatedList(
        safeHeadlines,
        escapeHtml,
        escapeHtml(fallbackUrl),
        currentLanguage === "en" ? "More headlines" : "Mas titulares"
      )
    : "";
  const meta = [safeItem.source, safeItem.date].filter(Boolean).map(escapeHtml).join(" · ");

  articleContainer.innerHTML = typeof newsUi.buildArticleCard === "function"
    ? newsUi.buildArticleCard({
        title: escapeHtml(safeItem.title || item.title),
        summary: escapeHtml(safeItem.summary || item.summary),
        meta,
        actionLabel: currentLanguage === "en" ? "Open source" : "Abrir fuente",
        actionUrl: safeItem.url,
        relatedMarkup
      })
    : `
        <div class="news-hub-article-card">
          <strong>${escapeHtml(safeItem.title || item.title)}</strong>
          <p>${escapeHtml(safeItem.summary || item.summary)}</p>
          ${meta ? `<div class="news-hub-meta">${meta}</div>` : ""}
          <a class="news-link" href="${safeItem.url}" target="_blank" rel="noreferrer">
            ${currentLanguage === "en" ? "Open source" : "Abrir fuente"}
          </a>
        </div>
      `;
}

function formatNewsDate(value, language = currentLanguage) {
  const raw = String(value || "");
  if (!raw) {
    return "";
  }

  const compact = raw.replace(/[^\d]/g, "");
  if (compact.length >= 8) {
    const year = Number(compact.slice(0, 4));
    const month = Number(compact.slice(4, 6)) - 1;
    const day = Number(compact.slice(6, 8));
    const hour = compact.length >= 10 ? Number(compact.slice(8, 10)) : 0;
    const minute = compact.length >= 12 ? Number(compact.slice(10, 12)) : 0;
    const date = new Date(Date.UTC(year, month, day, hour, minute));
    if (!Number.isNaN(date.getTime())) {
      return date.toLocaleString(language === "en" ? "en-US" : "es-AR", {
        dateStyle: "medium",
        timeStyle: "short"
      });
    }
  }

  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime())
    ? raw
    : parsed.toLocaleString(language === "en" ? "en-US" : "es-AR", {
      dateStyle: "medium",
      timeStyle: "short"
    });
}

function updateExtendedStaticText() {
  updateWorkspaceText();
  const en = currentLanguage === "en";
  for (const [id, label] of [["map-camera-label", en ? "Map view" : "Vista del mapa"],
    ["map-zoom-in", en ? "Zoom in" : "Acercar"], ["map-zoom-out", en ? "Zoom out" : "Alejar"],
    ["map-orient-north", en ? "Orient north" : "Orientar al norte"],
    ["map-legend-label", en ? "Legend and coverage" : "Leyenda y cobertura"]]) {
    const element = document.getElementById(id);
    if (element) element.textContent = label;
  }
  const research = document.getElementById("open-research-button");
  if (research) research.textContent = currentLanguage === "en" ? "Research" : "Investigación";
  if (typeof textUi.applyExtendedStaticText !== "function") {
    return false;
  }
  return textUi.applyExtendedStaticText(getStaticTextRuntimeContext());
}

function startPerformanceMonitor() {
  if (performanceMonitorId || !viewer?.scene?.postRender || !mapInteractionCore.createFpsQualityMonitor) return;
  const monitor = mapInteractionCore.createFpsQualityMonitor();
  const monitorStartedAt = performance.now();
  const monitorDuration = 60000;
  const context = () => ({
    visible: document.visibilityState !== "hidden",
    navigating: isCameraNavigating,
    transitioning: Boolean(cancelPendingMapTransition),
    mode: currentMapMode,
    qualityPreset,
    targetFrameRate: viewer.targetFrameRate,
    isMobile: isMobileLayout(),
    tier: getDeviceTier()
  });
  let poll = null;
  const reset = () => {
    const state = context();
    monitor.reset(state, performance.now());
    if (poll !== null) window.clearInterval(poll);
    poll = state.visible && state.navigating ? window.setInterval(sample, 2500) : null;
  };
  const removeMoveStart = viewer.camera.moveStart.addEventListener(reset);
  const removeMoveEnd = viewer.camera.moveEnd.addEventListener(reset);
  document.addEventListener("visibilitychange", reset);
  const removePostRenderListener = viewer.scene.postRender.addEventListener(() => {
    monitor.recordFrame(context(), performance.now());
  });

  const sample = () => {
    const now = performance.now();
    const result = monitor.sample(context(), now);
    if (result) {
      const { fps, rollingFps, action } = result;
      bootScheduler.recordStartupFps?.(fps, now - monitorStartedAt);
      const tier = getDeviceTier();
      if (action === "fallback") {
        clearMapLabels();
        applyMapMode("2d", false);
        recordMapDegradation(
          currentLanguage === "en" ? "3D changed to 2D after critical FPS" : "3D cambiado a 2D por FPS critico",
          { fps: rollingFps }
        );
      } else if (action === "reduce") {
        hoverSuppressedUntil = Date.now() + 3200;
        viewer.resolutionScale = Math.min(viewer.resolutionScale, Math.max(
          currentMapMode === "2d"
              ? (isMobileLayout() ? 0.42 : tier === "low" ? 0.58 : 0.68)
              : (isMobileLayout() ? 0.74 : tier === "low" ? 0.86 : 0.94),
            viewer.resolutionScale - (isMobileLayout() ? 0.06 : 0.04)
          ));
        globeQuality.adapt(viewer.scene.globe, getPerformancePreset(), currentMapMode, "reduce");
        viewer.scene.maximumRenderTimeChange = currentMapMode === "2d" ? 0.09 : 0.4;
        if (
          labelEntities.length &&
          typeof mapInteractionCore.shouldDisableLabelsForFps === "function" &&
          mapInteractionCore.shouldDisableLabelsForFps({ fps: rollingFps, isMobile: isMobileLayout(), tier, mode: currentMapMode })
        ) {
          clearMapLabels();
          recordMapDegradation(currentLanguage === "en" ? "labels disabled by FPS" : "etiquetas desactivadas por FPS", { fps: rollingFps });
        }
        recordMapDegradation(currentLanguage === "en" ? "low sustained FPS" : "FPS bajo sostenido", { fps: rollingFps });
      } else if (action === "recover") {
        const preset = getPerformancePreset();
        viewer.resolutionScale = Math.min(preset.resolutionScale, viewer.resolutionScale + 0.03);
        const stableQuality = globeQuality.adapt(viewer.scene.globe, preset, currentMapMode, "recover");
        viewer.scene.maximumRenderTimeChange = currentMapMode === "2d" ? 0.06 : 0.28;
        if (
          viewer.resolutionScale >= preset.resolutionScale &&
          stableQuality.maximumScreenSpaceError <= preset.maximumScreenSpaceError &&
          stableQuality.tileCacheSize >= preset.tileCacheSize &&
          stableQuality.loadingDescendantLimit >= preset.loadingDescendantLimit
        ) {
          reducedPerformanceMode = false;
          reducedPerformanceReason = "";
        }
      }
      updateAppStatusPanel({ fps: Math.round(rollingFps * 10) / 10 });
    }
  };

  performanceMonitorId = window.setTimeout(() => {
    sample();
    if (poll !== null) window.clearInterval(poll);
    poll = null;
    performanceMonitorId = null;
    removePostRenderListener?.();
    removeMoveStart?.();
    removeMoveEnd?.();
    document.removeEventListener("visibilitychange", reset);
    bootScheduler.finishStartupFps?.();
    updateAppStatusPanel();
  }, monitorDuration);
  reset();
}

function renderNewsState(country, reason = "unavailable") {
  const articleContainer = document.getElementById("news-hub-article");
  if (!articleContainer || !country) return;
  const english = currentLanguage === "en";
  const title = navigator.onLine === false ? (english ? "Offline" : "Sin conexion")
    : navigator.connection?.saveData ? (english ? "Data saver active" : "Ahorro de datos activo")
      : reason === "idle" ? (english ? "News" : "Noticias")
        : reason === "paused" ? (english ? "Headlines paused" : "Consulta interrumpida")
        : (english ? "Headlines unavailable" : "Titulares no disponibles");
  const body = english ? "No live headlines loaded." : "No hay titulares en vivo cargados.";
  const action = reason === "idle" ? (english ? "Get headlines" : "Ver titulares") : (english ? "Retry" : "Reintentar");
  const links = `${canLoadNewsHeadlines() ? `<button type="button" class="panel-action-button" data-news-country="${escapeHtml(country.code)}">${action}</button>` : ""}
    <a class="news-link" href="${escapeHtml(getCountryNewsUrl(country))}" target="_blank" rel="noreferrer">${english ? "External search" : "Busqueda externa"}</a>`;
  articleContainer.innerHTML = typeof newsUi.buildStateCard === "function"
    ? newsUi.buildStateCard(title, body, links)
    : `<div class="news-hub-article-card news-state-card" role="status"><strong>${title}</strong><p>${body}</p>${links}</div>`;
  articleContainer.dataset.newsState = reason;
}

function cancelNewsRequest(paused = false) {
  const request = activeNewsRequest;
  activeNewsRequest = null;
  request?.controller.abort();
  if (paused && request && document.getElementById("news-hub-panel")?.open
    && activeNewsCountryCode === request.countryCode) {
    renderNewsState(countriesData[request.countryCode], "paused");
  }
  return Boolean(request);
}

async function showNewsArticle(countryCode) {
  const country = countriesData[countryCode];
  const panel = document.getElementById("news-hub-panel");
  const articleContainer = document.getElementById("news-hub-article");
  const selectedContainer = document.getElementById("news-hub-selected");
  if (!country?.code || country.code !== countryCode || !panel?.open || !articleContainer
    || !selectedContainer || document.visibilityState === "hidden") return;
  const topic = activeNewsTopic;
  const language = currentLanguage;
  if (activeNewsRequest?.countryCode === countryCode && activeNewsRequest.topic === topic
    && activeNewsRequest.language === language) return;
  cancelNewsRequest();
  activeNewsCountryCode = countryCode;
  const request = { countryCode, topic, language, controller: new AbortController() };
  activeNewsRequest = request;
  articleContainer.dataset.newsContext = `${countryCode}:${topic}:${language}`;
  delete articleContainer.dataset.newsState;
  const isCurrent = () => activeNewsRequest === request && !request.controller.signal.aborted
    && activeNewsCountryCode === countryCode && activeNewsTopic === topic && currentLanguage === language
    && panel.open && document.visibilityState !== "hidden";
  try {
    const panelContent = document.querySelector("#news-hub-panel .news-hub-content");

    selectedContainer.innerHTML = typeof newsUi.buildSelectedCard === "function"
      ? newsUi.buildSelectedCard(country, "", escapeHtml, { topicLabel: getNewsTopicLabel(topic, language) })
      : `<div class="news-hub-selected-card"><strong>${escapeHtml(country.name)}</strong></div>`;
    articleContainer.innerHTML = `
      <div class="news-hub-article-card" role="status" aria-busy="true">
        <strong>${language === "en" ? "Loading headline..." : "Cargando noticia..."}</strong>
        <a class="news-link" href="${escapeHtml(getCountryNewsUrl(country, topic))}" target="_blank" rel="noreferrer">
          ${language === "en" ? "External search" : "Busqueda externa"}
        </a>
      </div>
    `;
    panelContent?.scrollTo({ top: 0, behavior: mapMotionPreference.matches ? "auto" : "smooth" });
    document.querySelectorAll("#news-hub-list .news-hub-item").forEach(item => {
      item.classList.toggle("is-active", item.querySelector("[data-news-country]")?.dataset.newsCountry === countryCode);
    });
    const loaded = await ensureDeferredUiModule("news");
    if (!isCurrent()) return;
    if (!loaded) { renderNewsState(country); return; }
    const headlines = await fetchCountryHeadlines(country, { topic, language, signal: request.controller.signal });
    if (!isCurrent()) return;
    if (headlines.length) renderNewsArticle(headlines[0], country, headlines);
    else renderNewsState(country);
  } finally {
    if (activeNewsRequest === request) activeNewsRequest = null;
  }
}

function renderNewsHub(selectedCode = "") {
  const panel = document.getElementById("news-hub-panel");
  const selectedContainer = document.getElementById("news-hub-selected");
  const listContainer = document.getElementById("news-hub-list");
  const articleContainer = document.getElementById("news-hub-article");
  const filterInput = document.getElementById("news-country-filter");
  if (!panel || !selectedContainer || !listContainer || !articleContainer) {
    return;
  }
  if (!panel.open) {
    cancelNewsRequest();
    selectedContainer.innerHTML = "";
    articleContainer.innerHTML = "";
    listContainer.innerHTML = "";
    return;
  }
  if (document.visibilityState === "hidden") {
    cancelNewsRequest(true);
    return;
  }

  const filterText = normalizeText(filterInput?.value || "");
  const countries = Object.entries(countriesData)
    .map(([code, country]) => ({ code, country }))
    .filter(({ country }) => {
      if (!filterText) {
        return true;
      }
      return normalizeText(country.name).includes(filterText)
        || normalizeText(country.general?.officialName || "").includes(filterText);
    })
    .sort((a, b) => a.country.name.localeCompare(b.country.name, "es"));

  const displayCode = activeNewsCountryCode || selectedCode;
  const selected = countriesData[displayCode] || null;
  const context = `${displayCode}:${activeNewsTopic}:${currentLanguage}`;
  if (articleContainer.dataset.newsContext !== context) {
    cancelNewsRequest();
    articleContainer.innerHTML = "";
    articleContainer.dataset.newsContext = context;
    delete articleContainer.dataset.newsState;
  }

  const sourceLinks = selected ? getCountryNewsPortalLinks(selected)
    .map(link => `<a class="news-link" href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(link.label)}</a>`).join("") : "";
  selectedContainer.innerHTML = selected
    ? (typeof newsUi.buildSelectedCard === "function"
      ? newsUi.buildSelectedCard(selected, sourceLinks, escapeHtml, { topicLabel: getNewsTopicLabel() })
      : `
      <div class="news-hub-selected-card">
        <strong>${escapeHtml(selected.name)}</strong>
        <div class="news-hub-meta">${escapeHtml(selected.general?.officialName || selected.name)}</div>
        <div class="news-source-links">${sourceLinks}</div>
      </div>
    `)
    : "";

  if (selected && !articleContainer.innerHTML) renderNewsState(selected, "idle");

  const priorityCode = displayCode;
  const prioritizedCountries = priorityCode
    ? [
        ...countries.filter(item => item.code === priorityCode),
        ...countries.filter(item => item.code !== priorityCode)
      ]
    : countries;
  const listLimit = filterText ? 48 : (isMobileLayout() ? 18 : 32);
  const visibleCountries = prioritizedCountries.slice(0, listLimit);
  const listMarkup = typeof newsUi.buildNewsList === "function"
    ? newsUi.buildNewsList(
        visibleCountries,
        activeNewsCountryCode,
        escapeHtml,
        getCountryNewsUrl,
        {
          openLabel: currentLanguage === "en" ? "External search" : "Busqueda externa",
          emptyLabel: currentLanguage === "en" ? "No countries match this filter." : "No hay paises para este filtro."
        }
      )
    : visibleCountries.map(({ code, country }) => `
        <div class="news-hub-item${code === activeNewsCountryCode ? " is-active" : ""}">
          <button type="button" class="news-link-block" data-news-country="${escapeHtml(code)}">
            <strong>${escapeHtml(country.name)}</strong>
            <span class="news-hub-meta">${escapeHtml(country.general?.officialName || country.name)}</span>
          </button>
          <a class="news-external-link" href="${getCountryNewsUrl(country)}" target="_blank" rel="noreferrer">
            ${currentLanguage === "en" ? "External search" : "Busqueda externa"}
          </a>
        </div>
      `).join("");
  const hiddenCount = Math.max(0, countries.length - visibleCountries.length);
  listContainer.innerHTML = `${listMarkup}${hiddenCount ? `
    <p class="news-hub-meta news-list-window-note">
      ${currentLanguage === "en"
        ? `Showing ${visibleCountries.length} of ${countries.length}. Use the country filter to narrow the list.`
        : `Mostrando ${visibleCountries.length} de ${countries.length}. Usa el filtro de pais para acotar la lista.`}
    </p>
  ` : ""}`;
}

function setTheme(theme) {
  const nextTheme = theme || "default";
  const themeChanged = nextTheme !== currentTheme;
  currentTheme = nextTheme;
  appStore?.setState({ theme: currentTheme }, "theme");
  if (themeChanged) {
    countryStyleCache.clear();
    lastStyleRefreshSignature = "";
    refreshCountryStyles();
  }
  renderThemeLegend();
  renderThemeSummary();
  syncThemeToolbarState();
}

function getThemePickerHint(theme) {
  const langIndex = currentLanguage === "en" ? 1 : 0;
  return (THEME_PICKER_HINTS[theme] || ["", ""])[langIndex] || "";
}

function getThemeLayerKind(theme) {
  if (theme === "default") {
    return currentLanguage === "en" ? "Base" : "Base";
  }
  const metric = getThemeMetricConfig(theme);
  if (!metric) {
    return currentLanguage === "en" ? "Category" : "Categoria";
  }
  return metric.estimated
    ? (currentLanguage === "en" ? "Proxy" : "Proxy")
    : (currentLanguage === "en" ? "Data" : "Dato");
}

const THEME_PICKER_GROUPS = [
  { key: "base", es: "Base", en: "Base", items: ["default", "continent", "religion", "politics", "formationYear", "historyType"] },
  { key: "people", es: "Poblacion y sociedad", en: "People and society", items: ["population", "density", "urbanization", "lifeExpectancy", "populationGrowth", "religionBranch", "religionDiversity", "languageDiversity"] },
  { key: "economy", es: "Economia", en: "Economy", items: ["gdp", "gdpPerCapita", "gdpPpp", "inflation", "inflationHistory", "unemployment", "debt", "exportBreadth", "exportVolume", "industryBreadth", "capitalShare", "naturalResources"] },
  { key: "risk", es: "Riesgo y relaciones", en: "Risk and relations", items: ["geopoliticalIndex", "riskRadar", "riskMilitary", "riskEconomic", "riskDiplomatic", "riskTerritorial", "qualityScore", "diplomaticReach", "exMetropole", "bloc", "conflicts", "organizations", "rivals", "militaryActive", "militarySpending"] }
];

const THEME_PICKER_HINTS = {
  default: ["Mapa base", "Base map"],
  continent: ["Region", "Region"],
  religion: ["Creencias", "Beliefs"],
  politics: ["Gobierno", "Government"],
  formationYear: ["Historia", "History"],
  historyType: ["Origen", "Origin"],
  population: ["Habitantes", "People"],
  density: ["Hab/km2", "People/km2"],
  urbanization: ["Ciudades", "Cities"],
  lifeExpectancy: ["Estimado", "Estimate"],
  populationGrowth: ["Tendencia", "Trend"],
  religionBranch: ["Denominacion", "Branch"],
  religionDiversity: ["Mezcla", "Mix"],
  languageDiversity: ["Idiomas", "Languages"],
  gdp: ["Tamano", "Size"],
  gdpPerCapita: ["Ingreso", "Income"],
  gdpPpp: ["Proxy", "Proxy"],
  inflation: ["Precios", "Prices"],
  inflationHistory: ["Proxy", "Proxy"],
  unemployment: ["Estimado", "Estimate"],
  debt: ["Estimado", "Estimate"],
  exportBreadth: ["Canasta", "Basket"],
  exportVolume: ["Estimado", "Estimate"],
  industryBreadth: ["Sectores", "Sectors"],
  capitalShare: ["Capital", "Capital"],
  naturalResources: ["Perfil", "Profile"],
  geopoliticalIndex: ["Indice", "Index"],
  riskRadar: ["General", "Overall"],
  riskMilitary: ["Militar", "Military"],
  riskEconomic: ["Economico", "Economic"],
  riskDiplomatic: ["Diplomatico", "Diplomatic"],
  riskTerritorial: ["Territorial", "Territorial"],
  qualityScore: ["Calidad", "Quality"],
  diplomaticReach: ["Vinculos", "Links"],
  exMetropole: ["Historia", "History"],
  bloc: ["Alianzas", "Alliances"],
  conflicts: ["Guerras", "Wars"],
  organizations: ["Membresias", "Memberships"],
  rivals: ["Rivales", "Rivals"],
  militaryActive: ["Tropas", "Troops"],
  militarySpending: ["Gasto", "Spending"]
};

function getThemeOptionLabel(theme) {
  return Array.from(document.getElementById("theme-select")?.options || [])
    .find(option => option.value === theme)
    ?.textContent
    ?.trim() || theme;
}

function syncLayersPanelState() {
  const toolbar = document.getElementById("map-toolbar");
  const isOpen = Boolean(toolbar?.open);
  document.body.classList.toggle("layers-panel-open", isOpen);
  if (isOpen) {
    ["compare-hub-panel", "quiz-hub-panel", "news-hub-panel"].forEach(id => {
      const panel = document.getElementById(id);
      if (panel) panel.open = false;
    });
    closeMobileMoreMenu?.();
  }
}

function syncThemeToolbarState() {
  const select = document.getElementById("theme-select");
  if (select && select.value !== currentTheme) {
    select.value = currentTheme;
  }
  const activeLabel = getThemeOptionLabel(currentTheme);
  const activeHint = getThemePickerHint(currentTheme);
  const activeKind = getThemeLayerKind(currentTheme);
  const activeSummary = document.getElementById("layers-summary-active");
  if (activeSummary) {
    activeSummary.textContent = activeLabel;
  }
  const activeContext = document.getElementById("layers-active-context");
  const activeContextLabel = document.getElementById("layers-active-label");
  const activeContextNote = document.getElementById("layers-active-note");
  if (activeContext) {
    activeContext.dataset.layerKind = normalizeText(activeKind);
  }
  if (activeContextLabel) {
    activeContextLabel.textContent = activeLabel;
  }
  if (activeContextNote) {
    activeContextNote.textContent = activeHint ? `${activeKind} - ${activeHint}` : activeKind;
  }
  document.querySelectorAll("[data-theme-picker]").forEach(button => {
    const active = button.dataset.themePicker === currentTheme;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function renderThemePicker() {
  const grid = document.getElementById("theme-quick-grid");
  if (!grid) return;
  const query = normalizeText(document.getElementById("theme-filter-input")?.value || "");
  const groups = THEME_PICKER_GROUPS.map(group => {
    const buttons = group.items
      .map(theme => ({
        theme,
        label: getThemeOptionLabel(theme),
        hint: getThemePickerHint(theme),
        kind: getThemeLayerKind(theme)
      }))
      .filter(item => !query || normalizeText(`${item.label} ${item.hint}`).includes(query))
      .map(item => `
        <button type="button" class="theme-picker-button" data-theme-picker="${escapeHtml(item.theme)}" aria-pressed="${item.theme === currentTheme}" aria-label="${escapeHtml(`${item.label}: ${item.hint || item.kind}`)}" title="${escapeHtml(`${item.label} - ${item.hint || item.kind}`)}">
          <span>${escapeHtml(item.label)}</span>
          <small>${escapeHtml(item.hint)}</small>
          <i>${escapeHtml(item.kind)}</i>
        </button>
      `)
      .join("");
    return buttons ? `<div class="theme-picker-group"><strong>${escapeHtml(currentLanguage === "en" ? group.en : group.es)}</strong><div class="theme-picker-buttons">${buttons}</div></div>` : "";
  }).join("");
  grid.innerHTML = groups || `<p class="legend-note">${currentLanguage === "en" ? "No matching layers." : "No hay capas que coincidan."}</p>`;
  syncThemeToolbarState();
}

function renderGroupSelection(title, descriptor, countries, options = {}) {
  countryPanelRenderToken += 1;
  const conflictModalKey = String(
    options.conflictModalKey
      || (currentPanelState.type === "group" && currentPanelState.title === title ? currentPanelState.conflictModalKey || "" : "")
  );
  const timelineFilter =
    currentPanelState.type === "group" && currentPanelState.title === title
      ? (currentPanelState.timelineFilter || "all")
      : "all";
  const timelineCentury =
    currentPanelState.type === "group" && currentPanelState.title === title
      ? (currentPanelState.timelineCentury || "all")
      : "all";
  const timelineIntensity =
    currentPanelState.type === "group" && currentPanelState.title === title
      ? (currentPanelState.timelineIntensity || "all")
      : "all";
  const timelineRelevance =
    currentPanelState.type === "group" && currentPanelState.title === title
      ? (currentPanelState.timelineRelevance || "all")
      : "all";
  const timelineMode =
    currentPanelState.type === "group" && currentPanelState.title === title
      ? (currentPanelState.timelineMode || "full")
      : "full";
  currentPanelState = {
    type: "group",
    title,
    descriptor,
    countries,
    numericSearch: options.numericSearch,
    conflictModalKey,
    timelineFilter,
    timelineCentury,
    timelineIntensity,
    timelineRelevance,
    timelineMode
  };
  const totalPopulation = countries.reduce((sum, country) => sum + (country.general?.population || 0), 0);
  const avgGdpPerCapita = countries.length
    ? countries.reduce((sum, country) => sum + (country.economy?.gdpPerCapita || 0), 0) / countries.length
    : 0;
  const totalOrganizations = countries.reduce((sum, country) => sum + getCountryOrganizationCount(country), 0);
  const totalConflicts = countries.reduce((sum, country) => sum + getCountryConflictCount(country), 0);
  const aggregateTimeline = countries.length ? buildAggregateTimeline(countries, title) : [];
  const panel = document.getElementById("country-panel");
  panel.innerHTML = `
    <h2>${escapeHtml(title)}</h2>
    ${options.numericSearch ? '<div data-numeric-editor></div>' : ""}
    ${countries.length || !options.numericSearch ? `
    <div class="country-overview-grid relation-overview-grid">
      <div class="overview-card">
        <span class="overview-label">${currentLanguage === "en" ? "Population" : "Poblacion"}</span>
        <strong class="overview-value">${formatNumber(totalPopulation)}</strong>
      </div>
      <div class="overview-card">
        <span class="overview-label">${currentLanguage === "en" ? "Average GDP per capita" : "PBI per capita promedio"}</span>
        <strong class="overview-value">${avgGdpPerCapita ? `US$ ${formatNumber(Math.round(avgGdpPerCapita))}` : t("noData")}</strong>
      </div>
      <div class="overview-card">
        <span class="overview-label">${currentLanguage === "en" ? "Organizations" : "Organizaciones"}</span>
        <strong class="overview-value">${formatNumber(totalOrganizations)}</strong>
      </div>
      <div class="overview-card">
        <span class="overview-label">${currentLanguage === "en" ? "Conflicts" : "Conflictos"}</span>
        <strong class="overview-value">${formatNumber(totalConflicts)}</strong>
      </div>
    </div>
    <p><b>${currentLanguage === "en" ? "Shown total population" : "Poblacion total mostrada"}:</b> ${formatNumber(totalPopulation)}</p>
    <p><b>${currentLanguage === "en" ? "Countries and territories found" : "Paises y territorios encontrados"}:</b> ${countries.length}</p>
    <p><b>${escapeHtml(descriptor)}:</b></p>
    ${conflictModalKey ? `<div class="panel-actions-row group-selection-action"><button type="button" class="panel-action-button" data-conflict-key="${escapeHtml(conflictModalKey)}">${currentLanguage === "en" ? "Open conflict profile" : "Abrir ficha del conflicto"}</button></div>` : ""}
    ${renderCountryActionList(countries, country => country.continent ? translateContinentName(country.continent) : "")}
    <p><b>${currentLanguage === "en" ? "Shared timeline" : "Timeline compartido"}:</b></p>
    ${renderTimelineCollection(aggregateTimeline)}` : `
    <p>${currentLanguage === "en" ? "No countries match the current conditions." : "Ningún país coincide con las condiciones actuales."}</p>`}
  `;
  if (options.numericSearch) {
    const state = options.numericSearch;
    searchCore.mountNumericFilterEditor(panel.querySelector("[data-numeric-editor]"), {
      filters: state.filters.numeric,
      original: state.original,
      open: state.open,
      language: currentLanguage,
      escapeHtml,
      apply(conditions) {
        if (JSON.stringify(conditions) === JSON.stringify(state.filters.numeric)) return false;
        renderSemanticSearchGroup(title, { ...state, filters: { ...state.filters, numeric: conditions }, open: true });
        return true;
      }
    });
  }
  renderNewsHub();

  openCountryModal();
}

function buildTimeline(country) {
  const items = [];
  const countryCode = getCountryCodeByObject(country);
  if (country.history?.year) {
    items.push({
      year: country.history.year,
      category: currentLanguage === "en" ? "Formation" : "Formacion",
      categoryKey: "formation",
      text: `${country.history.type || t("noData")} desde ${country.history.origin || t("noData")}`,
      reference: country.history.origin || country.name,
      contextLabel: country.name
    });
  }

  const organizations = (country.politics?.organizations || [])
    .filter(item => item && item.startYear)
    .sort((a, b) => a.startYear - b.startYear)
    .map(item => ({
      year: item.startYear,
      category: currentLanguage === "en" ? "Organization" : "Organizacion",
      categoryKey: "organization",
      text: `Ingreso a ${getOrganizationDisplayName(item)}`,
      reference: getOrganizationDisplayName(item),
      contextLabel: country.name,
      intensity: "media"
    }));

  items.push(...organizations.slice(0, 10));

  const normalizedConflicts = getConflictsSinceFormation(country)
    .map(normalizeConflictForDisplay)
    .filter(conflict => conflict?.startYear)
    .sort((a, b) => a.startYear - b.startYear);

  normalizedConflicts.slice(0, 10).forEach(conflict => {
    items.push({
      year: conflict.startYear,
      category: currentLanguage === "en" ? "Conflict" : "Conflicto",
      categoryKey: "conflict",
      text: `${conflict.ongoing ? "Conflicto vigente" : "Conflicto"}: ${conflict.name}`,
      reference: conflict.name,
      contextLabel: country.name,
      intensity: "alta"
    });
  });

  if (country.politics?.system && country.history?.year) {
    items.push({
      year: country.history.year,
      category: currentLanguage === "en" ? "System" : "Sistema",
      categoryKey: "system",
      text: `${currentLanguage === "en" ? "Current political system" : "Sistema politico actual"}: ${country.politics.system}`,
      reference: country.politics.system,
      contextLabel: country.name,
      intensity: "media"
    });
  }

  (country.history?.events || []).forEach(event => {
    if (!event?.year || !event?.text) {
      return;
    }

      const categoryMap = {
        politica: "system",
        cambioregimen: "system",
        cambio_regimen: "system",
        constitucion: "constitution",
        estado: "formation",
        union: "formation",
        revolucion: "formation",
        golpe: "coup",
      guerra: "conflict",
      conflicto: "conflict",
      constituyente: "constitution",
      tratado: "treaty",
        acuerdo: "organization",
        division: "secession",
        secesion: "secession",
        independencia: "secession",
        anexion: "annexation",
        descolonizacion: "formation",
      reforma: "system",
      territorio: "annexation",
      disolucion: "formation",
      imperio: "formation",
      economia: "organization"
    };

    items.push({
      year: event.year,
      category: getTimelineCategoryLabel(categoryMap[normalizeText(event.category)] || "formation", toDisplayTitleCase(event.category || (currentLanguage === "en" ? "Event" : "Evento"))),
      categoryKey: categoryMap[normalizeText(event.category)] || "formation",
      text: event.text,
      reference: event.reference || event.text,
      contextLabel: country.name,
      intensity: event.intensity || undefined
    });
  });

  (curatedTimelineExtras[countryCode] || CURATED_TIMELINE_EXTRAS[countryCode] || []).forEach(event => {
    items.push({
      year: event.year,
      category: getTimelineCategoryLabel({
        revolucion: "formation",
        descolonizacion: "formation",
        union: "formation",
        division: "secession",
        constitucion: "constitution",
        golpe: "coup",
        politica: "system",
        reforma: "system",
        territorio: "annexation",
        guerra: "conflict",
        disolucion: "formation"
      }[normalizeText(event.category)] || "formation", toDisplayTitleCase(event.category || (currentLanguage === "en" ? "Event" : "Evento"))),
      categoryKey: {
        revolucion: "formation",
        descolonizacion: "formation",
        union: "formation",
        division: "secession",
        constitucion: "constitution",
        golpe: "coup",
        politica: "system",
        reforma: "system",
        territorio: "annexation",
        guerra: "conflict",
        disolucion: "formation"
      }[normalizeText(event.category)] || "formation",
      text: event.text,
      reference: event.reference || event.text,
      contextLabel: country.name,
      intensity: event.intensity || undefined
    });
  });

  return items
    .filter(item => item.year && item.text)
    .map(item => {
      const enriched = {
        ...item,
        century: getTimelineCentury(item.year),
        intensity: item.intensity || getTimelineIntensity(item),
        relevance: item.relevance || getTimelineRelevance(item)
      };
      return typeof timelineConflictUi.normalizeTimelineEvent === "function"
        ? timelineConflictUi.normalizeTimelineEvent(enriched, { language: currentLanguage, conflicts: normalizedConflicts })
        : enriched;
    })
    .sort((a, b) => {
      if (a.year !== b.year) {
        return a.year - b.year;
      }
      return String(a.text).localeCompare(String(b.text), "es");
    })
    .filter((item, index, list) =>
      index === list.findIndex(other =>
        other.year === item.year &&
        normalizeText(other.text) === normalizeText(item.text)
      )
    );
}

function buildAggregateTimeline(countries, label = "") {
  return countries
    .flatMap(country => buildTimeline(country).map(item => ({
      ...item,
      contextLabel: label || country.name,
      countryName: country.name,
      text: label ? `${country.name}: ${item.text}` : item.text,
      relevance: item.relevance || getTimelineRelevance(item)
    })))
    .sort((a, b) => {
      const relevanceWeight = { alta: 3, media: 2, baja: 1 };
      const relevanceDiff = (relevanceWeight[normalizeText(b.relevance)] || 0) - (relevanceWeight[normalizeText(a.relevance)] || 0);
      if (relevanceDiff !== 0) {
        return relevanceDiff;
      }
      if (a.year !== b.year) {
        return a.year - b.year;
      }
      return String(a.text).localeCompare(String(b.text), "es");
    })
    .filter((item, index, list) =>
      index === list.findIndex(other =>
        other.year === item.year &&
        normalizeText(other.reference || other.text) === normalizeText(item.reference || item.text) &&
        normalizeText(other.countryName || "") === normalizeText(item.countryName || "")
      )
    )
    .slice(0, 48);
}

function filterTimelineItems(items) {
  const activeType = currentPanelState.timelineFilter || "all";
  const activeCentury = currentPanelState.timelineCentury || "all";
  const activeIntensity = currentPanelState.timelineIntensity || "all";
  const activeRelevance = currentPanelState.timelineRelevance || "all";
  const filters = {
    timelineFilter: activeType,
    timelineCentury: activeCentury,
    timelineIntensity: activeIntensity,
    timelineRelevance: activeRelevance
  };

  if (typeof timelineConflictUi.filterTimelineEvents === "function") {
    return timelineConflictUi.filterTimelineEvents(items, filters);
  }

  return items.filter(item => {
    if (activeType !== "all" && item.categoryKey !== activeType) {
      return false;
    }
    if (activeCentury !== "all" && normalizeText(item.century) !== normalizeText(activeCentury)) {
      return false;
    }
    if (activeIntensity !== "all" && normalizeText(item.intensity) !== normalizeText(activeIntensity)) {
      return false;
    }
    if (activeRelevance !== "all" && normalizeText(item.relevance) !== normalizeText(activeRelevance)) {
      return false;
    }
    return true;
  });
}

function renderTimelineControls(items) {
  const activeType = currentPanelState.timelineFilter || "all";
  const activeCentury = currentPanelState.timelineCentury || "all";
  const activeIntensity = currentPanelState.timelineIntensity || "all";
  const activeRelevance = currentPanelState.timelineRelevance || "all";
  const activeMode = currentPanelState.timelineMode || "full";

  const typeFilters = [
    { key: "all", label: currentLanguage === "en" ? "All" : "Todo" },
    { key: "formation", label: currentLanguage === "en" ? "Formation" : "Formacion" },
    { key: "organization", label: currentLanguage === "en" ? "Organizations" : "Organizaciones" },
    { key: "economy", label: currentLanguage === "en" ? "Economy" : "Economia" },
    { key: "conflict", label: currentLanguage === "en" ? "Conflicts" : "Conflictos" },
    { key: "system", label: currentLanguage === "en" ? "System" : "Sistema" },
    { key: "constitution", label: currentLanguage === "en" ? "Constitutions" : "Constituciones" },
    { key: "treaty", label: currentLanguage === "en" ? "Treaties" : "Tratados" },
    { key: "coup", label: currentLanguage === "en" ? "Coups" : "Golpes" },
    { key: "secession", label: currentLanguage === "en" ? "Secessions" : "Secesiones" },
    { key: "annexation", label: currentLanguage === "en" ? "Annexations" : "Anexiones" }
  ].filter(filter => filter.key === "all" || items.some(item => item.categoryKey === filter.key));

  const centuryFilters = [
    { key: "all", label: currentLanguage === "en" ? "All centuries" : "Todos los siglos" },
    ...[...new Set(items.map(item => item.century).filter(Boolean))].map(century => ({ key: century, label: century }))
  ];

  const intensityFilters = [
    { key: "all", label: currentLanguage === "en" ? "Any impact" : "Cualquier impacto" },
    ...[...new Set(items.map(item => item.intensity).filter(Boolean))].map(intensity => ({
      key: intensity,
      label: getTimelineIntensityLabel(intensity)
    }))
  ];

  const relevanceFilters = [
    { key: "all", label: currentLanguage === "en" ? "Any relevance" : "Cualquier relevancia" },
    ...[...new Set(items.map(item => item.relevance).filter(Boolean))].map(relevance => ({
      key: relevance,
      label: getTimelineRelevanceLabel(relevance)
    }))
  ];
  const modeFilters = [
    { key: "full", label: currentLanguage === "en" ? "Full timeline" : "Timeline completo" },
    { key: "teaching", label: currentLanguage === "en" ? "Class timeline" : "Timeline docente" }
  ];

  return `
    <div class="timeline-filters">
      ${typeFilters.map(filter => `
        <button type="button" class="timeline-filter${filter.key === activeType ? " is-active" : ""}" data-timeline-filter="${filter.key}">${escapeHtml(filter.label)}</button>
      `).join("")}
    </div>
    <div class="timeline-filters timeline-filters-secondary">
      ${centuryFilters.map(filter => `
        <button type="button" class="timeline-filter${filter.key === activeCentury ? " is-active" : ""}" data-timeline-century="${escapeHtml(filter.key)}">${escapeHtml(filter.label)}</button>
      `).join("")}
    </div>
    <div class="timeline-filters timeline-filters-secondary">
      ${intensityFilters.map(filter => `
        <button type="button" class="timeline-filter${filter.key === activeIntensity ? " is-active" : ""}" data-timeline-intensity="${escapeHtml(filter.key)}">${escapeHtml(filter.label)}</button>
      `).join("")}
    </div>
    <div class="timeline-filters timeline-filters-secondary">
      ${relevanceFilters.map(filter => `
        <button type="button" class="timeline-filter${filter.key === activeRelevance ? " is-active" : ""}" data-timeline-relevance="${escapeHtml(filter.key)}">${escapeHtml(filter.label)}</button>
      `).join("")}
    </div>
    <div class="timeline-filters timeline-filters-secondary">
      ${modeFilters.map(filter => `
        <button type="button" class="timeline-filter${filter.key === activeMode ? " is-active" : ""}" data-timeline-mode="${escapeHtml(filter.key)}">${escapeHtml(filter.label)}</button>
      `).join("")}
    </div>
  `;
}

function renderTimelineAggregateSummary(items) {
  const counts = {
    constitution: 0,
    coup: 0,
    treaty: 0,
    annexation: 0,
    secession: 0,
    system: 0,
    formation: 0,
    conflict: 0
  };

  items.forEach(item => {
    if (counts[item.categoryKey] !== undefined) {
      counts[item.categoryKey] += 1;
    }
  });

  const summaryItems = [
    { key: "constitution", label: currentLanguage === "en" ? "Constitutions" : "Constituciones" },
    { key: "coup", label: currentLanguage === "en" ? "Coups" : "Golpes" },
    { key: "treaty", label: currentLanguage === "en" ? "Treaties" : "Tratados" },
    { key: "annexation", label: currentLanguage === "en" ? "Annexations" : "Anexiones" },
    { key: "secession", label: currentLanguage === "en" ? "Secessions" : "Secesiones" },
    { key: "system", label: currentLanguage === "en" ? "Regime / reform" : "Regimen / reforma" },
    { key: "formation", label: currentLanguage === "en" ? "Formation / union" : "Formacion / union" },
    { key: "conflict", label: currentLanguage === "en" ? "Conflicts" : "Conflictos" }
  ].filter(item => counts[item.key] > 0);

  if (!summaryItems.length) {
    return "";
  }

  return `
    <div class="country-meta-ribbon timeline-summary-ribbon">
      ${summaryItems.map(item => `<span class="country-meta-pill"><b>${escapeHtml(item.label)}:</b> ${formatNumber(counts[item.key])}</span>`).join("")}
    </div>
  `;
}

function renderTimelineCollection(items, contextCountry = null) {
  const controls = renderTimelineControls(items);
  const preparedItems = typeof timelineConflictUi.groupRepeatedEvents === "function"
    ? timelineConflictUi.groupRepeatedEvents(items)
    : items;
  const filtered = filterTimelineItems(preparedItems);
  const aggregateSummary = !contextCountry && items.some(item => item.countryName) ? renderTimelineAggregateSummary(items) : "";
  const renderWindow = typeof timelineConflictUi.getTimelineRenderWindow === "function"
    ? timelineConflictUi.getTimelineRenderWindow(filtered, { mode: currentPanelState.timelineMode || "full" })
    : { visible: filtered.slice(0, 72), hiddenCount: Math.max(filtered.length - 72, 0), total: filtered.length };
  const stats = typeof timelineConflictUi.getTimelineStats === "function" ? timelineConflictUi.getTimelineStats(filtered) : null;

  if (!filtered.length) {
    return `${controls}${aggregateSummary}<p>${t("noData")}</p>`;
  }

  return `${controls}${aggregateSummary}${stats ? `<p class="timeline-window-note">${currentLanguage === "en" ? "Filtered events" : "Eventos filtrados"}: ${formatNumber(stats.total)}${stats.weakText ? ` · ${currentLanguage === "en" ? "weak texts" : "textos debiles"}: ${formatNumber(stats.weakText)}` : ""}</p>` : ""}<div class="timeline">${renderWindow.visible
    .map(item => {
      const modalKey = registerTimelineModal(item, item.contextLabel || contextCountry?.name || "");
      const groupedLabel = item.groupedCount > 1
        ? ` · ${currentLanguage === "en" ? "grouped" : "agrupados"}: ${formatNumber(item.groupedCount)}`
        : "";
      const refsLabel = item.references?.length
        ? ` · ${currentLanguage === "en" ? "refs" : "refs"}: ${formatNumber(item.references.length)}`
        : "";
      return `
        <button class="timeline-item network-link" type="button" data-timeline-key="${modalKey}" style="--accent:${getTimelineCategoryAccent(item.categoryKey)};">
          <span class="timeline-year">${escapeHtml(formatHistoricalYear(item.year))}</span>
          <span class="timeline-copy">
            <span class="timeline-kicker">${escapeHtml(item.category || (currentLanguage === "en" ? "Event" : "Evento"))} · ${escapeHtml(item.century || "")} · ${escapeHtml(getTimelineIntensityLabel(item.intensity))} · ${escapeHtml(getTimelineRelevanceLabel(item.relevance || getTimelineRelevance(item)))}${escapeHtml(groupedLabel)}${escapeHtml(refsLabel)}</span>
            <span>${escapeHtml(item.text)}</span>
          </span>
        </button>
      `;
    })
    .join("")}</div>${renderWindow.hiddenCount ? `<p class="timeline-window-note">${currentLanguage === "en" ? "Rendering paused to keep the panel responsive. Hidden events" : "Render pausado para mantener la ficha fluida. Eventos ocultos"}: ${formatNumber(renderWindow.hiddenCount)}</p>` : ""}`;
}

function renderTimeline(country) {
  return renderTimelineCollection(buildTimeline(country), country);
}

function buildCompareTimelineSummary(compareCodes) {
  if (!Array.isArray(compareCodes) || compareCodes.length < 2) {
    return "";
  }

  const rows = compareCodes
    .map(code => {
      const country = countriesData[code];
      if (!country) {
        return null;
      }
      const timelineItems = buildTimeline(country);
      const topEvents = timelineItems
        .slice()
        .sort((a, b) => getTimelineIntensityWeight(b.intensity) - getTimelineIntensityWeight(a.intensity) || (b.year || 0) - (a.year || 0))
        .slice(0, 3);
      const conflictCount = getCountryConflictCount(country);
      return `
        <div class="compare-benchmark-card compare-timeline-card">
          <strong>${escapeHtml(country.name)}</strong>
          <span>${currentLanguage === "en" ? "High-impact milestones" : "Hitos de mayor impacto"}: ${formatNumber(topEvents.length)}</span>
          <span>${currentLanguage === "en" ? "Conflicts in profile" : "Conflictos en perfil"}: ${formatNumber(conflictCount)}</span>
          <div class="compare-mini-list">
            ${topEvents.map(item => `<span>${escapeHtml(`${formatHistoricalYear(item.year)}: ${item.reference || item.text}`)}</span>`).join("")}
          </div>
        </div>
      `;
    })
    .filter(Boolean)
    .join("");

  if (!rows) {
    return "";
  }

  return `
    <div class="compare-row compare-summary-row">
      <strong>${currentLanguage === "en" ? "Timeline and conflict profile" : "Perfil temporal y conflictivo"}</strong>
      <div class="compare-benchmark-grid">
        ${rows}
      </div>
    </div>
  `;
}

function renderRelationChips(items) {
  const cleanItems = (items || []).filter(Boolean);
  if (!cleanItems.length) {
    return `<p>${t("noData")}</p>`;
  }

  return `<div class="relation-chips">${cleanItems
    .map(item => `<button type="button" class="relation-chip" data-search-query="${escapeHtml(item)}">${escapeHtml(item)}</button>`)
    .join("")}</div>`;
}

function getCountryCodeByObject(country) {
  if (!country) {
    return "";
  }
  const directCode = countryCodeLookup.get(country) || String(country.code || "").trim();
  const normalizedDirectCode = directCode.toUpperCase();
  if (directCode && countriesData[directCode]) {
    return directCode;
  }
  if (normalizedDirectCode && countriesData[normalizedDirectCode]) {
    return normalizedDirectCode;
  }
  return resolveCountryCode("", country.name || country.general?.officialName || "") || "";
}

function getRankedCountryCode(country) {
  return getCountryCodeByObject(country) ||
    resolveCountryCode("", country?.name) ||
    getCountryEntries().find(([, item]) =>
      item === country || normalizeText(item?.name) === normalizeText(country?.name)
    )?.[0] ||
    "";
}

function getCountrySelectionLayers(code, fallbackName = "") {
  const resolvedCode = resolveCountryCode(code, fallbackName) || String(code || "").trim();
  const linkedCodes = getLinkedCodes(resolvedCode).concat(getLinkedCodes(code));
  const layers = linkedCodes
    .map(item => getCountryLayerByCodeOrName(item, fallbackName))
    .filter(Boolean);
  return uniqueBy(layers, layer => layer.code || layer.featureName);
}

function focusCountrySelectionLayers(layers, { focusMap = true } = {}) {
  if (!layers.length) {
    return false;
  }
  setCountrySelection(layers);
  if (focusMap) {
    fitLayerBounds(createLayerGroup(layers));
  }
  return true;
}

let pendingCountryLayerReadyPromise = null;
let countrySelectionRequestId = 0;

async function ensureCountryLayersReady() {
  if (!viewer) return false;
  if (countryLayers.size) {
    return true;
  }

  if (!pendingCountryLayerReadyPromise) {
    pendingCountryLayerReadyPromise = loadMap(false)
      .catch(error => {
        console.warn("No se pudieron preparar las capas del mapa para seleccionar paises:", error);
        return null;
      })
      .finally(() => {
        pendingCountryLayerReadyPromise = null;
      });
  }

  await pendingCountryLayerReadyPromise;
  return countryLayers.size > 0;
}

function selectCountryLayersWhenReady(code, fallbackName = "", options = {}) {
  if (!viewer || document.body.classList.contains("workspace-lite")) return false;
  const requestId = ++countrySelectionRequestId;
  const applySelection = () => {
    if (requestId !== countrySelectionRequestId) {
      return false;
    }
    const selected = focusCountrySelectionLayers(getCountrySelectionLayers(code, fallbackName), options);
    if (!selected) {
      clearSelection();
    }
    return selected;
  };

  if (countryLayers.size) {
    return applySelection();
  }

  ensureCountryLayersReady().then(ready => {
    if (!ready) {
      return;
    }
    applySelection();
    requestMapRenderSafe("country-selection-ready");
  });
  return false;
}

async function openCountryByCode(rawCode, fallbackName = "", options = {}) {
  const code = resolveCountryCode(rawCode, fallbackName) || String(rawCode || "").trim();
  if (!code) {
    renderEmpty(fallbackName || (currentLanguage === "en" ? "Country not found" : "Pais no encontrado"));
    return false;
  }

  const country = countriesData[code] || await loadCountryDetail(code);
  if (!country) {
    renderEmpty(fallbackName || code);
    return false;
  }

  selectCountryLayersWhenReady(code, country.name || fallbackName, options);
  await renderCountry(country, fallbackName || country.name || code);
  requestMapRenderSafe("open-country");
  return true;
}

async function selectRankedCountry(country) {
  const code = getRankedCountryCode(country);
  await openCountryByCode(code, country?.name || "");
}

function collectRelationGroups(country, countryCode) {
  const relations = country.politics?.relations || {};
  const rivals = (country.politics?.rivals || []);
  const currentRivals = uniqueNormalizedList([
    ...(relations.currentRivals || []),
    ...rivals.filter(rival => rival.type === "actual").map(rival => rival.name || rival)
  ]);
  const historicalRivals = uniqueNormalizedList([
    ...(relations.historicalRivals || []),
    ...rivals.filter(rival => /^(histórico|historico|historical)$/i.test(rival.type || "")).map(rival => rival.name || rival)
  ]);
  const linkedTerritories = uniqueNormalizedList([
    ...(relations.associatedTerritories || relations.linkedTerritories || []),
    ...getLinkedCodes(countryCode)
      .filter(code => code !== countryCode)
      .map(code => countriesData[code]?.name)
      .filter(Boolean)
  ]);
  const typedBlocs = new Set([
    ...(relations.militaryBlocs || []),
    ...(relations.economicBlocs || []),
    ...(relations.diplomaticBlocs || [])
  ].map(normalizeText));

  return {
    exMetropole: relations.exMetropole ? [relations.exMetropole] : [],
    exColonies: uniqueNormalizedList(relations.exColonies || []),
    linkedTerritories,
    militaryBlocs: uniqueNormalizedList(relations.militaryBlocs || []),
    economicBlocs: uniqueNormalizedList(relations.economicBlocs || []),
    diplomaticBlocs: uniqueNormalizedList(relations.diplomaticBlocs || []),
    otherBlocs: uniqueNormalizedList((relations.blocs || []).filter(bloc => !typedBlocs.has(normalizeText(bloc)))),
    militaryAllies: uniqueNormalizedList(relations.militaryAllies || []),
    economicPartners: uniqueNormalizedList(relations.economicPartners || []),
    diplomaticPartners: uniqueNormalizedList(relations.diplomaticPartners || []),
    dependencies: uniqueNormalizedList(relations.dependencies || relations.protectorates || []),
    disputes: uniqueNormalizedList(relations.disputedTerritories || relations.disputes || []),
    currentRivals,
    historicalRivals
  };
}

function renderRelationNetwork(country, countryCode) {
  return countryPanelUi.renderRelationExplorer({
    country,
    countryCode,
    groups: collectRelationGroups(country, countryCode),
    countries: countriesData,
    preferredPeer: compareSelection.find(code => code !== countryCode),
    language: currentLanguage,
    normalizeText,
    escapeHtml
  });
}

function getStaticTextRuntimeContext() {
  return {
    document,
    currentLanguage,
    appMode,
    qualityPreset,
    labelMode,
    autoRotateEnabled,
    translate: t,
    syncMobilePanelControlState,
    updateMapModeToggle,
    renderThemePicker,
    syncThemeToolbarState,
    getNewsTopicLabel,
    updateAppStatusPanel,
    renderSavedFilters,
    renderSavedViews,
    renderSearchMemory,
    updateIntroRuntimeStatus,
    updateIntroActionText,
    renderHelpModalContent
  };
}

function updateStaticText() {
  if (typeof textUi.applyStaticText !== "function") {
    return false;
  }
  return textUi.applyStaticText(getStaticTextRuntimeContext());
}

let rerenderCurrentPanelFrame = null;

function rerenderCurrentPanel() {
  if (document.getElementById("country-modal")?.hidden || rerenderCurrentPanelFrame !== null) {
    return;
  }

  const flush = () => {
    rerenderCurrentPanelFrame = null;
    if (document.getElementById("country-modal")?.hidden) return;

    if (currentPanelState.type === "country" && currentPanelState.code && countriesData[currentPanelState.code]) {
      const country = countriesData[currentPanelState.code];
      if (country.metadata?.isIndex) {
        // Refresh loading/error text without retrying data or replacing its request owner.
        if (currentPanelState.countryLoadLanguage !== currentLanguage) {
          const panel = document.getElementById("country-panel");
          const render = countryDetailPromises.has(currentPanelState.code)
            ? countryPanelUi.renderSkeleton : countryPanelUi.renderLoadError;
          if (panel && typeof render === "function") {
            panel.innerHTML = render(country, currentLanguage, escapeHtml);
            currentPanelState.countryLoadLanguage = currentLanguage;
          }
        }
        return;
      }
      renderCountry(country, currentPanelState.fallbackName);
      return;
    }

    if (currentPanelState.type === "continent") {
      renderContinent(currentPanelState.continent, currentPanelState.countries);
      return;
    }

    if (currentPanelState.type === "religion") {
      renderReligionSelection(currentPanelState.religionName, currentPanelState.countries, currentPanelState.totalNominal);
      return;
    }

    if (currentPanelState.type === "group") {
      renderGroupSelection(currentPanelState.title, currentPanelState.descriptor, currentPanelState.countries, {
        conflictModalKey: currentPanelState.conflictModalKey,
        numericSearch: currentPanelState.numericSearch
      });
      return;
    }

    if (currentPanelState.type === "empty") {
      renderEmpty(currentPanelState.name || t("noData"));
    }
  };

  // Los navegadores suspenden requestAnimationFrame en pestanas en segundo plano.
  rerenderCurrentPanelFrame = setTimeout(flush, 0);
}

function readLocalPreference(key, fallback = null) {
  try {
    return localStorage.getItem(key);
  } catch { return fallback; }
}

function writeLocalPreference(key, value, notify = true) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    if (notify) uiPolish.showToast?.(currentLanguage === "en"
      ? "Could not save on this device. The change only applies to this tab."
      : "No se pudo guardar en este dispositivo. El cambio solo se mantiene en esta pestana.");
    return false;
  }
}

function loadSavedPreferences() {
  const preferences = window.GeoRiskStore.readPreferences(readLocalPreference, STORAGE_KEYS, Object.keys(THEME_STYLES));
  currentLanguage = preferences.language;
  appMode = preferences.appMode;
  savedFilters = preferences.savedFilters;
  savedViews = preferences.savedViews;
  favoriteViews = preferences.favoriteViews;
  searchHistory = preferences.searchHistory;
  savedSearches = preferences.savedSearches;
  document.body.classList.toggle("presentation-mode", appMode === "presentation");
}

function getMedian(values) {
  const sorted = values.filter(value => typeof value === "number" && Number.isFinite(value)).sort((a, b) => a - b);
  if (!sorted.length) {
    return null;
  }

  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2) {
    return sorted[middle];
  }

  return Number(((sorted[middle - 1] + sorted[middle]) / 2).toFixed(1));
}

function buildInflationFallbacks() {
  const continentValues = {};
  const globalValues = [];

  Object.entries(rawInflationByCode).forEach(([code, value]) => {
    const continent = countriesData[code]?.continent;
    const parsed = parseInflationValue(value);
    if (!isValidInflationValue(parsed) || !continent) {
      return;
    }

    continentValues[continent] = continentValues[continent] || [];
    continentValues[continent].push(parsed);
    globalValues.push(parsed);
  });

  inflationFallbackByContinent = Object.fromEntries(
    Object.entries(continentValues).map(([continent, values]) => [continent, getMedian(values)])
  );
  globalInflationFallback = getMedian(globalValues);
}

function isValidInflationValue(value) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 300;
}

function buildWorldBankCountryNameMap(entries) {
  const result = new Map();
  for (const [name, code] of entries) {
    if (!name || !code || !countriesData[code]) {
      continue;
    }

    buildCountryLookupVariants(name).forEach(variant => {
      result.set(variant, code);
    });
  }

  Object.entries(worldBankNameAliasOverrides).forEach(([alias, code]) => {
    if (countriesData[code]) {
      buildCountryLookupVariants(alias).forEach(variant => {
        result.set(variant, code);
      });
    }
  });

  return result;
}

function persistSavedFilters() {
  writeLocalPreference(STORAGE_KEYS.filters, JSON.stringify(savedFilters));
}

function renderSavedFilters() {
  const select = document.getElementById("saved-filters-select");
  if (!select) {
    return;
  }

  select.innerHTML = `<option value="">${currentLanguage === "en" ? "Saved filters" : "Filtros guardados"}</option>${savedFilters
    .map((item, index) => `<option value="${index}">${escapeHtml(item.name)}</option>`)
    .join("")}`;
}

function persistSavedViews() {
  writeLocalPreference(STORAGE_KEYS.views, JSON.stringify(savedViews));
}

function persistFavoriteViews() {
  writeLocalPreference(STORAGE_KEYS.favorites, JSON.stringify(favoriteViews));
}

function renderSavedViews() {
  const select = document.getElementById("saved-views-select");
  if (!select) {
    return;
  }

  select.innerHTML = `<option value="">${currentLanguage === "en" ? "Saved views" : "Vistas guardadas"}</option>${savedViews
    .map((item, index) => {
      const modeLabel = item.mapMode ? item.mapMode.toUpperCase() : "3D";
      const themeLabel = item.theme && item.theme !== "default" ? item.theme : (currentLanguage === "en" ? "political" : "politica");
      return `<option value="${index}">${escapeHtml(`${item.name} · ${modeLabel} · ${themeLabel}`)}</option>`;
    })
    .join("")}`;
}

function renderFavoriteViews() {
  const select = document.getElementById("favorite-views-select");
  if (!select) {
    return;
  }

  select.innerHTML = `<option value="">${currentLanguage === "en" ? "Favorites" : "Favoritos"}</option>${favoriteViews
    .map((item, index) => {
      const modeLabel = item.appMode && item.appMode !== "default" ? item.appMode : (currentLanguage === "en" ? "explore" : "exploracion");
      return `<option value="${index}">${escapeHtml(`${item.name} · ${modeLabel}`)}</option>`;
    })
    .join("")}`;
}

async function openMarkdownDocument(title, fileName) {
  try {
    const markdown = await fetchResourceCached(`./${fileName}?v=${APP_VERSION}`, "text");
    openProductModal(
      title,
      `<div class="product-doc"><pre>${escapeHtml(markdown)}</pre></div>`
    );
  } catch (error) {
    openProductModal(
      title,
      `<p>${currentLanguage === "en" ? "The document could not be loaded." : "No se pudo cargar el documento."}</p>`
    );
  }
}

function parseChangelogMarkdown(markdown) {
  const releases = [];
  let current = null;
  String(markdown || "").split(/\r?\n/).forEach(line => {
    if (/^##\s+/.test(line)) {
      if (current) {
        releases.push(current);
      }
      current = {
        title: line.replace(/^##\s+/, "").trim(),
        summary: "",
        items: []
      };
      return;
    }
    if (!current) {
      return;
    }
    if (/^\-\s+/.test(line)) {
      current.items.push(line.replace(/^\-\s+/, "").trim());
      return;
    }
    if (!current.summary && line.trim()) {
      current.summary = line.trim();
    }
  });
  if (current) {
    releases.push(current);
  }
  return releases;
}

async function renderChangelogPanel() {
  try {
    const markdown = await fetchResourceCached(`./CHANGELOG.md?v=${APP_VERSION}`, "text");
    const releases = parseChangelogMarkdown(markdown).slice(0, 6);
    openProductModal(
      "CHANGELOG",
      `
        <div class="product-summary-grid">
          ${releases.slice(0, 3).map(release => `
            <div class="overview-card">
              <span class="overview-label">${escapeHtml(release.title)}</span>
              <strong class="overview-value">${escapeHtml(release.summary || (currentLanguage === "en" ? "Release notes" : "Notas de version"))}</strong>
            </div>
          `).join("")}
        </div>
        <div class="changelog-release-list">
          ${releases.map(release => `
            <section class="changelog-release-card">
              <h3>${escapeHtml(release.title)}</h3>
              ${release.summary ? `<p>${escapeHtml(release.summary)}</p>` : ""}
              <ul>${release.items.slice(0, 8).map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
            </section>
          `).join("")}
        </div>
      `
    );
  } catch (error) {
    openMarkdownDocument("CHANGELOG", "CHANGELOG.md");
  }
}

async function renderDatasetHealthPanel() {
  await ensureDeferredUiModule("projectAudit");
  const countries = Object.values(countriesData || {});
  const introStats = getIntroCoverageStats();
  const body = projectAuditUi.renderDatasetHealthPanelContent
    ? projectAuditUi.renderDatasetHealthPanelContent({
        language: currentLanguage,
        countries,
        introStats
      })
    : `<div class="help-section"><p>${currentLanguage === "en" ? "Dataset health details are not available yet." : "El detalle de salud del dataset todavia no esta disponible."}</p></div>`;
  openProductModal(
    currentLanguage === "en" ? "Dataset health" : "Salud del dataset",
    body
  );
}

async function renderPerformancePanel() {
  await loadScriptOnce(`./app-performance-ui.js?v=${APP_VERSION}`, "GeoRiskPerformanceUi").catch(error => {
    console.warn("No se pudo cargar el modulo de rendimiento:", error);
  });
  const summary = getBootProfileSummary();
  const stepRows = Object.entries(bootMetrics.steps || {})
    .filter(([, step]) => Number.isFinite(step?.duration))
    .sort((a, b) => (b[1].duration || 0) - (a[1].duration || 0))
    .map(([name, step]) => `
      <li>
        <span>${escapeHtml(name)}</span>
        <div class="health-progress-track"><i style="width:${Math.min(100, Math.max(4, Math.round(((step.duration || 0) / Math.max(summary.total || 1, 1)) * 100)))}%"></i></div>
        <b>${Math.round(step.duration || 0)} ms</b>
      </li>
    `).join("");
  const preset = getPerformancePreset();
  const exportStatus = [
    typeof html2canvas === "function" ? "html2canvas listo" : "html2canvas diferido",
    window.jspdf?.jsPDF ? "jsPDF listo" : "jsPDF diferido"
  ].join(" / ");
  const tuningRows = `
    <li><b>Tier</b>: ${escapeHtml(preset.tier || "auto")}</li>
    <li><b>Resolution scale</b>: ${escapeHtml(String(viewer?.resolutionScale ?? preset.resolutionScale))}</li>
    <li><b>Tile cache</b>: ${escapeHtml(String(viewer?.scene?.globe?.tileCacheSize ?? preset.tileCacheSize))}</li>
    <li><b>Hover</b>: ${shouldUseHoverHighlights() ? "activo" : "reducido"}</li>
    <li><b>Style cache</b>: ${escapeHtml(String(countryStyleCache.size?.() || 0))}</li>
  `;
  const degradationRows = mapDegradationLog.list()
    .slice(0, 8)
    .map(item => `<li><b>${escapeHtml(item.reason || "auto")}</b>: ${escapeHtml(item.mode || currentMapMode)} · ${item.fps ? `${Math.round(item.fps)} FPS · ` : ""}${escapeHtml(item.at || "")}</li>`)
    .join("");
  const body = window.GeoRiskPerformanceUi?.renderPerformancePanelContent
    ? window.GeoRiskPerformanceUi.renderPerformancePanelContent({
        language: currentLanguage,
        summary,
        longTaskMetrics,
        startupFpsMetrics,
        stepRows,
        renderLabel: escapeHtml(getRenderProfileLabel()),
        presetLabel: escapeHtml(getQualityPresetLabel()),
        exportStatus: escapeHtml(exportStatus),
        tuningRows,
        degradationRows
      })
    : `
      <div class="product-summary-grid">
        <div class="overview-card"><span class="overview-label">Total boot</span><strong class="overview-value">${Math.round(summary.total || 0)} ms</strong></div>
        <div class="overview-card"><span class="overview-label">Datos</span><strong class="overview-value">${Math.round(summary.data || 0)} ms</strong></div>
        <div class="overview-card"><span class="overview-label">Export</span><strong class="overview-value">${escapeHtml(exportStatus)}</strong></div>
      </div>
    `;

  openProductModal(
    currentLanguage === "en" ? "Performance" : "Rendimiento",
    body
  );
}

async function renderRiskRadarPanel(restore) {
  const loaded = await ensureDeferredUiModule("riskRadar");
  if (restore && !restore.current()) return;
  const en = currentLanguage === "en";
  const selected = restore?.country || getCurrentThemeSelectedCountry();
  const selectedComponents = selected ? getCountryRiskRadarComponents(selected) : null;
  const body = loaded && riskRadarUi.renderRiskRadarPanelContent
    ? riskRadarUi.renderRiskRadarPanelContent({
        language: currentLanguage,
        selected,
        selectedComponents,
        formatNumber,
        escapeHtml,
        safeUrl: getSafeConflictSourceUrl
      })
    : `<p>${en ? "The radar could not load. Reopen it to retry." : "El radar no se pudo cargar. Volvé a abrirlo para reintentar."}</p>`;
  openProductModal(en ? "Geopolitical observatory" : "Observatorio geopolítico", body);
  if (selectedComponents) riskRadarUi.bindRadarScenario?.(document.getElementById("product-modal-body"), selectedComponents, currentLanguage, {
    weights: restore?.weights,
    save: weights => openResearch({ context: { kind: "radar", codes: [getCountryCodeByObject(selected)], weights } })
  });
}

async function renderConflictAuditPanel() {
  await ensureDeferredUiModule("conflictAudit");
  const report = await fetchResourceCached(`./reports/conflict-audit.json?v=${APP_VERSION}`, "json").catch(() => null);
  if (!report) {
    openProductModal(
      currentLanguage === "en" ? "Conflict audit" : "Auditoria de conflictos",
      `<div class="help-section"><p>${currentLanguage === "en" ? "The audit report is not available yet. Run npm run audit:conflicts." : "El reporte de auditoria todavia no esta disponible. Ejecuta npm run audit:conflicts."}</p></div>`
    );
    return;
  }

  const body = conflictAuditUi.renderConflictAuditPanelContent
    ? conflictAuditUi.renderConflictAuditPanelContent({
        language: currentLanguage,
        report,
        countriesData
      })
    : `<div class="help-section"><p>${currentLanguage === "en" ? "Conflict audit details are not available yet." : "El detalle de auditoria de conflictos todavia no esta disponible."}</p></div>`;

  openProductModal(currentLanguage === "en" ? "Conflict audit" : "Auditoria de conflictos", body);

  document.querySelectorAll("[data-open-country]").forEach(button => {
    button.addEventListener("click", async () => {
      const code = button.dataset.openCountry;
      if (code) {
        closeProductModal();
        await openCountryByCode(code);
      }
    });
  });
  document.querySelectorAll("[data-open-conflict]").forEach(button => {
    button.addEventListener("click", () => {
      const conflictKey = button.dataset.openConflict;
      if (conflictKey) {
        closeProductModal();
        openConflictModal(conflictKey);
      }
    });
  });
}

async function renderProjectAuditPanel() {
  await ensureDeferredUiModule("projectAudit");
  const report = await fetchResourceCached(`./reports/project-audit.json?v=${APP_VERSION}`, "json").catch(() => null);
  if (!report) {
    openProductModal(
      currentLanguage === "en" ? "Project audit" : "Auditoria del proyecto",
      `<div class="help-section"><p>${currentLanguage === "en" ? "The project audit report is not available yet. Run npm run audit:project." : "El reporte de auditoria del proyecto todavia no esta disponible. Ejecuta npm run audit:project."}</p></div>`
    );
    return;
  }

  const fileRows = (report.sourceFiles || []).slice(0, 8).map(file => `
    <article class="audit-issue-card">
      <div>
        <strong>${escapeHtml(file.path)}</strong>
        <small>${escapeHtml(file.human || "s/m")}</small>
      </div>
      <div class="audit-issue-actions">
        <span class="issue-chip">${file.exists ? "ok" : "faltante"}</span>
      </div>
    </article>
  `).join("");
  const actionRows = (report.nextActions || []).map(action => `
    <article class="audit-issue-card">
      <div>
        <strong>${escapeHtml(action)}</strong>
      </div>
    </article>
  `).join("");
  const body = projectAuditUi.renderProjectAuditPanelContent
    ? projectAuditUi.renderProjectAuditPanelContent({
        language: currentLanguage,
        report,
        fileRows,
        actionRows
      })
    : `<div class="help-section"><div class="audit-issue-list">${actionRows}${fileRows}</div></div>`;

  openProductModal(currentLanguage === "en" ? "Project audit" : "Auditoria del proyecto", body);
}

async function renderHelpModalContent({ force = false } = {}) {
  const body = document.getElementById("help-modal-body");
  if (!body) {
    return;
  }
  if (!force && body.dataset.helpLanguage === currentLanguage && body.dataset.loaded === "true") {
    return;
  }

  body.innerHTML = `<h2 id="help-modal-title">${currentLanguage === "en" ? "Quick guide" : "Guia rapida"}</h2><div class="help-section"><p>${currentLanguage === "en" ? "Preparing guide..." : "Preparando guia..."}</p></div>`;
  await ensureDeferredUiModule("help").catch(error => {
    console.warn("No se pudo cargar la guia diferida:", error);
  });
  const renderer = helpUi.renderHelpContent || window.GeoRiskHelpUi?.renderHelpContent;
  if (typeof renderer === "function") {
    body.innerHTML = renderer({ language: currentLanguage });
    body.dataset.loaded = "true";
    body.dataset.helpLanguage = currentLanguage;
  }
}

async function openHelpModal() {
  const modal = document.getElementById("help-modal");
  if (!modal) {
    return;
  }

  modal.hidden = false;
  writeLocalPreference(STORAGE_KEYS.helpSeen, "true", false);
  syncModalOpenState();
  await renderHelpModalContent();
  syncModalOpenState();
}

function closeHelpModal() {
  const modal = document.getElementById("help-modal");
  if (!modal) {
    return;
  }

  modal.hidden = true;
  syncModalOpenState();
}

function setupSavedViewControls() {
  const saveButton = document.getElementById("save-view-button");
  const select = document.getElementById("saved-views-select");
  const favoriteButton = document.getElementById("save-favorite-button");
  const favoriteSelect = document.getElementById("favorite-views-select");
  const appModeSelect = document.getElementById("app-mode-select");
  const introButton = document.getElementById("open-intro-button");
  const healthButton = document.getElementById("open-health-button");
  const riskRadarButton = document.getElementById("open-risk-radar-button");
  const conflictAuditButton = document.getElementById("open-conflict-audit-button");
  const projectAuditButton = document.getElementById("open-project-audit-button");
  const performanceButton = document.getElementById("open-performance-button");
  const changelogButton = document.getElementById("open-changelog-button");
  const docsButton = document.getElementById("open-docs-button");
  const clearLocalCacheButton = document.getElementById("clear-local-cache-button");
  const helpButton = document.getElementById("open-help-button");
  const datasetChip = document.getElementById("dataset-health-chip");
  const renderChip = document.getElementById("render-profile-chip");
  const helpModal = document.getElementById("help-modal");
  const helpClose = document.getElementById("help-modal-close");
  renderSavedViews();
  renderFavoriteViews();

  saveButton?.addEventListener("click", () => {
    const view = getCurrentViewState();
    if (!view.name) {
      view.name = currentLanguage === "en" ? "Saved view" : "Vista guardada";
    }
    savedViews = storeViewEntry(savedViews, view, 10);
    persistSavedViews();
    renderSavedViews();
  });
  favoriteButton?.addEventListener("click", () => {
    const view = getCurrentViewState();
    view.name = view.name || (currentLanguage === "en" ? "Favorite configuration" : "Configuracion favorita");
    favoriteViews = storeViewEntry(favoriteViews, view, 8);
    persistFavoriteViews();
    renderFavoriteViews();
  });

  select?.addEventListener("change", async event => {
    const selected = window.GeoRiskStore.getSavedEntry(savedViews, event.target.value);
    if (!selected) {
      return;
    }
    await applySavedView(selected);
  });
  favoriteSelect?.addEventListener("change", async event => {
    const selected = window.GeoRiskStore.getSavedEntry(favoriteViews, event.target.value);
    if (!selected) {
      return;
    }
    await applySavedView(selected);
  });
  appModeSelect?.addEventListener("change", event => {
    applyAppMode(event.target.value || "default");
  });
  introButton?.addEventListener("click", () => openIntroModal());
  healthButton?.addEventListener("click", () => renderDatasetHealthPanel());
  riskRadarButton?.addEventListener("click", () => renderRiskRadarPanel());
  document.getElementById("open-history-atlas-button")?.addEventListener("click", openHistoricalAtlas);
  document.getElementById("open-research-button")?.addEventListener("click", () => openResearch());
  conflictAuditButton?.addEventListener("click", () => renderConflictAuditPanel());
  projectAuditButton?.addEventListener("click", () => renderProjectAuditPanel());
  performanceButton?.addEventListener("click", () => renderPerformancePanel());
  changelogButton?.addEventListener("click", () => renderChangelogPanel());
  clearLocalCacheButton?.addEventListener("click", () => clearLocalGeoRiskCache());
  docsButton?.addEventListener("click", async () => {
    const userGuide = await fetchResourceCached(`./USER_GUIDE.md?v=${APP_VERSION}`, "text").catch(() => "");
    const technicalGuide = await fetchResourceCached(`./TECHNICAL.md?v=${APP_VERSION}`, "text").catch(() => "");
    const backendPlan = await fetchResourceCached(`./BACKEND_PLAN.md?v=${APP_VERSION}`, "text").catch(() => "");
    openProductModal(
      currentLanguage === "en" ? "Documentation" : "Documentacion",
      `
        <div class="help-section">
          <h3>USER_GUIDE.md</h3>
          <pre>${escapeHtml(userGuide || "No disponible")}</pre>
        </div>
        <div class="help-section">
          <h3>TECHNICAL.md</h3>
          <pre>${escapeHtml(technicalGuide || "No disponible")}</pre>
        </div>
        <div class="help-section">
          <h3>BACKEND_PLAN.md</h3>
          <pre>${escapeHtml(backendPlan || "No disponible")}</pre>
        </div>
      `
    );
  });
  datasetChip?.addEventListener("click", () => renderDatasetHealthPanel());
  renderChip?.addEventListener("click", () => renderPerformancePanel());

  helpButton?.addEventListener("click", () => openHelpModal());
  helpClose?.addEventListener("click", () => closeHelpModal());
  helpModal?.addEventListener("click", event => {
    if (event.target.closest("[data-close-help-modal='true']")) {
      closeHelpModal();
    }
  });
}

function setupProductModalControls() {
  document.getElementById("product-modal-close")?.addEventListener("click", closeProductModal);
  document.getElementById("product-modal")?.addEventListener("click", event => {
    if (event.target.closest("[data-close-product-modal='true']")) {
      closeProductModal();
    }
  });
}

function containModalKeyboardFocus(event) {
  if (event.key !== "Tab" || !activeModalElement || activeModalElement.hidden) {
    return false;
  }

  const focusable = getModalFocusableElements(activeModalElement);
  const dialog = getModalDialog(activeModalElement);
  if (!focusable.length) {
    event.preventDefault();
    dialog?.focus({ preventScroll: true });
    return true;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const current = document.activeElement;
  if (event.shiftKey && (current === first || !activeModalElement.contains(current))) {
    event.preventDefault();
    last.focus({ preventScroll: true });
    return true;
  }
  if (!event.shiftKey && current === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
    return true;
  }
  return false;
}

function setupGlobalKeyboardShortcuts() {
  document.addEventListener("keydown", event => {
    if (containModalKeyboardFocus(event)) {
      return;
    }
    const awaitingWorkspace = document.body.classList.contains("globe-loading") && !document.body.classList.contains("workspace-lite");
    if (awaitingWorkspace && (event.key !== "Escape" || !activeModalElement)) return;

    const targetTag = event.target?.tagName?.toLowerCase?.() || "";
    const isTyping = targetTag === "input" || targetTag === "textarea" || targetTag === "select";

    if (!isTyping && event.key === "/") {
      event.preventDefault();
      document.getElementById("map-search-input")?.focus();
      return;
    }

    if (!isTyping && event.key === "?") {
      event.preventDefault();
      openHelpModal();
      return;
    }

    if (!isTyping && event.key.toLowerCase() === "p") {
      event.preventDefault();
      applyAppMode(appMode === "presentation" ? "default" : "presentation");
      return;
    }

    if (!isTyping && event.key.toLowerCase() === "r") {
      event.preventDefault();
      const rankingsPanel = document.getElementById("rankings-panel");
      if (rankingsPanel) rankingsPanel.open = !rankingsPanel.open;
      return;
    }

    if (!isTyping && event.altKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      const comparePanel = document.getElementById("compare-hub-panel");
      if (comparePanel) comparePanel.open = !comparePanel.open;
      return;
    }

    if (!isTyping && event.altKey && event.key.toLowerCase() === "n") {
      event.preventDefault();
      const newsPanel = document.getElementById("news-hub-panel");
      if (newsPanel) newsPanel.open = !newsPanel.open;
      return;
    }

    if (event.key === "Escape") {
      closeMobilePanels();
      closeMobileHubPanels();
      closeIntroModal();
      closeProductModal();
      closeCountryModal();
      closeHelpModal();
      closeCompareModal();
      closeConflictModal();
      const searchSuggestions = document.getElementById("search-suggestions");
      if (searchSuggestions && !searchSuggestions.hidden) {
        hideSuggestions();
      }
    }
  });
}

function getCurrentViewState() {
  return {
    name: [
      currentPanelState.type === "country" && currentPanelState.code ? countriesData[currentPanelState.code]?.name : "",
      currentTheme !== "default" ? currentTheme : "",
      appMode !== "default" ? appMode : "",
      currentMapMode.toUpperCase()
    ].filter(Boolean).join(" / "),
    savedAt: new Date().toISOString(),
    theme: currentTheme,
    appMode,
    mapMode: currentMapMode,
    filters: getFilterState(),
    selectedCode: currentPanelState.code || ""
  };
}

function getSavedViewSignature(view) {
  return JSON.stringify({
    theme: view?.theme || "default",
    appMode: view?.appMode || "default",
    mapMode: view?.mapMode || "3d",
    selectedCode: view?.selectedCode || "",
    filters: view?.filters || {}
  });
}

function storeViewEntry(collection, view, limit) {
  const signature = getSavedViewSignature(view);
  const next = [view, ...collection.filter(item => getSavedViewSignature(item) !== signature)];
  return next.slice(0, limit);
}

async function applySavedView(view) {
  if (!view) {
    return;
  }
  const requestId = ++savedViewRequestId;

  if (view.appMode) {
    applyAppMode(view.appMode);
  }

  document.getElementById("filter-continent-select").value = view.filters?.continent || "";
  document.getElementById("filter-religion-select").value = view.filters?.religion || "";
  document.getElementById("filter-system-select").value = view.filters?.system || "";
  document.getElementById("filter-organization-select").value = view.filters?.organization || "";
  document.getElementById("filter-history-type-select").value = view.filters?.historyType || "";
  document.getElementById("filter-origin-select").value = view.filters?.origin || "";
  document.getElementById("filter-rival-select").value = view.filters?.rival || "";
  document.getElementById("filter-population-select").value = view.filters?.minPopulation ? String(view.filters.minPopulation) : "";

  if (view.theme) {
    setTheme(view.theme);
    const themeSelect = document.getElementById("theme-select");
    if (themeSelect) {
      themeSelect.value = view.theme;
    }
  }

  const mapReady = !viewer || (activeGeoJsonMode === view.mapMode && viewer.scene.mode ===
    (view.mapMode === "2d" ? Cesium.SceneMode.SCENE2D : Cesium.SceneMode.SCENE3D));
  const transition = view.mapMode && (view.mapMode !== currentMapMode || (!pendingMapModeChange && !mapReady))
    ? applyMapMode(view.mapMode, false) : pendingMapModeChange;
  if (transition && !await transition) return;
  if (requestId !== savedViewRequestId) return;

  applyFilters();

  if (view.selectedCode && countriesData[view.selectedCode]) {
    await selectSearchResult({
      label: countriesData[view.selectedCode].name,
      type: "country",
      value: view.selectedCode
    });
  } else {
    fitWorldView();
  }
}

function mergeCountryCuration(target, source) {
  if (!target || !source || typeof source !== "object") {
    return target;
  }

  if (Array.isArray(source)) {
    return source.map(item => item && typeof item === "object"
      ? mergeCountryCuration({}, item)
      : item);
  }

  Object.entries(source).forEach(([key, value]) => {
    // JSON keys must never reach prototype setters or inherited merge targets.
    if (key === "__proto__" || key === "constructor" || key === "prototype") return;
    if (Array.isArray(value)) {
      target[key] = mergeCountryCuration({}, value);
      return;
    }

    if (value && typeof value === "object") {
      target[key] = Object.hasOwn(target, key) && target[key] && typeof target[key] === "object" && !Array.isArray(target[key])
        ? target[key]
        : {};
      mergeCountryCuration(target[key], value);
      return;
    }

    target[key] = value;
  });

  return target;
}

function sanitizeCountryData(country) {
  const populationFallback =
    country.general?.population ||
    country.general?.capital?.population ||
    (country.general?.cities || []).reduce((sum, city) => sum + (city.population || 0), 0) ||
    1;

  if (!country.general) {
    country.general = {};
  }

  if (country.code && curatedCountryOverrides[country.code]) {
    mergeCountryCuration(country, curatedCountryOverrides[country.code]);
  }

  country.general.population = country.general.population || populationFallback;
  country.general.officialName = country.general.officialName || country.name;
  country.general.historicalNames = Array.isArray(country.general.historicalNames) ? country.general.historicalNames : [];
  country.general.symbols = country.general.symbols || {};
  country.politics = country.politics || {};
  country.history = country.history || {};
  country.economy = country.economy || {};
  country.religion = country.religion || {};
  country.religion.populationBase = country.general.population || 0;
  country.politics.relations = country.politics.relations || {};

  country.history.type = normalizeHistoryType(country);
  country.politics.system = normalizePoliticalSystem(country);

  if (country.general?.capital?.name) {
    country.general.capital.name = normalizeCityDisplayName(country.general.capital.name);
  }

  if (!country.religion.summary) {
    const majorityReligion = getMajorityReligionGroups(country)[0];
    if (majorityReligion?.label) {
      country.religion.summary = majorityReligion.label;
    }
  }

  const directInflation = parseInflationValue(rawInflationByCode[country.code]);
  const overrideInflation = parseInflationValue(INFLATION_OVERRIDES[country.code]);
  const existingInflation = parseInflationValue(country.economy.inflation);
  const continentFallback = inflationFallbackByContinent[country.continent];
  const inheritedFallback =
    directInflation === null &&
    overrideInflation === null &&
    existingInflation !== null &&
    (
      existingInflation === continentFallback ||
      existingInflation === globalInflationFallback
    );

  if (isValidInflationValue(directInflation)) {
    country.economy.inflation = Number(directInflation);
    country.economy.inflationEstimated = false;
  } else if (isValidInflationValue(overrideInflation)) {
    country.economy.inflation = Number(overrideInflation);
    country.economy.inflationEstimated = false;
  } else if (existingInflation !== null && !inheritedFallback) {
    country.economy.inflation = existingInflation;
    country.economy.inflationEstimated = false;
  } else {
    country.economy.inflation = null;
    country.economy.inflationEstimated = false;
  }

  country.politics.organizations = (country.politics.organizations || [])
    .filter(Boolean)
    .filter((organization, index, list) =>
      index === list.findIndex(item =>
        normalizeText(getOrganizationDisplayName(item)) === normalizeText(getOrganizationDisplayName(organization))
      )
    );

  country.politics.rivals = (country.politics.rivals || [])
    .filter(Boolean)
    .filter((rival, index, list) =>
      index === list.findIndex(item =>
        normalizeText(item.name || item) === normalizeText(rival.name || rival) &&
        (item.type || "historico") === (rival.type || "historico")
      )
    );

  country.politics.relations.linkedTerritories = uniqueNormalizedList([
    ...(country.politics.relations.linkedTerritories || []),
    ...(TERRITORY_LINKS[country.code] || [])
      .map(code => countriesData[code]?.name)
      .filter(Boolean)
  ]);
  country.politics.relations.associatedTerritories = uniqueNormalizedList([
    ...(country.politics.relations.associatedTerritories || []),
    ...(country.politics.relations.linkedTerritories || [])
  ]);
  country.politics.relations.blocs = uniqueNormalizedList(country.politics.relations.blocs || []);
  country.politics.relations.militaryBlocs = uniqueNormalizedList(country.politics.relations.militaryBlocs || []);
  country.politics.relations.economicBlocs = uniqueNormalizedList(country.politics.relations.economicBlocs || []);
  country.politics.relations.diplomaticBlocs = uniqueNormalizedList(country.politics.relations.diplomaticBlocs || []);
  country.politics.relations.allies = uniqueNormalizedList(country.politics.relations.allies || []);
  country.politics.relations.militaryAllies = uniqueNormalizedList(country.politics.relations.militaryAllies || []);
  country.politics.relations.economicPartners = uniqueNormalizedList(country.politics.relations.economicPartners || []);
  country.politics.relations.diplomaticPartners = uniqueNormalizedList(country.politics.relations.diplomaticPartners || []);
  country.politics.relations.disputes = uniqueNormalizedList(country.politics.relations.disputes || []);
  country.politics.relations.disputedTerritories = uniqueNormalizedList([
    ...(country.politics.relations.disputedTerritories || []),
    ...(country.politics.relations.disputes || [])
  ]);
  country.politics.relations.protectorates = uniqueNormalizedList(country.politics.relations.protectorates || []);
  country.politics.relations.dependencies = uniqueNormalizedList([
    ...(country.politics.relations.dependencies || []),
    ...(country.politics.relations.protectorates || [])
  ]);
  country.politics.relations.exColonies = uniqueNormalizedList(country.politics.relations.exColonies || []);
  country.politics.relations.currentRivals = uniqueNormalizedList(country.politics.relations.currentRivals || []);
  country.politics.relations.historicalRivals = uniqueNormalizedList(country.politics.relations.historicalRivals || []);
  country.politics.relations.rivalStates = uniqueNormalizedList([
    ...(country.politics.relations.rivalStates || []),
    ...country.politics.rivals.map(rival => rival.name || rival)
  ]);

  country.general.cities = (country.general.cities || [])
    .filter(Boolean)
    .map(city => ({
      ...city,
      name: normalizeCityDisplayName(city.name)
    }))
    .filter(city => normalizeText(city.name) !== normalizeText(country.general?.capital?.name || ""))
    .filter((city, index, list) =>
      index === list.findIndex(item => normalizeText(item.name) === normalizeText(city.name))
    );

  return country;
}

function buildCompareRadarSVG(entries) {
  const size = 220;
  const center = size / 2;
  const radius = 76;
  const axes = [
    { key: "population", label: currentLanguage === "en" ? "Population" : "Poblacion" },
    { key: "gdp", label: "PBI" },
    { key: "gdpPerCapita", label: currentLanguage === "en" ? "GDP pc" : "PBI pc" },
    { key: "military", label: currentLanguage === "en" ? "Military" : "Militar" },
    { key: "organizations", label: currentLanguage === "en" ? "Orgs" : "Orgs" }
  ];
  const maxByKey = Object.fromEntries(axes.map(axis => [
    axis.key,
    Math.max(...entries.map(entry => entry.values[axis.key] || 0), 1)
  ]));

  const rings = [0.25, 0.5, 0.75, 1]
    .map(step => `<circle cx="${center}" cy="${center}" r="${radius * step}" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1" />`)
    .join("");

  const axisLines = axes.map((axis, index) => {
    const angle = ((Math.PI * 2) / axes.length) * index - Math.PI / 2;
    const x = center + Math.cos(angle) * radius;
    const y = center + Math.sin(angle) * radius;
    const lx = center + Math.cos(angle) * (radius + 20);
    const ly = center + Math.sin(angle) * (radius + 20);
    return `
      <line x1="${center}" y1="${center}" x2="${x}" y2="${y}" stroke="rgba(255,255,255,0.16)" stroke-width="1" />
      <text x="${lx}" y="${ly}" fill="rgba(238,245,255,0.86)" font-size="10" text-anchor="middle">${escapeHtml(axis.label)}</text>
    `;
  }).join("");

  const polygons = entries.map((entry, index) => {
    const color = ["#4da3ff", "#8fd694", "#ff9f6e"][index % 3];
    const points = axes.map((axis, axisIndex) => {
      const angle = ((Math.PI * 2) / axes.length) * axisIndex - Math.PI / 2;
      const ratio = (entry.values[axis.key] || 0) / maxByKey[axis.key];
      const x = center + Math.cos(angle) * radius * ratio;
      const y = center + Math.sin(angle) * radius * ratio;
      return `${x},${y}`;
    }).join(" ");
    return `<polygon points="${points}" fill="${color}33" stroke="${color}" stroke-width="2" />`;
  }).join("");

  return `
    <svg viewBox="0 0 ${size} ${size}" class="compare-radar" aria-hidden="true">
      ${rings}
      ${axisLines}
      ${polygons}
    </svg>
  `;
}

function openCompareModal() {
  const modal = document.getElementById("compare-modal");
  const body = document.getElementById("compare-modal-body");
  const compareResults = document.getElementById("compare-results");
  if (!modal || !body || !compareResults || compareSelection.length < 2) {
    return;
  }

  const modalMarkup = compareResults.innerHTML.replaceAll('data-export-target="compare-results"', 'data-export-target="compare-modal-content"')
    .replaceAll('data-share-target="compare-results"', 'data-share-target="compare-modal-content"');
  body.innerHTML = `
    <ul class="compare-modal-header-summary tool-country-list" aria-label="${currentLanguage === "en" ? "Selected countries" : "Países seleccionados"}">${compareSelection.map(code => `<li><b>${escapeHtml(code)}</b> ${escapeHtml(countriesData[code]?.name || code)}</li>`).join("")}</ul>
    <div class="tool-action-group" role="group" aria-label="${currentLanguage === "en" ? "Comparison tools" : "Herramientas de comparación"}">
    <button type="button" class="panel-action-button" data-open-bilateral>${currentLanguage === "en" ? "Bilateral comparison" : "Comparación bilateral"}</button>
    <button type="button" class="panel-action-button" data-open-analytics>${currentLanguage === "en" ? "Multidimensional analysis" : "Análisis multidimensional"}</button>
    <button type="button" class="panel-action-button" data-open-network>${currentLanguage === "en" ? "Relationship network" : "Red de vínculos"}</button>
    <button type="button" class="panel-action-button" data-open-series-comparison>${currentLanguage === "en" ? "Compare historical series" : "Comparar series históricas"}</button>
    <button type="button" class="panel-action-button" data-open-trade-comparison>${currentLanguage === "en" ? "Compare merchandise trade" : "Comparar comercio de mercancías"}</button>
    <button type="button" class="panel-action-button" data-share-compare-context>${currentLanguage === "en" ? "Share context" : "Compartir contexto"}</button>
    </div>
    <div id="compare-modal-content">${modalMarkup}</div>
  `;
  const initial = compareSelection.slice(0, 2);
  body.querySelector("[data-open-analytics]").addEventListener("click",()=>{
    const codes=compareSelection.slice(0,5);
    closeCompareModal();
    void openAnalytics({codes:codes.length?codes:["ARG","BRA"]});
  });
  body.querySelector("[data-open-network]").addEventListener("click",()=>{
    const codes=compareSelection.slice(0,5);
    closeCompareModal();
    void openNetwork({codes});
  });
  body.querySelector("[data-share-compare-context]").addEventListener("click", () =>
    showPublicContext({ kind: "statistical", codes: [...compareSelection], benchmark: compareBenchmarkMode }, body.querySelector(".tool-action-group")));
  body.querySelector("[data-open-bilateral]").addEventListener("click", () => {
    closeCompareModal();
    void openBilateralComparison(initial);
  });
  body.querySelector("[data-open-series-comparison]").addEventListener("click", () => {
    const codes = compareSelection.slice(0, 5);
    closeCompareModal();
    void openSeriesComparison(codes);
  });
  body.querySelector("[data-open-trade-comparison]").addEventListener("click", () => {
    const codes = compareSelection.slice(0, 5);
    closeCompareModal();
    void openSeriesComparison(codes, true);
  });
  addResearchAction(body.querySelector(".tool-action-group"), () => {
    closeCompareModal();
    void openResearch({ context: { kind: "statistical", codes: [...compareSelection], benchmark: compareBenchmarkMode } });
  });
  modal.hidden = false;
  syncModalOpenState();
}

function closeCompareModal() {
  const modal = document.getElementById("compare-modal");
  const body = document.getElementById("compare-modal-body");
  if (!modal || modal.hidden) {
    return;
  }

  modal.hidden = true;
  syncModalOpenState();
  if (body) {
    body.innerHTML = "";
  }
}

function generateGdpPerCapitaRanking() {
  const list = getCachedRanking("gdpPerCapita", () => getCountryValues()
    .filter(country => (country.economy?.gdpPerCapita || 0) > 0)
    .sort((a, b) => (b.economy?.gdpPerCapita || 0) - (a.economy?.gdpPerCapita || 0))
    .slice(0, 10));

  renderInteractiveList("top-gdp-per-capita", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (US$ ${formatNumber(Math.round(country.economy.gdpPerCapita))})`,
    country
  })));
}

function generateOrganizationCountRanking() {
  const list = getCachedRanking("organizationCount", () => getCountryValues()
    .filter(country => getCountryOrganizationCount(country) > 0)
    .sort((a, b) => getCountryOrganizationCount(b) - getCountryOrganizationCount(a))
    .slice(0, 10));

  renderInteractiveList("top-organizations-count", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (${formatNumber(getCountryOrganizationCount(country))})`,
    country
  })));
}

function generateConflictCountRanking() {
  const list = getCachedRanking("conflictCount", () => getCountryValues()
    .filter(country => getCountryWarParticipationCount(country) > 0)
    .sort((a, b) => getCountryWarParticipationCount(b) - getCountryWarParticipationCount(a))
    .slice(0, 10));

  renderInteractiveList("top-conflicts-count", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (${formatNumber(getCountryWarParticipationCount(country))} ${currentLanguage === "en" ? "wars" : "guerras"})`,
    country
  })));
}

function generateMilitaryRanking() {
  const list = getCachedRanking("militaryActive", () => getCountryValues()
    .filter(country => getCountryMilitaryActive(country) > 0)
    .sort((a, b) => getCountryMilitaryActive(b) - getCountryMilitaryActive(a))
    .slice(0, 10));

  renderInteractiveList("top-military-active", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (${formatNumber(getCountryMilitaryActive(country))})`,
    country
  })));
}

function generateReligionDiversityRanking() {
  const list = getCachedRanking("religionDiversity", () => getCountryValues()
    .filter(country => getCountryReligionDiversity(country) > 0)
    .sort((a, b) => getCountryReligionDiversity(b) - getCountryReligionDiversity(a))
    .slice(0, 10));

  renderInteractiveList("top-religion-diversity", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (${formatNumber(getCountryReligionDiversity(country))})`,
    country
  })));
}

function generateOrganizationsReachRanking() {
  const totals = getCachedRanking("organizationsReach", () => {
    const result = {};
    getCountryValues().forEach(country => {
    (country.politics?.organizations || []).forEach(organization => {
      const label = normalizeCategoryLabel(getOrganizationDisplayName(organization));
      if (!label || label === "Sin datos") {
        return;
      }
      result[label] = (result[label] || 0) + 1;
    });
  });
    return result;
  });

  renderInteractiveList("top-organizations-reach", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([organization, count]) => ({
      label: `${organization} (${formatNumber(count)})`,
      organization
    })), item => {
      selectSearchResult({ label: item.organization, type: "organization", value: item.organization });
    });
}

function generateRivalriesRanking() {
  const totals = getCachedRanking("rivalries", () => {
    const result = {};
    getCountryValues().forEach(country => {
    (country.politics?.rivals || []).forEach(rival => {
      const label = normalizeCategoryLabel(rival?.name || rival);
      if (!label || label === "Sin datos") {
        return;
      }
      result[label] = (result[label] || 0) + 1;
    });
  });
    return result;
  });

  renderInteractiveList("top-rivalries", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([rival, count]) => ({
      label: `${rival} (${formatNumber(count)})`,
      rival
    })), item => {
      selectSearchResult({ label: item.rival, type: "rival", value: item.rival });
    });
}

function generateBlocsRanking() {
  const totals = getCachedRanking("blocs", () => {
    const result = {};
    getCountryValues().forEach(country => {
    (country.politics?.relations?.blocs || []).forEach(bloc => {
      const label = normalizeCategoryLabel(bloc);
      if (!label || label === "Sin datos") {
        return;
      }
      result[label] = (result[label] || 0) + 1;
    });
  });
    return result;
  });

  renderInteractiveList("top-blocs", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([bloc, count]) => ({
      label: `${bloc} (${formatNumber(count)})`,
      bloc
    })), item => {
      searchByQuery(item.bloc);
    });
}

function generateMetropolesRanking() {
  const totals = getCachedRanking("metropoles", () => {
    const result = {};
    getCountryValues().forEach(country => {
    const metropole = country.politics?.relations?.exMetropole;
    if (!metropole) {
      return;
    }
    result[metropole] = (result[metropole] || 0) + 1;
  });
    return result;
  });

  renderInteractiveList("top-metropoles", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([metropole, count]) => ({
      label: `${metropole} (${formatNumber(count)})`,
      metropole
    })), item => {
      searchByQuery(item.metropole);
    });
}

function generateHistoryTypesRanking() {
  const totals = getCachedRanking("historyTypes", () => {
    const result = {};
    getCountryValues().forEach(country => {
    const type = normalizeCategoryLabel(country.history?.type);
    if (!type || type === "Sin datos") {
      return;
    }
    result[type] = (result[type] || 0) + 1;
  });
    return result;
  });

  renderInteractiveList("top-history-types", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([historyType, count]) => ({
      label: `${historyType} (${formatNumber(count)})`,
      historyType
    })), item => {
      selectSearchResult({ label: item.historyType, type: "history_type", value: item.historyType });
  });
}

function ensureRankingList(targetId, title) {
  let target = document.getElementById(targetId);
  if (target) {
    return target;
  }
  const container = document.querySelector("#rankings-panel .left-panel-inner");
  if (!container) {
    return null;
  }
  const wrapper = document.createElement("details");
  wrapper.className = "ranking-group";
  const summary = document.createElement("summary");
  summary.textContent = title;
  const content = document.createElement("div");
  content.className = "ranking-group-content";
  target = document.createElement("ul");
  target.id = targetId;
  content.appendChild(target);
  wrapper.appendChild(summary);
  wrapper.appendChild(content);
  container.appendChild(wrapper);
  return target;
}

function getRankingsPanelFilters() {
  return {
    continent: document.getElementById("rankings-continent-filter")?.value || "",
    minPopulation: Number(document.getElementById("rankings-population-filter")?.value || 0)
  };
}

function renderAdvancedRanking(targetId, title, metric, formatter = value => formatNumber(Math.round(value))) {
  const target = ensureRankingList(targetId, title);
  if (!target || typeof rankingsCore.buildRanking !== "function") {
    return;
  }
  const ranking = advancedRankingCache.get(`${metric}:${JSON.stringify(getRankingsPanelFilters())}`, countriesDataRevision, () =>
    rankingsCore.buildRanking(getCountryValues(), metric, { filters: getRankingsPanelFilters(), limit: 10 })
  );
  renderInteractiveList(targetId, ranking.map(item => ({
    label: `${getFlagEmoji(getCountryCodeByObject(item.country))} ${item.name} (${formatter(item.score)})`,
    country: item.country,
    components: item.components
  })));
}

async function generateAdvancedRankings() {
  if (!isRankingsPanelOpen() || document.visibilityState === "hidden") return;
  if (!await ensureDeferredUiModule("rankings") || !isRankingsPanelOpen()
    || document.visibilityState === "hidden") return;
  renderAdvancedRanking("top-risk-score", currentLanguage === "en" ? "Risk ranking" : "Ranking de riesgo", "risk");
  renderAdvancedRanking("top-data-quality", currentLanguage === "en" ? "Data quality ranking" : "Ranking de calidad de datos", "dataQuality");
  renderAdvancedRanking("top-active-conflicts", currentLanguage === "en" ? "Active conflicts" : "Conflictos activos", "activeConflicts");
  renderAdvancedRanking("top-military-pressure", currentLanguage === "en" ? "Military pressure" : "Presion militar", "military");
  renderAdvancedRanking("top-fragility", currentLanguage === "en" ? "Fragility" : "Fragilidad", "fragility");
  renderAdvancedRanking("top-diplomacy", currentLanguage === "en" ? "Diplomatic buffer" : "Ranking diplomatico", "diplomacy");
  advancedRankingsReady = true;
}

function addCountryToCompare(code) {
  if (!code || !countriesData[code]) {
    return;
  }

  compareSelection = compareSelection.filter(item => item !== code);
  compareSelection.unshift(code);
  compareSelection = compareSelection.slice(0, 5);
  compareDataCache.clear();
  renderComparePanel();
}

function syncCountryCompareButton(code = currentPanelState?.code || "") {
  const button = document.getElementById("add-to-compare-button");
  if (!button || !code) {
    return;
  }
  const selected = compareSelection.includes(code);
  button.classList.toggle("is-active", selected);
  button.setAttribute("aria-pressed", String(selected));
  button.textContent = selected
    ? (currentLanguage === "en" ? "Added to comparison" : "Agregado al comparador")
    : t("addToCompare");
}

function removeCountryFromCompare(code) {
  compareSelection = compareSelection.filter(item => item !== code);
  compareDataCache.clear();
  renderComparePanel();
}

function getRankingItemKey(targetId, item) {
  return item.country
    ? `country:${getRankedCountryCode(item.country)}`
    : `${targetId}:${normalizeText(item.label)}`;
}

function setActiveRankingItem(element, rankingKey) {
  activeRankingKey = rankingKey || "";
  document.querySelectorAll(".rank-link.is-active").forEach(activeItem => {
    activeItem.classList.remove("is-active");
    activeItem.setAttribute("aria-pressed", "false");
    activeItem.querySelector("[aria-pressed]")?.setAttribute("aria-pressed", "false");
  });
  if (!element || !rankingKey) {
    syncRankingActiveSummary("");
    return;
  }
  element.classList.add("is-active");
  element.setAttribute("aria-pressed", "true");
  element.querySelector("[aria-pressed]")?.setAttribute("aria-pressed", "true");
  syncRankingActiveSummary(element.textContent.trim());
}

function syncRankingActiveSummary(label = "") {
  const wrapper = document.getElementById("ranking-active-summary");
  const value = document.getElementById("ranking-active-label");
  const kicker = document.getElementById("ranking-active-kicker");
  if (!wrapper || !value) {
    return;
  }
  const hasActive = Boolean(activeRankingKey && label);
  wrapper.classList.toggle("has-active", hasActive);
  value.textContent = hasActive
    ? label.replace(/\s+/g, " ").trim()
    : (currentLanguage === "en" ? "No active selection" : "Sin seleccion activa");
  if (kicker) {
    kicker.textContent = hasActive
      ? (currentLanguage === "en" ? "Active ranking" : "Ranking activo")
      : (currentLanguage === "en" ? "Current selection" : "Seleccion actual");
  }
}

function renderInteractiveList(targetId, items, onClick = () => {}) {
  const target = document.getElementById(targetId);
  if (!target) {
    return;
  }
  target.innerHTML = "";

  if (!items.length) {
    const empty = document.createElement("li");
    empty.className = "rank-empty-state";
    empty.textContent = currentLanguage === "en" ? "No results for this view." : "Sin resultados para esta vista.";
    target.appendChild(empty);
    return;
  }

  items.forEach(item => {
    const li = document.createElement("li");
    const rankingKey = getRankingItemKey(targetId, item);
    li.className = "rank-link";
    li.textContent = item.label;
    li.tabIndex = 0;
    li.setAttribute("role", "button");
    li.setAttribute("aria-label", item.country
      ? `${item.label} - ${currentLanguage === "en" ? "open profile and select on map" : "abrir ficha y marcar en mapa"}`
      : `${item.label} - ${currentLanguage === "en" ? "show group on map" : "mostrar grupo en mapa"}`);
    li.classList.toggle("is-active", activeRankingKey === rankingKey);
    li.setAttribute("aria-pressed", String(activeRankingKey === rankingKey));
    if (activeRankingKey === rankingKey) {
      syncRankingActiveSummary(item.label);
    }
    const activate = () => {
      setActiveRankingItem(li, rankingKey);
      return item.country ? selectRankedCountry(item.country) : onClick(item);
    };
    li.addEventListener("click", activate);
    li.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        activate();
      }
    });
    target.appendChild(li);
  });
}

function getFilterState() {
  return {
    continent: document.getElementById("filter-continent-select").value,
    religion: document.getElementById("filter-religion-select").value,
    system: document.getElementById("filter-system-select").value,
    organization: document.getElementById("filter-organization-select").value,
    language: "",
    bloc: "",
    metropole: "",
    conflict: "",
    period: "",
    historyType: document.getElementById("filter-history-type-select").value,
    origin: document.getElementById("filter-origin-select").value,
    rival: document.getElementById("filter-rival-select").value,
    minPopulation: Number(document.getElementById("filter-population-select").value || 0)
  };
}

function getFilteredCountries(filters = getFilterState()) {
  return getCountryValues().filter(country => {
    if (filters.continent && country.continent !== filters.continent) {
      return false;
    }

    if (filters.religion && !isReligionMajorityInCountry(country, filters.religion)) {
      return false;
    }

    if (filters.system) {
      const systemLabel = normalizePoliticalSystemCategory(country.politics?.system);
      const normalizedSystem = normalizeText(systemLabel);
      if (filters.system === "__monarquia__" && !normalizedSystem.includes("monarquia")) {
        return false;
      }
      if (filters.system === "__semipresidencial__" && !normalizedSystem.includes("semipresid")) {
        return false;
      }
      if (filters.system === "__presidencial__" && !normalizedSystem.includes("presidencial")) {
        return false;
      }
      if (filters.system === "__parlamentario__" && !normalizedSystem.includes("parlament")) {
        return false;
      }
      if (filters.system === "__federal__" && !/(federal|federacion)/.test(normalizedSystem)) {
        return false;
      }
      if (!filters.system.startsWith("__") && systemLabel !== normalizePoliticalSystemCategory(filters.system)) {
        return false;
      }
    }

    if (filters.organization) {
      const requestedOrganization = normalizeCategoryLabel(filters.organization);
      if (
        !(country.politics?.organizations || []).some(
          organization => normalizeCategoryLabel(getOrganizationDisplayName(organization)) === requestedOrganization
        )
      ) {
        return false;
      }
    }

    if (filters.language && !getCountryLanguages(country).some(language => normalizeText(language) === normalizeText(filters.language))) {
      return false;
    }

    if (filters.bloc && !getCountryBlocs(country).some(bloc => normalizeText(bloc) === normalizeText(filters.bloc))) {
      return false;
    }

    if (filters.metropole && normalizeText(country?.politics?.relations?.exMetropole) !== normalizeText(filters.metropole)) {
      return false;
    }

    if (
      filters.conflict &&
      !getCountryConflictsForSearch(country).some(conflict =>
        getConflictAliasList(conflict).some(alias => normalizeText(alias) === normalizeText(filters.conflict))
      )
    ) {
      return false;
    }

    if (filters.period) {
      const matchesPeriod = getHistoryPeriodLabelFromYear(country?.history?.year) === filters.period
        || (country?.history?.events || []).some(event => getHistoryPeriodLabelFromYear(event?.year) === filters.period);
      if (!matchesPeriod) {
        return false;
      }
    }

    if (filters.historyType && getHistoryTypeLabel(country) !== filters.historyType) {
      return false;
    }

    if (filters.origin) {
      const originLabel = getOriginLabel(country);
      const normalizedOrigin = normalizeText(originLabel);
      if (filters.origin === "__british__" && !/britan|reino unido|commonwealth|british/.test(normalizedOrigin)) {
        return false;
      }
      if (filters.origin === "__french__" && !/francia|frances|french/.test(normalizedOrigin)) {
        return false;
      }
      if (filters.origin === "__spanish__" && !/espana|espanol|spanish/.test(normalizedOrigin)) {
        return false;
      }
      if (filters.origin === "__portuguese__" && !/portugal|portugues/.test(normalizedOrigin)) {
        return false;
      }
      if (!filters.origin.startsWith("__") && originLabel !== filters.origin) {
        return false;
      }
    }

    if (
      filters.rival &&
      !(country.politics?.rivals || []).some(
        rival => normalizeCategoryLabel(rival?.name || rival) === filters.rival
      )
    ) {
      return false;
    }

    if (filters.minPopulation && (country.general?.population || 0) < filters.minPopulation) {
      return false;
    }
    if (filters.numeric?.length && !searchCore.matchesNumericFilters(country, filters.numeric)) return false;

    return true;
  });
}

function applyFilters() {
  const filters = getFilterState();
  const countries = getFilteredCountries(filters).sort((a, b) => a.name.localeCompare(b.name, "es"));
  renderSelectableCountryGroup("Filtros globales", "Paises y territorios filtrados", countries);
}


function getOrganizationDisplayName(organization) {
  if (!organization) {
    return "";
  }

  if (typeof organization === "string") {
    return normalizeCategoryLabel(organization);
  }

  const name = normalizeCategoryLabel(organization.name);
  const abbreviation = normalizeCategoryLabel(organization.abbreviation || "");
  if (!abbreviation || normalizeText(name) === normalizeText(abbreviation)) {
    return name;
  }
  const label = `${name} (${abbreviation})`;
  return normalizeCategoryLabel(label);
}

function getOrganizationAliases(organization) {
  if (!organization) {
    return [];
  }

  if (typeof organization === "string") {
    return [organization];
  }

  return [organization.name, organization.abbreviation].filter(Boolean);
}

function getHistoryTypeLabel(country) {
  return normalizeCategoryLabel(country.history?.type || "Sin datos");
}

function getOriginLabel(country) {
  return normalizeCategoryLabel(country.history?.origin || "Sin datos");
}

function registerCriticalCountrySearchEntries(featureNameByCode = {}) {
  Object.entries(countriesData).forEach(([code, country]) => {
    registerCountryAlias(country.name, code, true);
    registerCountryAlias(featureNameByCode[code], code, true);
    registerCountryAlias(code, code, true);
    registerCountryAlias(country.general?.officialName, code, true);
    (country.general?.historicalNames || []).forEach(alias => registerCountryAlias(alias, code, false));
    registerSuggestion(country.name, "country", code, "Pais o territorio", [
      featureNameByCode[code],
      country.general?.officialName,
      ...(country.general?.historicalNames || [])
    ]);
  });
}

function setupCriticalCountrySearchIndex() {
  const nonCountrySuggestions = suggestionItems.filter(item => item.type !== "country");
  suggestionItems.length = 0;
  suggestionItems.push(...nonCountrySuggestions);
  countryAliases.clear();
  registerCriticalCountrySearchEntries();
}

function setupSearchIndex(featureNameByCode) {
  let conflictSuggestionCount = 0;
  const seenConflictSuggestions = new Set();

  suggestionItems.length = 0;
  countryAliases.clear();
  continentAliases.clear();
  religionAliases.clear();
  religionDenominationAliases.clear();
  systemAliases.clear();
  organizationAliases.clear();
  historyTypeAliases.clear();
  originAliases.clear();
  rivalAliases.clear();
  languageAliases.clear();
  blocAliases.clear();
  metropoleAliases.clear();
  conflictAliases.clear();
  periodAliases.clear();

  RELIGION_FAMILY_RULES.forEach(rule => {
    rule.aliases.forEach(alias => registerReligionAlias(alias, rule.label));
    registerSuggestion(rule.label, "religion", rule.label, "Religion", rule.aliases);
  });

  registerCriticalCountrySearchEntries(featureNameByCode);

  Object.entries(countriesData).forEach(([code, country]) => {
    getMajorityReligionGroups(country).forEach(entry => {
      registerReligionAlias(entry.label, entry.label);
      registerSuggestion(entry.label, "religion", entry.label, "Religion");
    });

    getReligionCompositionForDisplay(country.religion).forEach(entry => {
      if (!entry?.name) {
        return;
      }
      const family = getReligionKeyAndLabel(entry.name);
      const denominationLabel = formatReligionDenominationLabel(entry.name, family.label);
      const denominationKey = normalizeText(denominationLabel);
      if (!denominationKey || denominationKey === normalizeText(family.label)) {
        return;
      }
      religionDenominationAliases.set(denominationKey, denominationLabel);
      registerSuggestion(
        denominationLabel,
        "religion_denomination",
        denominationLabel,
        currentLanguage === "en" ? "Religious denomination" : "Denominacion religiosa",
        [entry.name]
      );
    });

    const systemLabel = normalizePoliticalSystemCategory(country.politics?.system);
    if (systemLabel && systemLabel !== "Sin datos") {
      registerLookupAlias(systemAliases, systemLabel, systemLabel);
      registerSuggestion(systemLabel, "system", systemLabel, "Sistema politico");
    }

    (country.politics?.organizations || []).forEach(organization => {
      const label = normalizeCategoryLabel(getOrganizationDisplayName(organization));
      const aliases = uniqueNormalizedList([...getOrganizationAliases(organization), label]);
      if (!label) {
        return;
      }

      aliases.forEach(alias => registerLookupAlias(organizationAliases, alias, label));
      registerSuggestion(label, "organization", label, "Organizacion", aliases);
    });

    const historyType = getHistoryTypeLabel(country);
    if (historyType && historyType !== "Sin datos") {
      registerLookupAlias(historyTypeAliases, historyType, historyType);
      registerSuggestion(historyType, "history_type", historyType, "Tipo historico");
    }

    const origin = getOriginLabel(country);
    if (origin && origin !== "Sin datos") {
      registerLookupAlias(originAliases, origin, origin);
      registerSuggestion(origin, "origin", origin, "Origen historico");
    }

    getCountryLanguages(country).forEach(language => {
      registerLookupAlias(languageAliases, language, language);
      registerSuggestion(language, "language", language, currentLanguage === "en" ? "Language" : "Idioma");
    });

    getCountryBlocs(country).forEach(bloc => {
      registerLookupAlias(blocAliases, bloc, bloc);
      registerSuggestion(bloc, "bloc", bloc, currentLanguage === "en" ? "Bloc or alliance" : "Bloque o alianza");
    });

    const metropole = country?.politics?.relations?.exMetropole;
    if (metropole) {
      registerLookupAlias(metropoleAliases, metropole, metropole);
      registerSuggestion(metropole, "metropole", metropole, currentLanguage === "en" ? "Former metropole" : "Ex metropoli");
    }

    getCountryConflictsForSearch(country).forEach(conflict => {
      const label = getConflictLabel(conflict);
      if (!label || label === "Sin datos") {
        return;
      }
      getConflictAliasList(conflict).forEach(alias => registerLookupAlias(conflictAliases, alias, label));
      const normalizedConflictLabel = normalizeText(label);
      const shouldSuggestConflict =
        conflictSuggestionCount < 180 &&
        !seenConflictSuggestions.has(normalizedConflictLabel) &&
        (
          /(^|\s)(guerra|war|batalla|battle|crisis|asedio|siege)(\s|$)/.test(normalizedConflictLabel) ||
          Boolean(conflict?.startYear)
        );

      if (shouldSuggestConflict) {
        seenConflictSuggestions.add(normalizedConflictLabel);
        conflictSuggestionCount += 1;
        registerSuggestion(label, "conflict", label, currentLanguage === "en" ? "War or battle" : "Guerra o batalla", getConflictAliasList(conflict));
      }
    });

    const period = getHistoryPeriodLabelFromYear(country?.history?.year);
    if (period) {
      registerLookupAlias(periodAliases, period, period);
      registerSuggestion(period, "period", period, currentLanguage === "en" ? "Historical period" : "Periodo historico");
    }

    (country.politics?.rivals || []).forEach(rival => {
      const rivalName = normalizeCategoryLabel(rival?.name || rival);
      if (!rivalName || rivalName === "Sin datos") {
        return;
      }

      registerLookupAlias(rivalAliases, rivalName, rivalName);
      registerSuggestion(rivalName, "rival", rivalName, "Rival historico o actual");
    });
  });

  Object.entries(mapNameAliasOverrides).forEach(([alias, code]) => {
    if (countriesData[code]) {
      registerCountryAlias(alias, code, true);
    }
  });

  const continentNameMap = {
    america: "America",
    americamojibake: "America",
    americas: "America",
    americasmojibake: "America",
    asia: "Asia",
    europa: "Europe",
    europe: "Europe",
    africa: "Africa",
    oceania: "Oceania",
    oceania: "Oceania",
    antartida: "Antarctica",
    antartidamojibake: "Antarctica",
    antarctica: "Antarctica"
  };

  Object.entries(continentNameMap).forEach(([alias, continent]) => {
    continentAliases.set(normalizeText(alias), continent);
  });

  Object.values(countriesData).forEach(country => {
    if (country.continent) {
      continentAliases.set(normalizeText(country.continent), country.continent);
      registerSuggestion(translateContinentName(country.continent), "continent", country.continent, "Continente", [country.continent]);
    }
  });

  [
    "Siglo XXI",
    "Siglo XX",
    "Siglo XIX",
    "Edad Moderna",
    "Edad Media",
    "Antiguedad"
  ].forEach(period => {
    registerLookupAlias(periodAliases, period, period);
    registerSuggestion(period, "period", period, currentLanguage === "en" ? "Historical period" : "Periodo historico");
  });
}

function ensureSearchIndexReady() {
  if (mapSearchAliasesRegistered) {
    return false;
  }

  setupSearchIndex(
    Object.fromEntries(
      Object.entries(countriesData).map(([code, country]) => [code, country.name])
    )
  );
  mapSearchAliasesRegistered = true;
  return true;
}

function getReligionMatches(religionName) {
  return getCountryValues()
    .filter(country => isReligionMajorityInCountry(country, religionName))
    .sort((a, b) => (b.general?.population || 0) - (a.general?.population || 0));
}

function getSuggestions(query) {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) {
    return [];
  }

  const ranked = typeof searchCore.rankSuggestions === "function"
    ? searchCore.rankSuggestions(suggestionItems, query, { isMobile: isMobileLayout(), limit: 10 })
    : suggestionItems
    .map(item => {
      const scores = [
        getSearchScore(normalizedQuery, item.normalizedLabel),
        ...item.normalizedAliases.map(alias => getSearchScore(normalizedQuery, alias)),
        getSearchScore(normalizedQuery, item.subtitle)
      ].filter(Number.isFinite);

      return {
        ...item,
        score: scores.length ? Math.min(...scores) : Number.POSITIVE_INFINITY
      };
    })
    .filter(item => Number.isFinite(item.score))
    .sort((a, b) => {
      if (a.score !== b.score) {
        return a.score - b.score;
      }

      if (a.type !== b.type) {
        return a.type.localeCompare(b.type, "es");
      }

      return a.label.localeCompare(b.label, "es");
    })
    .slice(0, isMobileLayout() ? 6 : 8);

  return typeof searchCore.groupSuggestions === "function"
    ? searchCore.groupSuggestions(ranked, currentLanguage)
    : ranked;
}

function renderSuggestions(query, activeIndex = -1) {
  if (typeof searchCore.rankSuggestions !== "function") {
    ensureDeferredUiModule("search").then(loaded => {
      if (!loaded) return;
      ensureSearchIndexReady();
      if (document.getElementById("map-search-input")?.value === query) {
        renderSuggestions(query, activeIndex);
      }
    });
  }

  const suggestionBox = document.getElementById("search-suggestions");
  const suggestions = getSuggestions(query);

  if (!suggestions.length) {
    suggestionBox.hidden = true;
    suggestionBox.innerHTML = "";
    renderSearchMemory();
    return [];
  }

  suggestionBox.hidden = false;
  const memory = document.getElementById("search-memory");
  if (memory) {
    memory.hidden = true;
  }
  suggestionBox.innerHTML = suggestions
    .map(
      (item, index, list) => `
        ${item.groupLabel && item.groupLabel !== list[index - 1]?.groupLabel ? `<div class="search-suggestion-group">${escapeHtml(item.groupLabel)}</div>` : ""}
        <button
          type="button"
          class="search-suggestion${index === activeIndex ? " is-active" : ""}"
          data-type="${escapeHtml(item.type)}"
          data-value="${escapeHtml(String(item.value))}"
          data-label="${escapeHtml(item.label)}"
        >
          ${escapeHtml(item.label)}
          <small>${escapeHtml(item.subtitle)}</small>
        </button>
      `
    )
    .join("");

  return suggestions;
}

function hideSuggestions() {
  const suggestionBox = document.getElementById("search-suggestions");
  const memory = document.getElementById("search-memory");
  suggestionBox.hidden = true;
  suggestionBox.innerHTML = "";
  if (memory) {
    memory.hidden = true;
  }
}

function getCountriesBySystem(systemLabel) {
  const requestedSystem = normalizePoliticalSystemCategory(systemLabel);
  return getCountryValues()
    .filter(country => normalizePoliticalSystemCategory(country.politics?.system) === requestedSystem)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByOrganization(organizationLabel) {
  const requestedOrganization = normalizeCategoryLabel(organizationLabel);
  return getCountryValues()
    .filter(country =>
      (country.politics?.organizations || []).some(
        organization =>
          normalizeCategoryLabel(getOrganizationDisplayName(organization)) === requestedOrganization ||
          getOrganizationAliases(organization).some(alias => normalizeText(alias) === normalizeText(requestedOrganization))
      )
    )
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByHistoryType(historyType) {
  return getCountryValues()
    .filter(country => getHistoryTypeLabel(country) === historyType)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByOrigin(origin) {
  return getCountryValues()
    .filter(country => getOriginLabel(country) === origin)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getCountriesByRival(rivalName) {
  return getCountryValues()
    .filter(country =>
      (country.politics?.rivals || []).some(
        rival => normalizeCategoryLabel(rival?.name || rival) === rivalName
      )
    )
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

function getLayersForCountries(countries) {
  const layers = [];
  (countries || []).forEach(country => {
    const code = getRankedCountryCode(country);
    getCountrySelectionLayers(code, country?.name || country?.general?.officialName || "")
      .forEach(layer => layers.push(layer));
  });

  return uniqueBy(layers, layer => layer.code || layer.featureName);
}

function selectCountryGroupLayers(countries, { mode = "continent", focusMap = true, retryWhenReady = true } = {}) {
  const layers = getLayersForCountries(countries);
  if (!layers.length) {
    if (retryWhenReady && !countryLayers.size) {
      ensureCountryLayersReady().then(ready => {
        if (ready) {
          selectCountryGroupLayers(countries, { mode, focusMap, retryWhenReady: false });
        }
      });
    } else {
      clearSelection();
    }
    return false;
  }

  if (mode === "religion") {
    mapStyleCore.withEntityEventsSuspended(activeGeoJsonDataSource?.entities, () => {
      clearSelection();
      updateLayerSelection(layers, "religion", RELIGION_HIGHLIGHT_STYLE);
      continentBoundsLayer = createLayerGroup(layers);
    });
    if (focusMap) {
      fitLayerBounds(continentBoundsLayer);
    }
    requestMapRenderSafe("religion-selection");
    return true;
  }

  setContinentSelection(layers);
  if (focusMap) {
    fitLayerBounds(createLayerGroup(layers));
  }
  return true;
}

function renderSelectableCountryGroup(title, subtitle, countries, options = {}) {
  const cleanCountries = uniqueBy(countries || [], country => getRankedCountryCode(country) || country?.name)
    .filter(Boolean);
  if (!cleanCountries.length) {
    renderEmpty(title || (currentLanguage === "en" ? "No results" : "Sin resultados"));
    return false;
  }
  selectCountryGroupLayers(cleanCountries, options);
  renderGroupSelection(title, subtitle, cleanCountries, options);
  return true;
}

function renderSemanticSearchGroup(query, state) {
  const { filters } = state;
  const population = filters.numeric.find(item => item.metric === "population" && [">", ">="].includes(item.op));
  document.getElementById("filter-population-select").value = population ? String(population.min) : "";
  const countries = getFilteredCountries(filters).sort((a, b) => a.name.localeCompare(b.name, "es"));
  const descriptor = currentLanguage === "en" ? "Semantic search result" : "Resultado semantico";
  if (countries.length) selectCountryGroupLayers(countries);
  else clearSelection();
  renderGroupSelection(query, descriptor, countries, { numericSearch: state });
  renderSearchQueryChips(filters, !countries.length);
}

function registerSearchConflictModal(result = {}) {
  const name = translateConflictName(result.value || result.label || "");
  if (!name) {
    return "";
  }

  const startYear = Number(result.startYear);
  const endYear = Number(result.endYear);
  const region = Array.isArray(result.regions) ? result.regions.find(Boolean) : result.region;
  const conflictType = Array.isArray(result.types)
    ? result.types.find(Boolean)
    : (result.conflictType || result.conflict_type || result.category);
  const conflict = {
    name,
    ...(Number.isFinite(startYear) && startYear > 0 ? { startYear } : {}),
    ...(Number.isFinite(endYear) && endYear > 0 ? { endYear } : {}),
    ...(region ? { region, normalizedRegion: region } : {}),
    ...(conflictType ? { type: conflictType, conflictType } : {}),
    ...(typeof result.ongoing === "boolean" ? { ongoing: result.ongoing, active: result.ongoing } : {})
  };
  return registerConflictModal(conflict);
}

function getSearchAliasContext() {
  return {
    countries: countryAliases,
    continents: continentAliases,
    religions: religionAliases,
    religionDenominations: religionDenominationAliases,
    systems: systemAliases,
    organizations: organizationAliases,
    languages: languageAliases,
    blocs: blocAliases,
    metropoles: metropoleAliases,
    conflicts: conflictAliases,
    periods: periodAliases,
    historyTypes: historyTypeAliases,
    origins: originAliases,
    rivals: rivalAliases,
    countryNames: countriesData,
    translateContinentName,
    normalizeText
  };
}

function getCountryMetricValue(country, metric) {
  if (typeof rankingsCore.metricValue === "function") {
    return rankingsCore.metricValue(country, metric);
  }
  const values = {
    population: country.general?.population || 0,
    gdp: country.economy?.gdp || 0,
    gdpPerCapita: country.economy?.gdpPerCapita || 0,
    conflicts: getCountryWarParticipationCount(country),
    activeConflicts: getCountryConflictsForSearch(country).filter(conflict => conflict?.ongoing || conflict?.active || conflict?.status === "activo").length,
    organizations: getCountryOrganizationCount(country),
    military: getCountryMilitaryActive(country)
  };
  return values[metric] || 0;
}

function getCountriesForNaturalRanking(naturalQuery) {
  const filters = naturalQuery?.filters || {};
  const organizationMembers = filters.organization ? new Set(getCountriesByOrganization(filters.organization)) : null;
  return getCountryValues()
    .filter(country => {
      if (filters.continent && country.continent !== filters.continent) return false;
      if (filters.religion && !isReligionMajorityInCountry(country, filters.religion)) return false;
      if (filters.system && normalizePoliticalSystemCategory(country.politics?.system) !== normalizePoliticalSystemCategory(filters.system)) return false;
      if (organizationMembers && !organizationMembers.has(country)) return false;
      if (filters.bloc && !getCountryBlocs(country).some(bloc => normalizeText(bloc) === normalizeText(filters.bloc))) return false;
      if (filters.rival && !(country.politics?.rivals || []).some(rival => normalizeCategoryLabel(rival?.name || rival) === filters.rival)) return false;
      return true;
    })
    .map(country => ({ country, score: getCountryMetricValue(country, naturalQuery.metric) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 15)
    .map(item => item.country);
}

function renderNaturalRankingSearch(rawQuery, naturalQuery) {
  const cached = searchResultCache.get(rawQuery);
  const countries = cached || searchResultCache.set(rawQuery, getCountriesForNaturalRanking(naturalQuery));
  if (!renderSelectableCountryGroup(
    rawQuery,
    currentLanguage === "en" ? "Natural ranking query" : "Consulta natural de ranking",
    countries
  )) {
    return false;
  }
  pushSearchHistory(rawQuery);
  renderSearchQueryChips({ ...naturalQuery.filters, ...naturalQuery.chips });
  dismissSearchInput();
  return true;
}

function getGeoJsonPathForCurrentMode(bootPhase = false) {
  const saveData = globalThis.navigator?.connection?.saveData === true;
  if (typeof mapCore.getGeoJsonPathForMode === "function") {
    return mapCore.getGeoJsonPathForMode({
      mode: currentMapMode,
      bootPhase,
      saveData,
      isMobile: isMobileLayout(),
      near: get3DZoomBucket() === "near"
    });
  }
  return (currentMapMode === "2d" || bootPhase || isMobileLayout() || saveData || get3DZoomBucket() !== "near")
    ? "./data/world_countries_simplified.geo.json"
    : "./data/world_countries.geo.json";
}

async function selectSearchResult(result) {
  if (!result) {
    return;
  }

  const input = document.getElementById("map-search-input");
  input.value = result.label;
  pushSearchHistory(result.label);
  renderSearchQueryChips(null);
  dismissSearchInput();

  if (result.type === "country") {
    const countryCode = result.value;
    if (countryCode) {
      await openCountryByCode(countryCode, result.label);
      return;
    }
  }

  if (result.type === "continent") {
    const continentEntries = getCountryEntries().filter(
      ([, country]) => country.continent === result.value
    );
    const countries = continentEntries.map(([, country]) => country);
    if (countries.length) {
      selectCountryGroupLayers(countries);
      renderContinent(translateContinentName(result.value), countries);
      return;
    }
  }

  if (result.type === "religion") {
    const matches = getReligionMatches(result.value);
    if (matches.length) {
      selectCountryGroupLayers(matches, { mode: "religion" });
      const totalNominal = matches.reduce(
        (sum, country) => sum + getReligionNominalPopulation(country, result.value),
        0
      );

      renderReligionSelection(result.label, matches, totalNominal);
      return;
    }
  }

  if (result.type === "religion_denomination") {
    const matches = getReligionDenominationMatches(result.value);
    if (matches.length) {
      selectCountryGroupLayers(matches, { mode: "religion" });
      const totalNominal = matches.reduce(
        (sum, country) => sum + getReligionDenominationNominalPopulation(country, result.value),
        0
      );

      renderReligionSelection(result.label, matches, totalNominal);
      return;
    }
  }

  if (result.type === "system") {
    const countries = getCountriesBySystem(result.value);
    if (renderSelectableCountryGroup(result.label, "Paises con este sistema politico", countries)) {
      return;
    }
  }

  if (result.type === "organization") {
    const countries = getCountriesByOrganization(result.value);
    if (renderSelectableCountryGroup(result.label, "Paises miembros encontrados", countries)) {
      return;
    }
  }

  if (result.type === "language") {
    const countries = getCountriesByLanguage(result.value);
    if (renderSelectableCountryGroup(
      result.label,
      currentLanguage === "en" ? "Countries using this language" : "Paises que usan este idioma",
      countries
    )) {
      return;
    }
  }

  if (result.type === "bloc") {
    const countries = getCountriesByBloc(result.value);
    if (renderSelectableCountryGroup(
      result.label,
      currentLanguage === "en" ? "Countries in this bloc or alliance" : "Paises en este bloque o alianza",
      countries
    )) {
      return;
    }
  }

  if (result.type === "metropole") {
    const countries = getCountriesByMetropole(result.value);
    if (renderSelectableCountryGroup(
      result.label,
      currentLanguage === "en" ? "Countries linked to this former metropole" : "Paises ligados a esta ex metropoli",
      countries
    )) {
      return;
    }
  }

  if (result.type === "history_type") {
    const countries = getCountriesByHistoryType(result.value);
    if (renderSelectableCountryGroup(result.label, "Paises con este tipo de formacion", countries)) {
      return;
    }
  }

  if (result.type === "period") {
    const countries = getCountriesByPeriod(result.value);
    if (renderSelectableCountryGroup(
      result.label,
      currentLanguage === "en" ? "Countries linked to this period" : "Paises ligados a este periodo",
      countries
    )) {
      return;
    }
  }

  if (result.type === "conflict") {
    const indexedCountries = Array.isArray(result.countries)
      ? result.countries.map(code => countriesData[code]).filter(Boolean)
      : [];
    const countries = indexedCountries.length ? indexedCountries : getCountriesByConflict(result.value);
    const conflictModalKey = registerSearchConflictModal(result);
    if (renderSelectableCountryGroup(
      result.label,
      currentLanguage === "en" ? "Countries linked to this war or battle" : "Paises ligados a esta guerra o batalla",
      countries,
      { conflictModalKey }
    )) {
      return;
    }
  }

  if (result.type === "origin") {
    const countries = getCountriesByOrigin(result.value);
    if (renderSelectableCountryGroup(result.label, "Paises con este origen historico", countries)) {
      return;
    }
  }

  if (result.type === "rival") {
    const countries = getCountriesByRival(result.value);
    if (renderSelectableCountryGroup(result.label, "Paises que mencionan este rival", countries)) {
      return;
    }
  }

  renderEmpty(`No se encontro "${result.label}"`);
  dismissSearchInput();
}

async function searchMap() {
  const requestId = ++searchRequestId;
  const input = document.getElementById("map-search-input");
  const rawQuery = input?.value || "";
  const historical=rawQuery.match(/^\s*(?:historia|history)\s*:\s*(.*)$/i);
  if(historical){dismissSearchInput();return openEvolution({query:historical[1].slice(0,120)});}
  const query = normalizeText(rawQuery);
  if (!query || document.visibilityState === "hidden") return;
  const countryCode = countryAliases.get(query);
  const country = countriesData[countryCode];
  if (country) {
    await selectSearchResult({ type: "country", value: countryCode, label: country.name || countryCode });
    return;
  }
  const panelOwner = countryPanelRenderToken;
  const isCurrent = () => requestId === searchRequestId && input.value === rawQuery
    && panelOwner === countryPanelRenderToken && document.visibilityState !== "hidden";
  if (!await ensureDeferredUiModule("search") || !isCurrent()) return;
  ensureSearchIndexReady();

  const aliasContext = getSearchAliasContext();
  const naturalRankingQuery = typeof searchCore.parseNaturalQuery === "function"
    ? searchCore.parseNaturalQuery(rawQuery, aliasContext)
    : null;
  if (naturalRankingQuery && renderNaturalRankingSearch(rawQuery, naturalRankingQuery)) {
    return;
  }

  const exactCountryResult = typeof searchCore.resolveAliasResult === "function"
    ? searchCore.resolveAliasResult(rawQuery, aliasContext, { types: ["country"] })
    : null;
  if (exactCountryResult) {
    await selectSearchResult(exactCountryResult);
    return;
  }

  const semanticFilters = typeof searchCore.parseSemanticFilters === "function"
    ? searchCore.parseSemanticFilters(rawQuery, aliasContext)
    : null;
  if (semanticFilters) {
    document.getElementById("filter-continent-select").value = semanticFilters.continent;
    document.getElementById("filter-religion-select").value = semanticFilters.religion;
    document.getElementById("filter-system-select").value = semanticFilters.system;
    document.getElementById("filter-organization-select").value = semanticFilters.organization;
    document.getElementById("filter-history-type-select").value = semanticFilters.historyType;
    document.getElementById("filter-origin-select").value = semanticFilters.origin;
    document.getElementById("filter-rival-select").value = semanticFilters.rival;
    const { minPopulation, numeric, ...facets } = semanticFilters;
    const original = numeric || (minPopulation ? [{ metric: "population", op: ">=", min: minPopulation, max: minPopulation }] : []);
    renderSemanticSearchGroup(rawQuery, { filters: { ...facets, numeric: original }, original });
    pushSearchHistory(rawQuery);
    dismissSearchInput();
    return;
  }

  const firstSuggestion = getSuggestions(rawQuery)[0];
  if (firstSuggestion && firstSuggestion.normalizedLabel === query) {
    await selectSearchResult(firstSuggestion);
    return;
  }

  const primaryAliasResult = typeof searchCore.resolveAliasResult === "function"
    ? searchCore.resolveAliasResult(rawQuery, aliasContext, {
        types: ["country", "continent", "religion", "religion_denomination", "system", "organization", "language", "bloc", "metropole", "conflict"]
      })
    : null;
  if (primaryAliasResult) {
    await selectSearchResult(primaryAliasResult);
    return;
  }

  const indexedConflict = typeof searchCore.findPublicConflictIndexEntry === "function"
    ? await searchCore.findPublicConflictIndexEntry(rawQuery, {
        appVersion: APP_VERSION,
        fetchResourceCached,
        translateConflictName
    })
    : null;
  if (!isCurrent()) return;
  if (indexedConflict) {
    await selectSearchResult({
      label: indexedConflict.name,
      type: "conflict",
      value: indexedConflict.name,
      countries: indexedConflict.countries || [],
      startYear: indexedConflict.startYear,
      endYear: indexedConflict.endYear,
      ongoing: indexedConflict.ongoing,
      regions: indexedConflict.regions || [],
      types: indexedConflict.types || []
    });
    return;
  }

  const secondaryAliasResult = typeof searchCore.resolveAliasResult === "function"
    ? searchCore.resolveAliasResult(rawQuery, aliasContext, {
        types: ["period", "history_type", "origin", "rival"]
      })
    : null;
  if (secondaryAliasResult) {
    await selectSearchResult(secondaryAliasResult);
    return;
  }

  renderEmpty(`No se encontro "${rawQuery}"`);
  dismissSearchInput();
}

async function searchByQuery(rawQuery) {
  const input = document.getElementById("map-search-input");
  input.value = rawQuery;
  await searchMap();
}

function runCriticalGlobalStats() {
  generateWorldPopulation();
}

function isRankingsPanelOpen() {
  return Boolean(document.getElementById("rankings-panel")?.open);
}

function runDeferredGlobalStatsBatch(step = 0) {
  if (!isRankingsPanelOpen()) {
    deferredGlobalStatsReady = false;
    deferredGlobalStatsTimer = null;
    return;
  }

  const batches = [
    () => {
      generateTopPopulation();
      generateContinents();
      generateReligions();
    },
    () => {
      generateGdpRanking();
      generateInflationRanking();
      generateSystemRanking();
      generateGdpPerCapitaRanking();
    },
    () => {
      generateOrganizationCountRanking();
      generateConflictCountRanking();
      generateMilitaryRanking();
      generateReligionDiversityRanking();
    },
    () => {
      generateOrganizationsReachRanking();
      generateRivalriesRanking();
      generateBlocsRanking();
      generateMetropolesRanking();
      generateHistoryTypesRanking();
      generateAdvancedRankings();
    },
    () => {
      if (document.getElementById("news-hub-panel")?.open) {
        renderNewsHub(currentPanelState.code || "");
      }
      if (document.getElementById("quiz-hub-panel")?.open) {
        renderQuizPanel();
      }
      if (document.getElementById("compare-hub-panel")?.open) {
        renderComparePanel();
      }
      deferredGlobalStatsReady = true;
    }
  ];

  const task = batches[step];
  if (!task) {
    deferredGlobalStatsReady = true;
    return;
  }

  const schedule = window.requestIdleCallback
    ? callback => window.requestIdleCallback(callback, { timeout: 600 })
    : callback => setTimeout(callback, step === 0 ? 80 : 40);

  Promise.resolve(task()).finally(() => {
    deferredGlobalStatsTimer = schedule(() => runDeferredGlobalStatsBatch(step + 1));
  });
}

function scheduleDeferredGlobalStats(force = false) {
  if (deferredGlobalStatsReady && !force) {
    return;
  }
  if (deferredGlobalStatsTimer) {
    if (window.cancelIdleCallback) {
      window.cancelIdleCallback(deferredGlobalStatsTimer);
    } else {
      clearTimeout(deferredGlobalStatsTimer);
    }
    deferredGlobalStatsTimer = null;
  }
  deferredGlobalStatsReady = false;
  const schedule = window.requestIdleCallback
    ? callback => window.requestIdleCallback(callback, { timeout: 1200 })
    : callback => setTimeout(callback, 120);
  deferredGlobalStatsTimer = schedule(() => runDeferredGlobalStatsBatch(0));
}

async function loadSupplementalData() {
  if (loadSupplementalDataPromise) {
    return loadSupplementalDataPromise;
  }

  loadSupplementalDataPromise = (async () => {
    const supplemental = await fetchResourceCached(`./data/runtime_supplemental.json?v=${APP_VERSION}`, "json");
    rawPoliticsSystems = supplemental.politics || {};
    rawHistorySystems = supplemental.history || {};
    rawInflationByCode = supplemental.inflation || {};
    populationGrowthByCode = supplemental.populationGrowth || {};
    countryCodeByEnglishName = buildWorldBankCountryNameMap(supplemental.countryNames || []);
    buildInflationFallbacks();
    refreshGlobalStats();
    rerenderCurrentPanel?.();
  })().catch(error => {
    loadSupplementalDataPromise = null;
    console.warn("No se pudieron cargar datos suplementarios al arranque:", error);
  });

  return loadSupplementalDataPromise;
}

async function loadDeferredDataEnhancements() {
  if (loadDeferredDataEnhancementsPromise) {
    return loadDeferredDataEnhancementsPromise;
  }

  loadDeferredDataEnhancementsPromise = (async () => {
    await loadSupplementalData();
  })().catch(error => {
    console.warn("No se pudieron completar las mejoras diferidas del arranque:", error);
  });

  return loadDeferredDataEnhancementsPromise;
}

async function loadConflictDetailsIndex() {
  if (!loadConflictDetailsIndexPromise) {
    loadConflictDetailsIndexPromise = fetchResourceCached(
      `./data/conflicts/details_index.json?v=${APP_VERSION}`,
      "json"
    ).then(async index => {
      await ensureConflictAliasesLoaded();
      const byName = new Map();
      (index?.conflicts || []).forEach(entry => {
        [entry?.name, translateConflictName(entry?.name || "")]
          .map(normalizeText)
          .filter(Boolean)
          .forEach(key => byName.set(key, entry));
      });
      return byName;
    }).catch(error => {
      console.warn("No se pudo cargar el indice de conflictos detallados:", error);
      return new Map();
    });
  }
  return loadConflictDetailsIndexPromise;
}

async function loadWikipediaConflictDetails(conflictName) {
  await ensureConflictAliasesLoaded();
  const normalizedName = normalizeText(translateConflictName(conflictName || ""));
  if (!normalizedName) {
    return null;
  }
  if (conflictDetailShardPromises.has(normalizedName)) {
    return conflictDetailShardPromises.get(normalizedName);
  }

  const detailPromise = (async () => {
    markBootStepStart("fetchConflictDetailShard");
    try {
      const detailsIndex = await loadConflictDetailsIndex();
      const indexEntry = detailsIndex.get(normalizedName) || detailsIndex.get(normalizeText(conflictName));
      if (!indexEntry?.path) {
        markBootStepEnd("fetchConflictDetailShard", { skipped: true });
        return null;
      }
      const importedDetail = await fetchResourceCached(`./${indexEntry.path}?v=${APP_VERSION}`, "json");
      const detailName = indexEntry.name || importedDetail?.name || conflictName;
      wikipediaConflictDetailOverrides[detailName] = importedDetail;
      wikipediaConflictDetailOverrides[conflictName] = importedDetail;
      mergeImportedConflictDetails({
        [detailName]: importedDetail,
        [conflictName]: importedDetail
      });
      deferredDataStatus.wikipediaConflicts = true;
      markBootStepEnd("fetchConflictDetailShard");
      refreshGlobalStats();
      updateAppStatusPanel();
      return importedDetail;
    } catch (error) {
      markBootStepEnd("fetchConflictDetailShard", { skipped: true });
      console.warn(`No se pudo cargar el detalle de ${conflictName}:`, error);
      return null;
    }
  })();

  conflictDetailShardPromises.set(normalizedName, detailPromise);
  return detailPromise;
}

function validateStartupCountryIndex(data) {
  const entries = data && typeof data === "object" && !Array.isArray(data) ? Object.entries(data) : [];
  if (!entries.length || entries.some(([code, country]) => !/^(?:[A-Z]{3}|CS-KM|-99)$/.test(code) ||
    !country || typeof country !== "object" || Array.isArray(country) ||
    typeof country.name !== "string" || !country.name.trim() ||
    !country.general || typeof country.general !== "object" || Array.isArray(country.general))) {
    throw new Error(currentLanguage === "en" ? "The country index is empty or invalid." : "El indice de paises esta vacio o es invalido.");
  }
}

async function loadData() {
  if (loadDataPromise) {
    return loadDataPromise;
  }

  loadDataPromise = measureBootStep("loadData", async () => {
    const countriesPromise = measureBootStep("fetchCountriesIndex", async () => {
      const result = await fetchResourceCached(`./data/countries_index.json?v=${APP_VERSION}`, "json");
      validateStartupCountryIndex(result);
      return result;
    });
    const aliasPromise = measureBootStep("fetchGeoAliases", async () => {
      const result = await fetchResourceCached(`./data/geo_aliases.json?v=${APP_VERSION}`, "json");
      const maps = [result?.mapNameAliases, result?.worldBankNameAliases];
      if (maps.some(map => !map || typeof map !== "object" || Array.isArray(map) ||
        Object.values(map).some(value => typeof value !== "string" || !value.trim()))) {
        throw new Error(currentLanguage === "en" ? "The geographic aliases are invalid." : "Los alias geograficos son invalidos.");
      }
      return result;
    });

    const [countriesJson, aliasConfigJson] = await Promise.all([
      countriesPromise,
      aliasPromise
    ]);

    mapNameAliasOverrides = aliasConfigJson?.mapNameAliases || {};
    mapNameAliasIndex = buildNormalizedAliasIndex(mapNameAliasOverrides);
    worldBankNameAliasOverrides = aliasConfigJson?.worldBankNameAliases || {};

    await hydrateCountriesData(countriesJson);
    setupCriticalCountrySearchIndex();
    deferredDataStatus.countryIndex = true;
    refreshLoadedCountryLayers();
    updateAppStatusPanel();
  }).catch(error => {
    loadDataPromise = null;
    throw error;
  });

  return loadDataPromise;
}

function refreshGlobalStats() {
  runCriticalGlobalStats();
  if (isRankingsPanelOpen()) scheduleDeferredGlobalStats(true);
  else deferredGlobalStatsReady = false;
}

function loadScriptOnce(src, globalFlag) {
  if (globalFlag && window[globalFlag]) {
    return Promise.resolve(window[globalFlag]);
  }

  const existing = document.querySelector(`script[data-dynamic-src="${src}"]`);
  if (existing?.dataset.loaded === "true") {
    return Promise.resolve(globalFlag ? window[globalFlag] : true);
  }

  return new Promise((resolve, reject) => {
    const script = existing || document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.dynamicSrc = src;
    let settled = false;
    const finish = success => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
      if (success) {
        script.dataset.loaded = "true";
        resolve(globalFlag ? window[globalFlag] : true);
      } else {
        script.remove();
        reject(new Error(`No se pudo cargar ${src}`));
      }
    };
    const onLoad = () => finish(!globalFlag || Boolean(window[globalFlag]));
    const onError = () => finish(false);
    const timer = setTimeout(onError, 20000);
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    try {
      if (!existing) document.body.appendChild(script);
    } catch {
      finish(false);
    }
  });
}

async function loadRuntimeCuration() {
  if (loadRuntimeCurationPromise) {
    return loadRuntimeCurationPromise;
  }

  loadRuntimeCurationPromise = measureBootStep("loadRuntimeCuration", async () => {
    await Promise.all([
      loadScriptOnce(`./app-conflict-rules.js?v=${APP_VERSION}`, "GeoRiskConflictRules"),
      loadScriptOnce(`./app-curation.js?v=${APP_VERSION}`, "GeoRiskCuration")
    ]);
    mergeRuntimeConflictRules(window.GeoRiskConflictRules || {});
    const curation = window.GeoRiskCuration || {};
    curatedConflictDetailOverrides = curation.EXTRA_CONFLICT_DETAIL_OVERRIDES || {};
    curatedTimelineExtras = curation.EXTRA_CURATED_TIMELINE_EXTRAS || {};
    curatedTimelineDetailOverrides = curation.EXTRA_TIMELINE_DETAIL_OVERRIDES || {};
    curatedCountryOverrides = curation.COUNTRY_CURATION_OVERRIDES || {};
    Object.entries(countriesData).forEach(([code, country]) => {
      if (curatedCountryOverrides[code]) {
        mergeCountryCuration(country, curatedCountryOverrides[code]);
        sanitizeCountryData(country);
      }
    });
    mergeImportedConflictDetails(curatedConflictDetailOverrides);
    invalidateCountryDerivedCaches();
    deferredDataStatus.runtimeCuration = true;
    refreshLoadedCountryLayers();
    refreshGlobalStats();
    updateAppStatusPanel();
    rerenderCurrentPanel?.();
    return curation;
  }).catch(error => {
    loadRuntimeCurationPromise = null;
    console.warn("No se pudo cargar la curaduria diferida:", error);
    uiPolish.showToast?.(currentLanguage === "en"
      ? "Additional historical data could not load. Check your connection and reopen this section."
      : "No se pudieron cargar datos historicos adicionales. Revisa tu conexion y vuelve a abrir esta seccion.");
    return {};
  });

  return loadRuntimeCurationPromise;
}

async function hydrateCountriesData(countriesJson, { refresh = false } = {}) {
  countriesData = countriesJson || {};
  invalidateCountryDerivedCaches();
  const countryEntries = Object.entries(countriesData);
  const batchSize = isMobileLayout() ? 6 : 8;
  for (let index = 0; index < countryEntries.length; index += 1) {
    const [code, country] = countryEntries[index];
    country.code = code;
    countryCodeLookup.set(country, code);
    sanitizeCountryData(country);
    if (index > 0 && index % batchSize === 0) {
      // Required startup data must not starve behind rendering and image requests.
      await yieldToMainThread("user-visible");
    }
  }
  worldPopulationTotal = getCountryValues().reduce(
    (sum, country) => sum + (country.general?.population || 0),
    0
  );
  if (refresh) {
    refreshLoadedCountryLayers();
    refreshGlobalStats();
    rerenderCurrentPanel?.();
  }
}

async function fetchCountryDataJson(url, validate, timeoutMs = 20000, ownerSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  let timer;
  try {
    ownerSignal?.throwIfAborted();
    ownerSignal?.addEventListener("abort", abort, { once: true });
    // Race the full body read too: a response can stall after its headers arrive.
    const data = await Promise.race([
      fetch(url, { signal: controller.signal, cache: failedCountryDataRequests.has(url) ? "reload" : "default" })
        .then(response => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          return response.json();
        }),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error("Country data timeout"));
          controller.abort();
        }, timeoutMs);
      })
    ]);
    if (!validate(data)) throw new Error("Invalid country data");
    failedCountryDataRequests.delete(url);
    return data;
  } catch (error) {
    if (!ownerSignal?.aborted) failedCountryDataRequests.add(url);
    throw error;
  } finally {
    clearTimeout(timer);
    ownerSignal?.removeEventListener("abort", abort);
  }
}

async function loadCountryDetail(code) {
  const normalizedCode = String(code || "").trim();
  if (!normalizedCode) {
    return null;
  }
  if (!countriesData[normalizedCode]?.metadata?.isIndex) {
    return countriesData[normalizedCode] || null;
  }
  if (countryDetailPromises.has(normalizedCode)) {
    return countryDetailPromises.get(normalizedCode);
  }

  const url = `./data/countries/${encodeURIComponent(normalizedCode)}.json?v=${APP_VERSION}`;
  const promise = fetchCountryDataJson(url, country =>
    country && typeof country.name === "string" && country.name.trim()
    && country.general && typeof country.general === "object" && !Array.isArray(country.general)
    && country.military && typeof country.military === "object" && !Array.isArray(country.military)
    && !country.metadata?.isIndex && country.metadata?.provenance?.code === normalizedCode)
    .then(country => {
      country.code = normalizedCode;
      country.metadata = {
        ...(country.metadata || {}),
        isIndex: false
      };
      sanitizeCountryData(country);
      countriesData[normalizedCode] = country;
      invalidateCountryDerivedCaches();
      countryCodeLookup.set(country, normalizedCode);
      refreshLoadedCountryLayers();
      return country;
    })
    .catch(error => {
      failedCountryDataRequests.add(url);
      console.warn(`No se pudo cargar detalle de ${normalizedCode}:`, error);
      return countriesData[normalizedCode] || null;
    })
    .finally(() => {
      countryDetailPromises.delete(normalizedCode);
    });

  countryDetailPromises.set(normalizedCode, promise);
  return promise;
}

function getCountryConflictShardPath(country, code) {
  const shardPath = country?.military?.conflictsShard || country?.metadata?.publicProfile?.conflictsShard || "";
  if (shardPath) {
    return shardPath.startsWith("./") ? shardPath : `./${shardPath}`;
  }
  if (country?.military?.conflictsComplete === false && code) {
    return `./data/countries/conflicts/${encodeURIComponent(code)}.json`;
  }
  return "";
}

function hasCompleteCountryConflicts(country) {
  const conflicts = Array.isArray(country?.military?.conflicts) ? country.military.conflicts : [];
  const expectedCount = Number(country?.military?.conflictCount || country?.metadata?.publicProfile?.conflictCount || 0);
  return country?.military?.conflictsComplete !== false || (expectedCount > 0 && conflicts.length >= expectedCount);
}

async function loadCountryConflictDetail(code) {
  const normalizedCode = String(code || "").trim();
  if (!normalizedCode) {
    return null;
  }

  const country = countriesData[normalizedCode]?.metadata?.isIndex
    ? await loadCountryDetail(normalizedCode)
    : countriesData[normalizedCode];
  if (!country || country.metadata?.isIndex || hasCompleteCountryConflicts(country)) {
    return country || null;
  }
  if (countryConflictDetailPromises.has(normalizedCode)) {
    return countryConflictDetailPromises.get(normalizedCode);
  }

  const shardPath = getCountryConflictShardPath(country, normalizedCode);
  if (!shardPath) {
    return country;
  }

  const expectedCount = Number(country.military?.conflictCount || country.metadata?.publicProfile?.conflictCount || 0);
  const url = `${shardPath}${shardPath.includes("?") ? "&" : "?"}v=${APP_VERSION}`;
  const promise = fetchCountryDataJson(url, conflicts => Array.isArray(conflicts)
    && conflicts.length >= expectedCount
    && conflicts.every(conflict => conflict && typeof conflict.name === "string" && conflict.name.trim()))
    .then(conflicts => {
      country.military = {
        ...(country.military || {}),
        conflicts,
        conflictCount: conflicts.length,
        conflictsPreviewCount: conflicts.length,
        conflictsComplete: true
      };
      delete country.military.conflictsShard;
      country.metadata = {
        ...(country.metadata || {}),
        publicProfile: {
          ...(country.metadata?.publicProfile || {}),
          conflictsSharded: false,
          conflictPreviewCount: conflicts.length,
          conflictCount: conflicts.length
        }
      };
      invalidateCountryDerivedCaches();
      return country;
    })
    .catch(error => {
      console.warn(`No se pudo cargar conflictos de ${normalizedCode}:`, error);
      return country;
    })
    .finally(() => {
      countryConflictDetailPromises.delete(normalizedCode);
    });

  countryConflictDetailPromises.set(normalizedCode, promise);
  return promise;
}

function shuffleArray(items) {
  const clone = [...items];
  for (let i = clone.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function generateWorldPopulation() {
  if (!isRankingsPanelOpen()) return;
  const target = document.getElementById("world-population-total");
  const label = formatNumber(worldPopulationTotal);
  if (target && target.textContent !== label) target.textContent = label;
}

function generateTopPopulation() {
  const list = getCountryValues()
    .filter(country => (country.general?.population || 0) > 0)
    .sort((a, b) => (b.general.population || 0) - (a.general.population || 0))
    .slice(0, 10);

  renderInteractiveList("top-population", list.map(country => {
    const share = worldPopulationTotal
      ? (country.general.population / worldPopulationTotal) * 100
      : 0;
    return {
      label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (${formatNumber(country.general.population)} - ${formatPercentage(share)})`,
      country
    };
  }));
}

function generateContinents() {
  const totals = {};

  getCountryValues().forEach(country => {
    const continent = country.continent || "Unknown";
    totals[continent] = (totals[continent] || 0) + (country.general?.population || 0);
  });

  renderInteractiveList("continents", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .map(([continent, total]) => {
      const share = worldPopulationTotal ? (total / worldPopulationTotal) * 100 : 0;
      return {
        label: `${translateContinentName(continent)} (${formatNumber(total)} - ${formatPercentage(share)})`,
        continent
      };
    }), item => {
      selectSearchResult({ label: translateContinentName(item.continent), type: "continent", value: item.continent });
    });
}

function generateReligions() {
  const target = document.getElementById("religions");
  if (!target) {
    return;
  }

  const familyTotals = new Map();

  getCountryValues().forEach(country => {
    const population = country.general?.population || 0;
    const composition = Array.isArray(country.religion?.composition) && country.religion.composition.length
      ? country.religion.composition
      : (country.religion?.summary ? [{ name: country.religion.summary, percentage: 100 }] : []);

    composition.forEach(entry => {
      if (!entry?.name || !entry?.percentage) {
        return;
      }

      const nominal = population * (entry.percentage / 100);
      const family = getReligionKeyAndLabel(entry.name);
      const denominationLabel = formatReligionDenominationLabel(entry.name, family.label);
      const denominationKey = normalizeText(denominationLabel);
      const familyEntry = familyTotals.get(family.key) || {
        key: family.key,
        label: family.label,
        total: 0,
        denominations: new Map()
      };

      familyEntry.total += nominal;
      if (denominationKey && denominationKey !== normalizeText(family.label)) {
        const denominationEntry = familyEntry.denominations.get(denominationKey) || {
          label: denominationLabel,
          total: 0
        };
        denominationEntry.total += nominal;
        familyEntry.denominations.set(denominationKey, denominationEntry);
      }
      familyTotals.set(family.key, familyEntry);
    });
  });

  const families = [...familyTotals.values()].sort((a, b) => b.total - a.total);

  target.innerHTML = families.map(family => {
    const share = worldPopulationTotal ? (family.total / worldPopulationTotal) * 100 : 0;
    const familyRankingKey = `religions:${normalizeText(family.label)}`;
    const denominations = [...family.denominations.values()]
      .sort((a, b) => b.total - a.total)
      .map(({ label, total }) => {
        const branchShare = worldPopulationTotal ? (total / worldPopulationTotal) * 100 : 0;
        const denominationRankingKey = `religion_denomination:${normalizeText(label)}`;
        return `
          <li class="rank-link religion-subrank-item${activeRankingKey === denominationRankingKey ? " is-active" : ""}" aria-pressed="${activeRankingKey === denominationRankingKey ? "true" : "false"}">
            <button type="button" data-religion-denomination="${escapeHtml(label)}" aria-pressed="${activeRankingKey === denominationRankingKey ? "true" : "false"}">
              ${escapeHtml(label)} (${formatNumber(Math.round(total))} - ${formatPercentage(branchShare)})
            </button>
          </li>
        `;
      })
      .join("");

    return `
      <li class="rank-link religion-group${activeRankingKey === familyRankingKey ? " is-active" : ""}" aria-pressed="${activeRankingKey === familyRankingKey ? "true" : "false"}">
        <button type="button" data-religion-family="${escapeHtml(family.label)}" aria-pressed="${activeRankingKey === familyRankingKey ? "true" : "false"}">
          ${escapeHtml(family.label)} (${formatNumber(Math.round(family.total))} - ${formatPercentage(share)})
        </button>
        ${denominations ? `<ul class="religion-subranking">${denominations}</ul>` : ""}
      </li>
    `;
  }).join("");

  target.querySelectorAll("[data-religion-family]").forEach(button => {
    button.addEventListener("click", () => {
      setActiveRankingItem(button.closest(".rank-link"), `religions:${normalizeText(button.dataset.religionFamily)}`);
      selectSearchResult({
        label: button.dataset.religionFamily,
        type: "religion",
        value: button.dataset.religionFamily
      });
    });
  });

  target.querySelectorAll("[data-religion-denomination]").forEach(button => {
    button.addEventListener("click", () => {
      setActiveRankingItem(button.closest(".rank-link"), `religion_denomination:${normalizeText(button.dataset.religionDenomination)}`);
      selectSearchResult({
        label: button.dataset.religionDenomination,
        type: "religion_denomination",
        value: button.dataset.religionDenomination
      });
    });
  });
}

function generateGdpRanking() {
  const list = getCountryValues()
    .filter(country => (country.economy?.gdp || 0) > 0)
    .sort((a, b) => (b.economy?.gdp || 0) - (a.economy?.gdp || 0))
    .slice(0, 10);

  renderInteractiveList("top-gdp", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (US$ ${compactNumber(country.economy.gdp)})`,
    country
  })));
}

function generateInflationRanking() {
  const list = getCountryValues()
    .filter(country => country.economy?.inflation || country.economy?.inflation === 0)
    .sort((a, b) => (b.economy?.inflation || 0) - (a.economy?.inflation || 0))
    .slice(0, 10);

  renderInteractiveList("top-inflation", list.map(country => ({
    label: `${getFlagEmoji(getCountryCodeByObject(country))} ${country.name} (${formatInflation(country.economy.inflation)})`,
    country
  })));
}

function generateSystemRanking() {
  const totals = {};
  getCountryValues().forEach(country => {
    const key = normalizePoliticalSystemCategory(country.politics?.system);
    if (!key || key === "Sin datos") {
      return;
    }
    totals[key] = (totals[key] || 0) + 1;
  });

  renderInteractiveList("top-systems", Object.entries(totals)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([system, count]) => ({
      label: `${system} (${count})`,
      system
    })), item => {
      selectSearchResult({ label: item.system, type: "system", value: item.system });
    });
}

function getPickedCountryEntity(picked) {
  if (!picked) {
    return null;
  }

  const candidates = [
    picked.id,
    picked.primitive?.id,
    picked.collection?.owner,
    picked.primitive?._owner
  ];

  return candidates.find(candidate => candidate?.countryCode || candidate?.countryName) || null;
}

function getPickedCountryEntityAt(position) {
  if (!viewer?.scene || !position) {
    return null;
  }

  const direct = getPickedCountryEntity(viewer.scene.pick(position));
  if (direct) {
    return direct;
  }

  const stacked = viewer.scene.drillPick?.(position, 8) || [];
  return stacked.map(getPickedCountryEntity).find(Boolean) || null;
}

async function loadMap(bootPhase = false, { preserveView = false, resetView = !preserveView } = {}) {
  const requestedMode = currentMapMode;
  const geoJsonPath = getGeoJsonPathForCurrentMode(bootPhase);
  if (loadMapPromise && loadMapMode === requestedMode && loadMapPath === geoJsonPath) {
    return loadMapPromise;
  }

  const loadToken = ++mapOverlayLoadToken;
  loadMapMode = requestedMode;
  loadMapPath = geoJsonPath;
  if (activeGeoJsonDataSource && activeGeoJsonMode === requestedMode && activeGeoJsonPath === geoJsonPath) {
    loadMapPromise = null;
    return activeGeoJsonDataSource;
  }
  initializeViewer();
  trimDataCaches();
  const isObsolete = () => loadToken !== mapOverlayLoadToken || requestedMode !== currentMapMode ||
    (preserveView && (isCameraNavigating || geoJsonPath !== getGeoJsonPathForCurrentMode()));

  loadMapPromise = measureBootStep("loadMapOverlay", async () => {
    markBootStepStart("geoJsonPrepare");
    const geojson = await getPreparedGeoJson(geoJsonPath, requestedMode);
    markBootStepEnd("geoJsonPrepare", { mode: requestedMode });
    if (isObsolete()) {
      return;
    }
    const featureNameByCode = {};
    const nextCountryLayers = new Map();
    let dataSource = null;

    try {
      markBootStepStart("geoJsonCesiumLoad");
      dataSource = await Cesium.GeoJsonDataSource.load(geojson, {
        clampToGround: false
      });
      markBootStepEnd("geoJsonCesiumLoad", { mode: requestedMode });
      if (isObsolete()) {
        return;
      }

      markBootStepStart("geoJsonEntityIndex");
      const entitiesByCode = new Map();
      const batchOptions = {
        isCurrent: () => !isObsolete(),
        yieldTask: () => yieldToMainThread("user-visible"),
        budgetMs: isMobileLayout() ? 8 : 12
      };
      const indexed = await mapCore.visitMapEntries({
        ...batchOptions, items: dataSource.entities.values, visit: entity => {
        const properties = entity.properties;
        const rawCode =
          properties?.ISO_A3?.getValue?.() ||
          properties?.iso_a3?.getValue?.() ||
          properties?.ADM0_A3?.getValue?.() ||
          properties?.ADM0_A3_US?.getValue?.() ||
          properties?.WB_A3?.getValue?.() ||
          properties?.BRK_A3?.getValue?.() ||
          properties?.SOV_A3?.getValue?.() ||
          properties?.GU_A3?.getValue?.() ||
          entity.id;
        const featureName =
          properties?.name?.getValue?.() ||
          properties?.ADMIN?.getValue?.() ||
          properties?.NAME?.getValue?.() ||
          properties?.formal_en?.getValue?.() ||
          properties?.NAME_EN?.getValue?.() ||
          rawCode;
        const code = resolveCountryCode(rawCode, featureName) || rawCode;

        if (!code) {
          return;
        }

        registerCountryAlias(featureName, code, true);
        featureNameByCode[code] = countriesData[code]?.name || featureName;
        entity.countryCode = code;
        entity.countryName = countriesData[code]?.name || featureName;
        if (entity.polygon) {
          entity.polygon.height = 0;
          entity.polygon.perPositionHeight = false;
          entity.polygon.outline = false;
          entity.polygon.arcType = Cesium.ArcType.GEODESIC;
          if (requestedMode === "2d") {
            entity.polygon.granularity = Cesium.Math.RADIANS_PER_DEGREE * 1.2;
          }
        }
        const list = entitiesByCode.get(code) || [];
        list.push(entity);
        entitiesByCode.set(code, list);
      } });
      if (!indexed) return;

      const styled = await mapCore.visitMapEntries({
        ...batchOptions, items: entitiesByCode, visit: ([code, entities]) => {
        const layer = new CesiumCountryLayer(code, entities, featureNameByCode[code] || code);
        layer.setStyle(getCountryThemeStyle(code));
        nextCountryLayers.set(code, layer);
      } });
      if (!styled) return;
      if (!nextCountryLayers.size || !dataSource.entities.values.some(entity => entity.polygon)) {
        throw new Error(currentLanguage === "en" ? "The country boundaries are empty or invalid." : "Los limites de paises estan vacios o son invalidos.");
      }
      markBootStepEnd("geoJsonEntityIndex", { entities: dataSource.entities.values.length, countries: entitiesByCode.size });
      dataSource.show = false;
      await viewer.dataSources.add(dataSource);
      if (isObsolete()) {
        viewer.dataSources.remove(dataSource, true);
        return;
      }
    } catch (error) {
      if (dataSource) viewer.dataSources.remove(dataSource, true);
      throw error;
    }

    // Keep the previous map interactive until its replacement is indexed and attached.
    const previousSource = activeGeoJsonDataSource;
    const selectionCodes = selectedLayers.map(layer => layer.code);
    activeClickHandler?.destroy();
    const clickHandler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    activeClickHandler = clickHandler;
    activeGeoJsonDataSource = dataSource;
    activeGeoJsonMode = requestedMode;
    activeGeoJsonPath = geoJsonPath;
    countryAreaCache = {};
    countryLayers.clear();
    nextCountryLayers.forEach((layer, code) => countryLayers.set(code, layer));
    countryClickTargets.clear();
    selectedLayers = selectionCodes.map(code => countryLayers.get(code)).filter(Boolean);
    selectedLayer = selectionMode === "country" ? (selectedLayers[0] || null) : null;
    if (continentBoundsLayer) continentBoundsLayer = createLayerGroup(selectedLayers);
    lastStyleRefreshSignature = "";
    refreshCountryStyles();
    dataSource.show = !historicalMap;
    if (previousSource) viewer.dataSources.remove(previousSource, true);
    let hoveredLayer = null;
    let hoverFramePending = false;
    let pendingHoverLayer = null;
    let lastHoverCode = "";

    function restoreHover() {
      const changed = Boolean(hoveredLayer && !selectedLayers.includes(hoveredLayer));
      if (changed) {
        hoveredLayer.setStyle(getCountryThemeStyle(hoveredLayer.code));
      }
      hoveredLayer = null;
      pendingHoverLayer = null;
      lastHoverCode = "";
      return changed;
    }

    clickHandler.setInputAction(async movement => {
    if(historicalMap)return historicalMap.pick(movement.position);
    if (document.body.classList.contains("globe-loading")) return;
    emitMapEvent("click");
    const pickedEntity = getPickedCountryEntityAt(movement.position);
    const rawCode = pickedEntity?.countryCode;
    const featureName = pickedEntity?.countryName;
    const code = resolveCountryCode(rawCode, featureName) || rawCode;
    if (learningPick && countriesData[code]) return openLearning(code);

    if (!code) {
      clearSelection();
      if (featureName) {
        const aliasCode = resolveCountryCode("", featureName);
        if (aliasCode && await openCountryByCode(aliasCode, featureName, { focusMap: false })) {
          return;
        }
        renderEmpty(featureName);
      }
      return;
    }

    const country = countriesData[code] || await loadCountryDetail(code);
    if (!country) {
      clearSelection();
      const aliasCode = resolveCountryCode("", featureName || code);
      if (aliasCode && await openCountryByCode(aliasCode, featureName || code, { focusMap: false })) {
        return;
      }
      renderEmpty(featureName || code);
      return;
    }

    const linkedLayers = getCountrySelectionLayers(code, featureName || country.name);
    if (
      selectionMode === "country" &&
      selectedLayers.length === linkedLayers.length &&
      linkedLayers.length &&
      linkedLayers.every((layer, index) => selectedLayers[index] === layer)
    ) {
      await renderCountry(country, featureName || country.name);
      requestMapRenderSafe("country-click-repeat");
      return;
    }
    await openCountryByCode(code, featureName || country.name);
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    clickHandler.setInputAction(movement => {
    if(historicalMap)return;
    if (!shouldUseHoverHighlights()) {
      if (restoreHover()) requestSceneRender();
      return;
    }

    const now = Date.now();
    const hoverSampleWindow = typeof mapInteractionCore.getHoverSampleWindow === "function"
      ? mapInteractionCore.getHoverSampleWindow({
          isMobile: isMobileLayout(),
          mode: currentMapMode,
          reducedMotion: reducedPerformanceMode
        })
      : (isMobileLayout() ? 56 : currentMapMode === "2d" ? 42 : 28);
    if (now - lastHoverSampleAt < hoverSampleWindow) {
      return;
    }
    lastHoverSampleAt = now;

    const picked = viewer.scene.pick(movement.endPosition);
    const pickedEntity = getPickedCountryEntity(picked);
    const code = resolveCountryCode(pickedEntity?.countryCode, pickedEntity?.countryName) || pickedEntity?.countryCode;
    const layer = code ? getCountryLayerByCodeOrName(code, pickedEntity?.countryName || "") : null;
    const hoverCode = layer?.code || "";

    if (hoverCode === lastHoverCode) {
      return;
    }

    pendingHoverLayer = layer || null;
    lastHoverCode = hoverCode;

    if (hoverFramePending) {
      return;
    }

    hoverFramePending = true;
    requestAnimationFrame(() => {
      hoverFramePending = false;
      if (activeClickHandler !== clickHandler) return;
      if (!shouldUseHoverHighlights()) {
        if (restoreHover()) requestSceneRender();
        return;
      }
      const nextLayer = pendingHoverLayer;

      if (!nextLayer) {
        if (restoreHover()) requestSceneRender();
        return;
      }

      if (hoveredLayer === nextLayer) {
        return;
      }

      if (hoveredLayer && hoveredLayer !== nextLayer && !selectedLayers.includes(hoveredLayer)) {
        hoveredLayer.setStyle(getCountryThemeStyle(hoveredLayer.code));
      }

        hoveredLayer = nextLayer;
        if (!selectedLayers.includes(nextLayer)) {
          const baseStyle = getCountryThemeStyle(nextLayer.code);
          nextLayer.setStyle({
            ...baseStyle,
            color: currentTheme === "default" ? "#c7efff" : "#f4fbff",
            weight: Math.max((baseStyle.weight || 1.4) + 1.15, 2.8),
            fillOpacity: Math.min(
              (baseStyle.fillOpacity || 0.12) + (currentTheme === "default" ? 0.02 : 0.04),
              currentTheme === "default" ? 0.15 : 0.22
            )
          });
        }
        requestSceneRender();
      });
    }, Cesium.ScreenSpaceEventType.MOUSE_MOVE);

    registerFeatureNameAliases(featureNameByCode);
    if (!bootPhase) {
      applyImageryForMode(false);
    }
    if (resetView) fitWorldView();
    renderMapLabels();
  }).finally(() => {
    if (loadToken === mapOverlayLoadToken) {
      loadMapPromise = null;
    }
  });

  return loadMapPromise;
}

async function waitForMapBootReady(timeoutMs = 2600) {
  const initialViewer = viewer;
  const scene = initialViewer?.scene;
  const failure = () => new Error(currentLanguage === "en"
    ? "The map could not be displayed. Reload to try again."
    : "El mapa no pudo mostrarse. Recarga para reintentar.");
  if (!scene) throw failure();

  await new Promise((resolve, reject) => {
    let settled = false;
    let renderedOnce = false;
    let tilesReady = Boolean(scene.globe?.tilesLoaded);
    let timeoutId = null;
    let quickReadyId = null;

    const canRender = () => !initialViewer.isDestroyed?.() && initialViewer.useDefaultRenderLoop !== false &&
      !["waiting", "retrying", "failed"].includes(initialViewer.__geoRiskRenderRecovery?.getState().phase);
    const finish = () => {
      if (settled) {
        return;
      }
      settled = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      if (quickReadyId) {
        clearTimeout(quickReadyId);
      }
      scene.postRender.removeEventListener(onPostRender);
      scene.globe?.tileLoadProgressEvent?.removeEventListener(onTileProgress);
      if (renderedOnce && canRender()) resolve();
      else reject(failure());
    };

    const maybeFinish = () => {
      if (renderedOnce && tilesReady) {
        finish();
      }
    };

    const onPostRender = () => {
      if (!canRender()) return;
      renderedOnce = true;
      maybeFinish();
    };

    const onTileProgress = remainingTiles => {
      tilesReady = remainingTiles === 0;
      maybeFinish();
    };

    scene.postRender.addEventListener(onPostRender);
    scene.globe?.tileLoadProgressEvent?.addEventListener(onTileProgress);
    quickReadyId = setTimeout(() => {
      if (renderedOnce) {
        finish();
      }
    }, Math.min(timeoutMs, isMobileLayout() ? 900 : 650));
    timeoutId = setTimeout(finish, timeoutMs);
    try { requestSceneRender(); } catch { finish(); }
  });
}

function scheduleDetailedOverlayUpgrade() {
  if (detailedOverlayUpgradeTimer) {
    clearTimeout(detailedOverlayUpgradeTimer);
    detailedOverlayUpgradeTimer = null;
  }

  if (currentMapMode !== "3d" || isMobileLayout() || globalThis.navigator?.connection?.saveData === true) {
    return;
  }

  const detailedPath = "./data/world_countries.geo.json";
  if (activeGeoJsonPath === detailedPath || (loadMapPromise && loadMapPath === detailedPath)) {
    return;
  }
  if (
    typeof mapCore.shouldDeferDetailedGeometry === "function" &&
    mapCore.shouldDeferDetailedGeometry({
      mode: currentMapMode,
      isMobile: isMobileLayout(),
      zoomBucket: get3DZoomBucket(),
      bootPhase: false
    })
  ) {
    return;
  }

  const scheduleUpgrade = () => {
    detailedOverlayUpgradeTimer = null;
    if (currentMapMode !== "3d" || isMobileLayout() || globalThis.navigator?.connection?.saveData === true || get3DZoomBucket() !== "near" ||
        activeGeoJsonPath === detailedPath || (loadMapPromise && loadMapPath === detailedPath)) {
      return;
    }
    if (isCameraNavigating || Date.now() - lastInteractionAt < 3000) {
      detailedOverlayUpgradeTimer = setTimeout(scheduleUpgrade, 3000);
      return;
    }
    loadMap(false, { preserveView: true })
      .then(() => {
        lastOverlayBucket = getCurrentOverlayBucket();
        renderMapLabels();
        viewer?.scene?.requestRender?.();
      })
      .catch(error => {
        console.warn("No se pudo aplicar la capa detallada del globo tras el arranque:", error);
      });
  };

  detailedOverlayUpgradeTimer = setTimeout(scheduleUpgrade, isMobileLayout() ? 7000 : 5200);
}

async function handleCountryPanelInteraction(event) {
  await ensureDeferredUiModule("countryPanel");
  if (typeof countryPanelUi.handleInteraction !== "function") {
    return false;
  }

  return countryPanelUi.handleInteraction(event, {
    document,
    storage: { getItem: readLocalPreference, setItem: (key, value) => writeLocalPreference(key, value, false) },
    getState: () => currentPanelState,
    getCountriesData: () => countriesData,
    getCompareSelection: () => compareSelection,
    getLanguage: () => currentLanguage,
    getNoDataLabel: () => t("noData"),
    openCountryByCode,
    activateCountrySection,
    rerenderCurrentPanel,
    addCountryToCompare,
    openCompareModal,
    renderComparePanel,
    showToast: message => uiPolish.showToast?.(message),
    openTimelineModal,
    openConflictModal,
    isMobileLayout,
    exportNodeAsPdf,
    exportNodeAsImage,
    shareText,
    formatNumber,
    searchByQuery
  });
}

function setupSearchEvents() {
  const input = document.getElementById("map-search-input");
  const button = document.getElementById("map-search-button");
  const saveButton = document.getElementById("save-search-button");
  const suggestionBox = document.getElementById("search-suggestions");
  const searchMemory = document.getElementById("search-memory");
  const countryPanel = document.getElementById("country-panel");
  const countryModal = document.getElementById("country-modal");
  const countryModalClose = document.getElementById("country-modal-close");
  const leftPanel = document.getElementById("left-panel");
  const newsHubPanel = document.getElementById("news-hub-panel");
  const compareModal = document.getElementById("compare-modal");
  const conflictModal = document.getElementById("conflict-modal");
  const timelineModal = document.getElementById("timeline-modal");
  const conflictCloseButton = document.getElementById("conflict-modal-close");
  const timelineCloseButton = document.getElementById("timeline-modal-close");
  let activeIndex = -1;
  let currentSuggestions = [];

  if (searchMemory) {
    searchMemory.hidden = true;
  }

  button.addEventListener("click", () => {
    hideSuggestions();
    activeIndex = -1;
    currentSuggestions = [];
    searchMap();
  });
  saveButton?.addEventListener("click", () => {
    saveCurrentSearch(input.value);
  });

  input.addEventListener("input", () => {
    activeIndex = -1;
    currentSuggestions = renderSuggestions(input.value, activeIndex);
  });

  input.addEventListener("focus", () => {
    activeIndex = -1;
    currentSuggestions = renderSuggestions(input.value, activeIndex);
    if (!input.value.trim()) {
      renderSearchMemory();
    }
  });

  input.addEventListener("keydown", async event => {
    if (event.key === "ArrowDown" && currentSuggestions.length) {
      event.preventDefault();
      activeIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % currentSuggestions.length;
      renderSuggestions(input.value, activeIndex);
      return;
    }

    if (event.key === "ArrowUp" && currentSuggestions.length) {
      event.preventDefault();
      activeIndex = activeIndex < 0
        ? currentSuggestions.length - 1
        : (activeIndex - 1 + currentSuggestions.length) % currentSuggestions.length;
      renderSuggestions(input.value, activeIndex);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && currentSuggestions[activeIndex]) {
        await selectSearchResult(currentSuggestions[activeIndex]);
        activeIndex = -1;
        currentSuggestions = [];
        return;
      }

      hideSuggestions();
      activeIndex = -1;
      currentSuggestions = [];
      await searchMap();
      return;
    }

    if (event.key === "Escape") {
      hideSuggestions();
      activeIndex = -1;
      currentSuggestions = [];
    }
  });

  suggestionBox.addEventListener("mousedown", event => {
    const buttonElement = event.target.closest(".search-suggestion");
    if (!buttonElement) {
      return;
    }

    event.preventDefault();
  });

  suggestionBox.addEventListener("click", async event => {
    const buttonElement = event.target.closest(".search-suggestion");
    if (!buttonElement) {
      return;
    }

    await selectSearchResult({
      label: buttonElement.dataset.label,
      type: buttonElement.dataset.type,
      value: buttonElement.dataset.value
    });
    activeIndex = -1;
    currentSuggestions = [];
  });

  document.addEventListener("click", event => {
    if (!event.target.closest("#search-bar")) {
      hideSuggestions();
      activeIndex = -1;
      currentSuggestions = [];
    }
  });

  searchMemory?.addEventListener("click", async event => {
    const chip = event.target.closest("[data-search-memory]");
    if (!chip) {
      return;
    }

    input.value = chip.dataset.searchMemory;
    await searchMap();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      closeCountryModal();
      closeCompareModal();
      closeConflictModal();
      closeTimelineModal();
    }
  });

  countryModal?.addEventListener("click", event => {
    if (event.target.closest("[data-close-country-modal='true']")) {
      closeCountryModal();
    }
  });

  countryModalClose?.addEventListener("click", () => closeCountryModal());

  conflictModal?.addEventListener("click", event => {
    if (event.target.closest("[data-close-conflict-modal='true']")) {
      closeConflictModal();
    }
  });

  timelineModal?.addEventListener("click", event => {
    if (event.target.closest("[data-close-timeline-modal='true']")) {
      closeTimelineModal();
    }
  });

  conflictCloseButton?.addEventListener("click", () => closeConflictModal());
  timelineCloseButton?.addEventListener("click", () => closeTimelineModal());

  newsHubPanel?.addEventListener("click", async event => {
    const newsButton = event.target.closest("[data-news-country]");
    if (!newsButton) {
      return;
    }

    await showNewsArticle(newsButton.dataset.newsCountry);
  });

  leftPanel?.addEventListener("click", async event => {
    const exportTrigger = event.target.closest("[data-export-target]");
    if (exportTrigger) {
      const target = document.getElementById(exportTrigger.dataset.exportTarget);
      if (exportTrigger.dataset.exportFormat === "pdf") {
        await exportNodeAsPdf(target, `${exportTrigger.dataset.exportTarget}.pdf`);
      } else {
        await exportNodeAsImage(target, `${exportTrigger.dataset.exportTarget}.png`);
      }
      return;
    }

    const shareTrigger = event.target.closest("[data-share-target]");
    if (shareTrigger) {
      const target = document.getElementById(shareTrigger.dataset.shareTarget);
      if (target) {
        await shareText(
          currentLanguage === "en" ? "GeoRisk rankings" : "Rankings GeoRisk",
          target.innerText.trim()
        );
      }
      }
    });

  compareModal?.addEventListener("click", async event => {
    const exportTrigger = event.target.closest("[data-export-target]");
    if (exportTrigger) {
      const target = document.getElementById(exportTrigger.dataset.exportTarget);
      if (target) {
        if (exportTrigger.dataset.exportFormat === "csv") {
          const language = currentLanguage;
          const csv = compareUi.buildComparisonCsv(compareSelection, countriesData, getComparisonBenchmark, language);
          if (await ensureDeferredUiModule("exportShare") && exportTrigger.isConnected && !compareModal.hidden) {
            exportShareUi.exportCsv(csv, "georisk-comparacion", { language });
          }
        } else if (exportTrigger.dataset.exportFormat === "pdf") {
          await exportNodeAsPdf(target, `${exportTrigger.dataset.exportTarget}.pdf`);
        } else {
          await exportNodeAsImage(target, `${exportTrigger.dataset.exportTarget}.png`);
        }
      }
      return;
    }

    const shareTrigger = event.target.closest("[data-share-target]");
    if (shareTrigger) {
      const target = document.getElementById(shareTrigger.dataset.shareTarget);
      if (target) {
        await shareText(
          currentLanguage === "en" ? "GeoRisk comparison" : "Comparacion GeoRisk",
          target.innerText.trim()
        );
      }
    }
  });

  countryPanel?.addEventListener("click", event => {
    handleCountryPanelInteraction(event).catch(error => {
      console.warn("No se pudo procesar la interaccion de la ficha pais:", error);
    });
  });
}

function setupThemeControls() {
  const toolbar = document.getElementById("map-toolbar");
  const themeSelect = document.getElementById("theme-select");
  const themeFilterInput = document.getElementById("theme-filter-input");
  const themeQuickGrid = document.getElementById("theme-quick-grid");
  const languageSelect = document.getElementById("language-select");
  const qualityPresetSelect = document.getElementById("quality-preset-select");
  const labelModeSelect = document.getElementById("label-mode-select");
  const worldViewButton = document.getElementById("world-view-button");
  const autoRotateButton = document.getElementById("auto-rotate-button");
  const resetButton = document.getElementById("reset-view-button");
  const applyFiltersButton = document.getElementById("apply-filters-button");
  const saveFiltersButton = document.getElementById("save-filters-button");
  const savedFiltersSelect = document.getElementById("saved-filters-select");
  const presentationButton = document.getElementById("presentation-mode-button");
  const religionFilter = document.getElementById("filter-religion-select");
  const systemFilter = document.getElementById("filter-system-select");
  const organizationFilter = document.getElementById("filter-organization-select");
  const historyTypeFilter = document.getElementById("filter-history-type-select");
  const originFilter = document.getElementById("filter-origin-select");
  const rivalFilter = document.getElementById("filter-rival-select");

  themeSelect.value = currentTheme;
  languageSelect.value = currentLanguage;
  if (qualityPresetSelect) {
    qualityPresetSelect.value = qualityPreset;
  }
  if (labelModeSelect) {
    labelModeSelect.value = labelMode;
  }
  renderThemeLegend();
  renderThemeSummary();
  renderThemePicker();
  syncLayersPanelState();
  updateStaticText();
  setAutoRotateState(autoRotateEnabled, false);

  const religionOptions = getUniqueDisplayLabels(RELIGION_FAMILY_RULES.map(rule => rule.label));
  religionFilter.innerHTML += religionOptions.map(label => `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`).join("");

  const systemOptions = getUniqueDisplayLabels(
    getCountryValues()
      .map(country => normalizePoliticalSystemCategory(country.politics?.system))
      .filter(label => label && label !== "Sin datos")
  );
  systemFilter.innerHTML += systemOptions.map(label => `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`).join("");

  const organizationOptions = getUniqueDisplayLabels(
    getCountryValues()
      .flatMap(country => (country.politics?.organizations || []).map(organization => normalizeCategoryLabel(getOrganizationDisplayName(organization))))
      .filter(Boolean)
  );
  organizationFilter.innerHTML += organizationOptions.map(label => `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`).join("");

  const historyTypeOptions = getUniqueDisplayLabels(
    getCountryValues()
      .map(country => getHistoryTypeLabel(country))
      .filter(label => label && label !== "Sin datos")
  );
  historyTypeFilter.innerHTML += historyTypeOptions.map(label => `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`).join("");

  const originOptions = getUniqueDisplayLabels(
    getCountryValues()
      .map(country => getOriginLabel(country))
      .filter(label => label && label !== "Sin datos")
  );
  originFilter.innerHTML += originOptions.map(label => `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`).join("");

  const rivalOptions = getUniqueDisplayLabels(
    getCountryValues()
      .flatMap(country => (country.politics?.rivals || []).map(rival => normalizeCategoryLabel(rival?.name || rival)))
      .filter(label => label && label !== "Sin datos")
  );
  rivalFilter.innerHTML += rivalOptions.map(label => `<option value="${escapeHtml(label)}">${escapeHtml(label)}</option>`).join("");

  themeSelect.addEventListener("change", event => {
    setTheme(event.target.value);
  });

  themeFilterInput?.addEventListener("input", renderThemePicker);

  themeQuickGrid?.addEventListener("click", event => {
    const button = event.target.closest("[data-theme-picker]");
    if (!button) {
      return;
    }
    setTheme(button.dataset.themePicker || "default");
    uiPolish.showToast?.(`${currentLanguage === "en" ? "Layer applied" : "Capa aplicada"}: ${getThemeOptionLabel(currentTheme)}`);
  });

  toolbar?.addEventListener("toggle", syncLayersPanelState);

  languageSelect.addEventListener("change", event => {
    currentLanguage = event.target.value;
    appStore?.setState({ language: currentLanguage }, "language");
    writeLocalPreference(STORAGE_KEYS.language, currentLanguage);
    updateStaticText();
    updateExtendedStaticText();
    renderSavedViews();
    renderFavoriteViews();
    refreshGlobalStats();
    renderThemeLegend();
    renderThemeSummary();
    renderThemePicker();
    renderComparePanel();
    renderMapLabels();
    uiPolish.enhanceTooltips?.();
    rerenderCurrentPanel();
  });

  qualityPresetSelect?.addEventListener("change", event => {
    qualityPreset = event.target.value || "auto";
    reducedPerformanceMode = false;
    reducedPerformanceReason = "";
    writeLocalPreference(STORAGE_KEYS.qualityPreset, qualityPreset);
    updateMapInteractionTuning();
    updateAppStatusPanel();
  });

  labelModeSelect?.addEventListener("change", event => {
    labelMode = event.target.value || "none";
    writeLocalPreference(STORAGE_KEYS.labelMode, labelMode);
    renderMapLabels();
    updateAppStatusPanel();
  });

  worldViewButton?.addEventListener("click", () => {
    lastInteractionAt = Date.now();
    clearSelection();
    fitWorldView();
    closeCountryModal();
  });

  autoRotateButton?.addEventListener("click", () => {
    setAutoRotateState(!autoRotateEnabled);
    if (autoRotateEnabled && currentMapMode === "2d") applyMapMode("3d");
    lastInteractionAt = 0;
  });

  applyFiltersButton.addEventListener("click", applyFilters);

  saveFiltersButton.addEventListener("click", () => {
    const filters = getFilterState();
    const labelParts = [
      filters.continent && translateContinentName(filters.continent),
      filters.religion,
      filters.system,
      filters.organization,
      filters.historyType,
      filters.origin,
      filters.rival,
      filters.minPopulation ? `${currentLanguage === "en" ? "Min pop" : "Pob min"} ${compactNumber(filters.minPopulation)}` : ""
    ].filter(Boolean);

    if (!labelParts.length) {
      return;
    }

    savedFilters.unshift({
      name: labelParts.join(" / "),
      filters
    });
    savedFilters = savedFilters.slice(0, 8);
    persistSavedFilters();
    renderSavedFilters();
  });

  savedFiltersSelect.addEventListener("change", event => {
    const selected = window.GeoRiskStore.getSavedEntry(savedFilters, event.target.value);
    if (!selected) {
      return;
    }

    document.getElementById("filter-continent-select").value = selected.filters.continent;
    document.getElementById("filter-religion-select").value = selected.filters.religion;
    document.getElementById("filter-system-select").value = selected.filters.system;
    document.getElementById("filter-organization-select").value = selected.filters.organization || "";
    document.getElementById("filter-history-type-select").value = selected.filters.historyType || "";
    document.getElementById("filter-origin-select").value = selected.filters.origin || "";
    document.getElementById("filter-rival-select").value = selected.filters.rival || "";
    document.getElementById("filter-population-select").value = selected.filters.minPopulation ? String(selected.filters.minPopulation) : "";
    applyFilters();
  });

  resetButton.addEventListener("click", () => {
    clearSelection();
    fitWorldView();
    dismissSearchInput();
  });

  presentationButton.addEventListener("click", () => {
    const enabled = appMode !== "presentation";
    applyAppMode(enabled ? "presentation" : "default");
    updateStaticText();
    closeMobilePanels();
  });
};

function clearQuizTimer() {
  if (quizState.timerId) {
    clearInterval(quizState.timerId);
    quizState.timerId = null;
  }
}

function isQuizActive() {
  return Boolean(document.getElementById("quiz-hub-panel")?.open) && document.visibilityState !== "hidden";
}

function getQuizBestStreak() {
  const saved = Number(readLocalPreference("geo-risk-quiz-best-streak"));
  return Math.max(Number.isFinite(saved) ? Math.max(0, Math.floor(saved)) : 0, quizState.bestStreak || 0);
}

function updateQuizMeta() {
  const best = getQuizBestStreak();
  if (typeof quizUi.renderMeta === "function" && quizUi.renderMeta({
    document,
    quizState,
    currentLanguage,
    best
  })) {
    return;
  }

  const meta = document.getElementById("quiz-meta");
  if (meta) {
    meta.textContent = `${currentLanguage === "en" ? "Streak" : "Racha"}: ${quizState.streak || 0} · ${currentLanguage === "en" ? "Best" : "Mejor"}: ${best}`;
  }
}

function buildQuizQuestion(category) {
  if (typeof quizUi.buildQuestionBank === "function" && typeof quizUi.buildQuestionFromBank === "function") {
    if (!quizQuestionBank.length) {
      quizQuestionBank = quizUi.buildQuestionBank(countriesData, {
        translateContinentName,
        getReligionSummaryLabel,
        normalizePoliticalSystemCategory,
        getFlagEmoji
      });
    }
    const generatedQuestion = quizUi.buildQuestionFromBank(quizQuestionBank, countriesData, { ...quizState, category }, {
      translateContinentName,
      getReligionSummaryLabel,
      normalizePoliticalSystemCategory
    });
    if (generatedQuestion) {
      return generatedQuestion;
    }
  }

  const pool = getCountryEntries()
    .filter(([code, country]) => !quizState.asked.includes(code) && country.general?.capital?.name);
  if (!pool.length) {
    return null;
  }
  const [code, country] = shuffleArray(pool)[0];
  const correct = country.general.capital.name;
  const distractors = shuffleArray(getCountryValues()
    .map(item => item.general?.capital?.name)
    .filter(Boolean)
    .filter(name => normalizeText(name) !== normalizeText(correct))).slice(0, 3);
  if (distractors.length < 3) {
    return null;
  }
  return {
    code,
    prompt: `Cual es la capital de ${country.name}?`,
    correct,
    options: shuffleArray([correct, ...distractors]),
    answered: false,
    explanation: `${currentLanguage === "en" ? "Source" : "Fuente"}: dataset GeoRisk.`
  };
}
function renderQuizPanel() {
  if (!isQuizActive()) return;
  if (typeof quizUi.renderPanel === "function" && quizUi.renderPanel({
    document,
    quizState,
    currentLanguage,
    best: getQuizBestStreak(),
    escapeHtml
  })) {
    return;
  }

  const status = document.getElementById("quiz-status");
  const question = document.getElementById("quiz-question");
  const options = document.getElementById("quiz-options");
  const nextButton = document.getElementById("quiz-next-button");
  const resetButton = document.getElementById("quiz-reset-button");
  if (!status || !question || !options || !nextButton || !resetButton) return;
  status.textContent = quizState.total ? `${quizState.score}/${quizState.total}` : (currentLanguage === "en" ? "Loading quiz..." : "Cargando quiz...");
  question.textContent = quizState.current?.prompt || "";
  options.innerHTML = "";
  nextButton.hidden = true;
  resetButton.hidden = !quizState.total;
}

function startQuizTimer() {
  clearQuizTimer();
  if (quizState.mode !== "timed" || !quizState.current || quizState.current.answered) {
    quizState.timeLeft = 0;
    updateQuizMeta();
    return;
  }
  quizState.timeLeft = quizState.difficulty === "hard" ? 12 : quizState.difficulty === "medium" ? 18 : 25;
  updateQuizMeta();
  syncQuizTimer();
}

function syncQuizTimer() {
  clearQuizTimer();
  const state = quizState;
  if (!isQuizActive() || state.mode !== "timed" || !state.current || state.current.answered || state.timeLeft <= 0) return;
  const timer = setInterval(function onQuizTick() {
    if (quizState !== state || state.timerId !== timer) return;
    if (!isQuizActive()) { clearQuizTimer(); return; }
    state.timeLeft -= 1;
    updateQuizMeta();
    if (state.timeLeft <= 0) {
      clearQuizTimer();
      answerQuiz("__timeout__");
    }
  }, 1000);
  state.timerId = timer;
}

async function startQuiz() {
  if (!isQuizActive()) return false;
  const categorySelect = document.getElementById("quiz-category");
  const difficultySelect = document.getElementById("quiz-difficulty");
  const modeSelect = document.getElementById("quiz-mode");
  const token = ++quizStartToken;
  const settings = {
    category: categorySelect?.value || "capital",
    difficulty: difficultySelect?.value || "easy",
    mode: modeSelect?.value || "classic"
  };
  if (!await ensureDeferredUiModule("quiz") || token !== quizStartToken || !isQuizActive()) return false;
  clearQuizTimer();
  quizState = {
    ...settings,
    asked: [],
    score: 0,
    total: 0,
    current: null,
    feedback: null,
    streak: 0,
    bestStreak: getQuizBestStreak(),
    mistakes: [],
    achievements: [],
    timeLeft: 0,
    timerId: null
  };
  nextQuizQuestion();
  return true;
}

function nextQuizQuestion() {
  if (!isQuizActive()) return;
  clearQuizTimer();
  const question = buildQuizQuestion(quizState.category);
  quizState.current = question;
  quizState.feedback = null;
  renderQuizPanel();
  startQuizTimer();
}

function answerQuiz(answer) {
  if (!quizState.current || quizState.current.answered) return;
  clearQuizTimer();
  quizState.total += 1;
  const isCorrect = normalizeText(answer) === normalizeText(quizState.current.correct);
  if (isCorrect) {
    quizState.score += 1;
    quizState.streak += 1;
    quizState.bestStreak = Math.max(quizState.bestStreak || 0, quizState.streak);
    writeLocalPreference("geo-risk-quiz-best-streak", String(quizState.bestStreak), false);
    if (quizState.streak === 5) {
      quizState.achievements = [...(quizState.achievements || []), currentLanguage === "en" ? "5-answer streak" : "Racha de 5"];
    }
  } else {
    quizState.streak = 0;
    quizState.mistakes = [...(quizState.mistakes || []), {
      prompt: quizState.current.prompt,
      correct: quizState.current.correct,
      category: quizState.category
    }].slice(-10);
  }
  quizState.asked.push(quizState.current.code);
  quizState.current.answered = true;
  quizState.current.selectedAnswer = answer;
  const feedbackTitle = isCorrect
    ? (currentLanguage === "en" ? "Well answered" : "Bien respondido")
    : (answer === "__timeout__"
        ? (currentLanguage === "en" ? "Time expired" : "Tiempo agotado")
        : (currentLanguage === "en" ? "Correct answer" : "Respuesta correcta"));
  quizState.feedback = {
    kind: isCorrect ? "ok" : "error",
    title: feedbackTitle,
    body: quizState.current.explanation || `${currentLanguage === "en" ? "Answer" : "Respuesta"}: ${quizState.current.correct}. ${currentLanguage === "en" ? "Category" : "Categoria"}: ${quizState.category}.`
  };
  quizUi.renderFeedback?.({ document, feedback: quizState.feedback, escapeHtml });

  document.querySelectorAll(".quiz-option").forEach(button => {
    const buttonAnswer = button.dataset.quizAnswer || "";
    const correct = normalizeText(buttonAnswer) === normalizeText(quizState.current.correct);
    const selected = normalizeText(buttonAnswer) === normalizeText(answer);
    button.classList.toggle("is-correct", correct);
    button.classList.toggle("is-wrong", selected && !correct);
    button.disabled = true;
  });

  document.getElementById("quiz-status").textContent = isCorrect
    ? `Correcto. Puntaje: ${quizState.score}/${quizState.total}`
    : `${answer === "__timeout__" ? "Tiempo agotado." : "Incorrecto."} Respuesta correcta: ${quizState.current.correct}. Puntaje: ${quizState.score}/${quizState.total}`;
  document.getElementById("quiz-next-button").hidden = false;
  updateQuizMeta();
};

setupQuizControls = function setupQuizControls() {
  const startButton = document.getElementById("quiz-start-button");
  const nextButton = document.getElementById("quiz-next-button");
  const resetButton = document.getElementById("quiz-reset-button");
  const categorySelect = document.getElementById("quiz-category");
  const difficultySelect = document.getElementById("quiz-difficulty");
  const modeSelect = document.getElementById("quiz-mode");
  const exportButton = document.getElementById("quiz-export-button");
  const options = document.getElementById("quiz-options");
  if (!startButton || !nextButton || !resetButton || !categorySelect || !difficultySelect || !modeSelect || !options) return;

  startButton.addEventListener("click", () => startQuiz());
  nextButton.addEventListener("click", () => nextQuizQuestion());
  resetButton.addEventListener("click", () => {
    quizStartToken += 1;
    clearQuizTimer();
    quizState = {
      category: categorySelect.value || "capital",
      difficulty: difficultySelect.value || "easy",
      mode: modeSelect.value || "classic",
      asked: [],
      score: 0,
      total: 0,
      current: null,
      feedback: null,
      streak: 0,
      bestStreak: getQuizBestStreak(),
      mistakes: [],
      achievements: [],
      timeLeft: 0,
      timerId: null
    };
    renderQuizPanel();
  });
  categorySelect.addEventListener("change", () => { quizStartToken += 1; quizState.category = categorySelect.value || "capital"; renderQuizPanel(); });
  difficultySelect.addEventListener("change", () => { quizStartToken += 1; quizState.difficulty = difficultySelect.value || "easy"; renderQuizPanel(); });
  modeSelect.addEventListener("change", () => { quizStartToken += 1; quizState.mode = modeSelect.value || "classic"; startQuizTimer(); renderQuizPanel(); });
  exportButton?.addEventListener("click", () => {
    const text = typeof quizUi.buildResultsExport === "function"
      ? quizUi.buildResultsExport(quizState, currentLanguage)
      : `Puntaje: ${quizState.score}/${quizState.total}`;
    shareText(currentLanguage === "en" ? "GeoRisk quiz results" : "Resultados del quiz GeoRisk", text);
  });
  options.addEventListener("click", event => {
    const button = event.target.closest("[data-quiz-answer]");
    if (button) answerQuiz(button.dataset.quizAnswer || "");
  });
  renderQuizPanel();
};

function setupRankingsPanel() {
  const rankingsPanel = document.getElementById("rankings-panel");
  if (!rankingsPanel) {
    return;
  }
  const continentFilter = document.getElementById("rankings-continent-filter");
  const populationFilter = document.getElementById("rankings-population-filter");
  if (continentFilter && continentFilter.options.length <= 1) {
    [...new Set(getCountryValues().map(country => country.continent).filter(Boolean))]
      .sort((a, b) => translateContinentName(a).localeCompare(translateContinentName(b), "es"))
      .forEach(continent => {
        const option = document.createElement("option");
        option.value = continent;
        option.textContent = translateContinentName(continent);
        continentFilter.appendChild(option);
      });
  }
  [continentFilter, populationFilter].forEach(filter => {
    filter?.addEventListener("change", () => {
      advancedRankingCache.invalidate();
      if (rankingsPanel.open) {
        generateAdvancedRankings();
      }
    });
  });

  rankingsPanel.open = false;
  syncRankingActiveSummary("");
  rankingsPanel.addEventListener("toggle", () => {
    if (rankingsPanel.open) {
      runCriticalGlobalStats();
      if (!deferredGlobalStatsReady) scheduleDeferredGlobalStats(true);
      else if (!advancedRankingsReady) generateAdvancedRankings();
    }
  });
}

function setupRankingGroups() {
  const container = document.querySelector("#rankings-panel .left-panel-inner");
  if (!container) {
    return;
  }

  const looseHeadings = [...container.querySelectorAll(":scope > h3[id]")];
  looseHeadings.forEach(heading => {
    const nextSibling = heading.nextElementSibling;
    if (!nextSibling || !["UL", "P", "DIV"].includes(nextSibling.tagName)) {
      return;
    }

    const wrapper = document.createElement("details");
    wrapper.className = "ranking-group";
    const summary = document.createElement("summary");
    const titleHolder = document.createElement("span");
    summary.appendChild(titleHolder);
    wrapper.appendChild(summary);

    const content = document.createElement("div");
    content.className = "ranking-group-content";

    heading.replaceWith(wrapper);
    titleHolder.appendChild(heading);
    content.appendChild(nextSibling);
    wrapper.appendChild(content);
  });
}

function setupNewsHubPanel() {
  const panel = document.getElementById("news-hub-panel");
  const filterInput = document.getElementById("news-country-filter");
  const topicSelect = document.getElementById("news-topic-select");
  let filterTimer = null;
  if (!panel) {
    return;
  }

  panel.open = false;
  topicSelect?.addEventListener("change", () => {
    activeNewsTopic = topicSelect.value || "general";
    cancelNewsRequest();
    if (panel.open) {
      renderNewsHub(currentPanelState.code || "");
      if (activeNewsCountryCode) showNewsArticle(activeNewsCountryCode);
    }
  });
  filterInput?.addEventListener("input", () => {
    if (filterTimer) {
      clearTimeout(filterTimer);
    }
    filterTimer = setTimeout(() => {
      filterTimer = null;
      if (panel.open) {
        renderNewsHub(currentPanelState.code || "");
      }
    }, 120);
  });
  panel.addEventListener("toggle", () => {
    if (!panel.open) {
      cancelNewsRequest();
      clearTimeout(filterTimer);
      filterTimer = null;
      renderNewsHub();
      return;
    }
    if (panel.open) {
      closeMobilePanels();
      const comparePanel = document.getElementById("compare-hub-panel");
      const quizPanel = document.getElementById("quiz-hub-panel");
      if (comparePanel) comparePanel.open = false;
      if (quizPanel) quizPanel.open = false;
      ensureDeferredUiModule("news").then(loaded => {
        if (loaded && panel.open && document.visibilityState !== "hidden") renderNewsHub(currentPanelState.code || "");
      });
      renderNewsHub(currentPanelState.code || "");
    }
  });
  const syncAvailability = () => {
    const cancelled = !canLoadNewsHeadlines() && cancelNewsRequest(true);
    const article = document.getElementById("news-hub-article");
    if (!cancelled && panel.open && document.visibilityState !== "hidden" && article?.dataset.newsState) {
      renderNewsState(countriesData[activeNewsCountryCode || currentPanelState.code], article.dataset.newsState);
    }
  };
  document.addEventListener("visibilitychange", syncAvailability);
  window.addEventListener("offline", syncAvailability);
  window.addEventListener("online", syncAvailability);
  navigator.connection?.addEventListener?.("change", syncAvailability);
}

function setupQuizHubPanel() {
  const panel = document.getElementById("quiz-hub-panel");
  if (!panel) {
    return;
  }

  panel.open = false;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") quizStartToken += 1;
    syncQuizTimer();
  });
  panel.addEventListener("toggle", () => {
    if (!panel.open) {
      quizStartToken += 1;
      syncQuizTimer();
      return;
    }
    closeMobilePanels();
    const comparePanel = document.getElementById("compare-hub-panel");
    const newsPanel = document.getElementById("news-hub-panel");
    if (comparePanel) comparePanel.open = false;
    if (newsPanel) newsPanel.open = false;
    ensureDeferredUiModule("quiz").then(loaded => { if (loaded) renderQuizPanel(); });
    renderQuizPanel();
    syncQuizTimer();
  });
}

function setupCompareHubPanel() {
  const panel = document.getElementById("compare-hub-panel");
  if (!panel) {
    return;
  }

  panel.open = false;
  panel.addEventListener("toggle", () => {
    if (!panel.open) {
      return;
    }
    closeMobilePanels();
    const quizPanel = document.getElementById("quiz-hub-panel");
    const newsPanel = document.getElementById("news-hub-panel");
    if (quizPanel) quizPanel.open = false;
    if (newsPanel) newsPanel.open = false;
    renderComparePanel();
  });
}

function setupMobilePanelControls() {
  const leftButton = document.getElementById("toggle-left-panel");
  const toolsButton = document.getElementById("toggle-tools-panel");
  const countryButton = document.getElementById("toggle-country-panel");
  const moreButton = document.getElementById("toggle-more-panel");
  const moreMenu = document.getElementById("mobile-more-menu");
  const controls = document.getElementById("mobile-panel-controls");

  [controls, moreMenu].forEach(element => {
    ["pointerdown", "mousedown", "mouseup", "touchstart", "touchend", "click"].forEach(eventName => {
      element.addEventListener(eventName, event => event.stopPropagation());
    });
  });

  leftButton.addEventListener("click", () => toggleMobilePanel("left"));
  toolsButton.addEventListener("click", () => toggleMobilePanel("tools"));
  countryButton.addEventListener("click", () => {
    if (currentPanelState?.type === "country" && currentPanelState?.code && countriesData[currentPanelState.code]) {
      openCountryModal();
    }
  });
  moreButton.addEventListener("click", () => toggleMobileMoreMenu());
  moreMenu.addEventListener("click", event => {
    const button = event.target.closest("[data-mobile-hub-target]");
    if (!button) {
      return;
    }
    const panel = document.getElementById(button.dataset.mobileHubTarget);
    closeMobileMoreMenu();
    syncMobilePanelControlState();
    if (panel) {
      requestAnimationFrame(() => {
        panel.open = true;
        panel.querySelector("summary")?.focus({ preventScroll: true });
      });
    }
  });
  syncMobilePanelControlState();

  mobileMediaQuery.addEventListener("change", event => {
    updateMapInteractionTuning();
    if (!event.matches) {
      closeMobilePanels();
      fitWorldView();
      return;
    }

    fitWorldView();
  });

  map.on("click", onMapInteractionStart);
  map.on("dragstart", onMapInteractionStart);
  map.on("zoomstart", onMapInteractionStart);
}

function setupMapModeControl() {
  const button = document.getElementById("map-mode-toggle");
  if (!button) {
    return;
  }

  updateMapModeToggle();
  button.addEventListener("click", () => toggleMapMode());
  const zoom = direction => {
    if (!viewer?.useDefaultRenderLoop || cancelPendingMapTransition) return;
    const camera = viewer.camera;
    const magnitude = currentMapMode === "2d" ? camera.getMagnitude() : camera.positionCartographic.height;
    if (!Number.isFinite(magnitude) || magnitude <= 0) return;
    camera.cancelFlight();
    const { minimumZoomDistance, maximumZoomDistance } = viewer.scene.screenSpaceCameraController;
    const next = Math.min(maximumZoomDistance, Math.max(minimumZoomDistance, magnitude * (1 - direction * 0.18)));
    camera.zoomIn(magnitude - next);
    requestSceneRender();
  };
  document.getElementById("map-zoom-in").addEventListener("click", () => zoom(1));
  document.getElementById("map-zoom-out").addEventListener("click", () => zoom(-1));
  document.getElementById("map-orient-north").addEventListener("click", () => {
    if (!viewer?.useDefaultRenderLoop || cancelPendingMapTransition || currentMapMode !== "3d") return;
    const camera = viewer.camera;
    camera.cancelFlight();
    camera.setView({ orientation: { heading: 0, pitch: camera.pitch, roll: 0 } });
    requestSceneRender();
  });
}

function getExportContextLabel() {
  if (currentPanelState.type === "country" && currentPanelState.code && countriesData[currentPanelState.code]) {
    return countriesData[currentPanelState.code].name;
  }
  if (currentPanelState.type === "continent") {
    return currentPanelState.continent;
  }
  if (currentPanelState.type === "religion") {
    return currentPanelState.religionName;
  }
  if (currentPanelState.type === "group") {
    return currentPanelState.title;
  }
  return "georisk";
}

function getExportViewKey() {
  return JSON.stringify([
    currentLanguage, currentTheme, appMode, currentPanelState.type, currentPanelState.code,
    getExportContextLabel(), compareSelection, compareBenchmarkMode, getRankingsPanelFilters(), activeRankingKey
  ]);
}

function getExportShareContext(node) {
  const viewKey = node ? getExportViewKey() : null;
  return {
    language: currentLanguage,
    contextLabel: getExportContextLabel(),
    selectedCountryName: currentPanelState?.code && countriesData[currentPanelState.code]
      ? countriesData[currentPanelState.code].name
      : "",
    theme: currentTheme,
    mode: appMode,
    normalizeText,
    escapeHtml,
    loadScriptOnce,
    isCurrent: node ? () => node.isConnected && !node.closest("[hidden]") && viewKey === getExportViewKey() : undefined,
    showToast: message => uiPolish.showToast?.(message)
  };
}

async function getExportShareTools() {
  if (!await ensureDeferredUiModule("exportShare")) return {};
  exportShareUi = window.GeoRiskExportShare || exportShareUi || {};
  return exportShareUi;
}

async function ensureExportLibraries(format = "image") {
  const tools = await getExportShareTools();
  return typeof tools.ensureExportLibraries === "function"
    ? tools.ensureExportLibraries(format, getExportShareContext())
    : false;
}

exportNodeAsImage = async function exportNodeAsImage(node, filename) {
  if (!node) {
    return;
  }
  const context = getExportShareContext(node);
  const tools = await getExportShareTools();
  if (typeof tools.exportNodeAsImage === "function") {
    return tools.exportNodeAsImage(node, filename, context);
  }
};

exportNodeAsPdf = async function exportNodeAsPdf(node, filename) {
  if (!node) {
    return;
  }
  const context = getExportShareContext(node);
  const tools = await getExportShareTools();
  if (typeof tools.exportNodeAsPdf === "function") {
    return tools.exportNodeAsPdf(node, filename, context);
  }
};

shareText = async function shareText(title, text) {
  const tools = await getExportShareTools();
  if (typeof tools.shareText === "function") {
    await tools.shareText(title, text, getExportShareContext());
  }
};

function getCompareSelectionList(filterText = "") {
  const normalizedFilter = normalizeText(filterText);
  return getCountryEntries()
    .filter(([, country]) => !normalizedFilter || normalizeText(country.name).includes(normalizedFilter) || normalizeText(country.general?.officialName).includes(normalizedFilter))
    .sort(([, a], [, b]) => String(a.name).localeCompare(String(b.name), "es"));
}

function getComparisonBenchmark(country, mode = compareBenchmarkMode) {
  const world = getCountryValues();
  const peers = mode === "continent" ? world.filter(item => item.continent === country.continent) : world;
  return {
    populationAvg: compareUi.benchmarkMean(peers, item => item.general?.population),
    gdpPcAvg: compareUi.benchmarkMean(peers, item => item.economy?.gdpPerCapita),
    populationUnit: currentLanguage === "en" ? "people" : "hab.",
    label: mode === "continent"
      ? (currentLanguage === "en" ? "Continental benchmark" : "Benchmark continental")
      : (currentLanguage === "en" ? "World benchmark" : "Benchmark mundial")
  };
}

function updateCompareSelectOptions(filterText = "") {
  const select = document.getElementById("compare-country-select");
  if (!select) {
    return;
  }

  select.innerHTML = `<option value="">${currentLanguage === "en" ? "Select country" : "Seleccionar pais"}</option>${
    getCompareSelectionList(filterText)
      .map(([code, country]) => `<option value="${escapeHtml(code)}">${escapeHtml(country.name)}</option>`)
      .join("")
  }`;
}

function setupCompareControls() {
  const chips = document.getElementById("compare-chips");
  const select = document.getElementById("compare-country-select");
  const addButton = document.getElementById("compare-add-button");
  const openButton = document.getElementById("open-compare-modal-button");
  const clearButton = document.getElementById("clear-compare-button");
  const search = document.getElementById("compare-country-search");
  const benchmarkWorld = document.getElementById("compare-benchmark-world");
  const benchmarkContinent = document.getElementById("compare-benchmark-continent");
  const presetSelect = document.getElementById("compare-preset-select");
  const comparePanel = document.getElementById("compare-hub-panel");
  const compareModal = document.getElementById("compare-modal");
  const compareCloseButton = document.getElementById("compare-modal-close");

  updateCompareSelectOptions();
  chips?.addEventListener("click", event => {
    const button = event.target.closest("[data-remove-compare]");
    if (button) removeCountryFromCompare(button.dataset.removeCompare);
  });
  search?.addEventListener("input", () => updateCompareSelectOptions(search.value));
  presetSelect?.addEventListener("change", () => {
    const codes = typeof compareUi.getPresetCountries === "function"
      ? compareUi.getPresetCountries(presetSelect.value, countriesData)
      : [];
    if (codes.length) {
      compareSelection = codes.slice(0, 5);
      compareDataCache.clear();
      renderComparePanel();
    }
  });
  addButton?.addEventListener("click", () => {
    if (!select?.value) return;
    addCountryToCompare(select.value);
    if (compareSelection.length >= 2) openCompareModal();
  });
  openButton?.addEventListener("click", () => openCompareModal());
  clearButton?.addEventListener("click", () => {
    compareSelection = [];
    compareDataCache.clear();
    renderComparePanel();
    closeCompareModal();
  });
  benchmarkWorld?.addEventListener("click", () => {
    compareBenchmarkMode = "world";
    compareDataCache.clear();
    renderComparePanel();
  });
  benchmarkContinent?.addEventListener("click", () => {
    compareBenchmarkMode = "continent";
    compareDataCache.clear();
    renderComparePanel();
  });
  comparePanel?.addEventListener("toggle", () => {
    if (comparePanel.open) renderComparePanel();
  });
  compareModal?.addEventListener("click", event => {
    if (event.target.closest("[data-close-compare-modal='true']")) closeCompareModal();
  });
  compareCloseButton?.addEventListener("click", () => closeCompareModal());
  renderComparePanel();
}

{
  renderComparePanel = function renderComparePanel() {
    const comparePanel = document.getElementById("compare-hub-panel");
    const empty = document.getElementById("compare-empty");
    const chips = document.getElementById("compare-chips");
    const results = document.getElementById("compare-results");
    const openButton = document.getElementById("open-compare-modal-button");
    const worldButton = document.getElementById("compare-benchmark-world");
    const continentButton = document.getElementById("compare-benchmark-continent");
    syncCountryCompareButton();
    empty.textContent = t("compareHint");

    if (worldButton) worldButton.classList.toggle("is-secondary", compareBenchmarkMode !== "world");
    if (continentButton) continentButton.classList.toggle("is-secondary", compareBenchmarkMode !== "continent");

    if (!compareSelection.length) {
      empty.hidden = false;
      chips.innerHTML = "";
      results.innerHTML = "";
      results.hidden = true;
      if (openButton) openButton.disabled = true;
      return;
    }

    empty.hidden = true;
    results.hidden = false;
    chips.innerHTML = typeof compareUi.buildCompareChips === "function"
      ? compareUi.buildCompareChips(compareSelection, countriesData, getFlagEmoji, escapeHtml)
      : compareSelection.map(code => `<span class="compare-chip">${getFlagEmoji(code)} ${escapeHtml(countriesData[code]?.name || code)} <button type="button" data-remove-compare="${escapeHtml(code)}">x</button></span>`).join("");

    const compareRendererReady =
      typeof compareUi.buildLightCards === "function" &&
      typeof compareUi.buildCountryCards === "function";
    if (!compareRendererReady) {
      results.innerHTML = `
        <div class="compare-insight-grid">
          ${compareSelection.map(code => `
            <div class="compare-insight-card">
              <strong>${getFlagEmoji(code)} ${escapeHtml(countriesData[code]?.name || code)}</strong>
              <span>${escapeHtml(countriesData[code]?.general?.officialName || countriesData[code]?.name || code)}</span>
            </div>
          `).join("")}
        </div>
        <p class="loading-state">${currentLanguage === "en" ? "Preparing comparison..." : "Preparando comparacion..."}</p>
      `;
      if (openButton) openButton.disabled = true;
      ensureDeferredUiModule("compare").then(() => {
        if (typeof compareUi.buildLightCards === "function" && typeof compareUi.buildCountryCards === "function") {
          renderComparePanel();
        }
      });
      return;
    }

    const heavyMode = comparePanel?.open || compareSelection.length >= 2;
    if (!heavyMode) {
      results.innerHTML = compareUi.buildLightCards(compareSelection, countriesData, getFlagEmoji, escapeHtml);
      if (openButton) openButton.disabled = compareSelection.length < 2;
      return;
    }

    const radarEntries = compareSelection.map(code => ({
      code,
      name: countriesData[code].name,
      values: {
        population: countriesData[code].general?.population || 0,
        gdp: countriesData[code].economy?.gdp || 0,
        gdpPerCapita: countriesData[code].economy?.gdpPerCapita || 0,
        military: getCountryMilitaryActive(countriesData[code]),
        organizations: getCountryOrganizationCount(countriesData[code])
      }
    }));

    const cards = compareUi.buildCountryCards(
      compareSelection,
      countriesData,
      escapeHtml,
      renderFlagVisual,
      translateContinentName,
      t,
      getCountryBlocLabel,
      getComparisonBenchmark,
      formatPercentage,
      formatNumber
    );
    const timelineSummary = buildCompareTimelineSummary(compareSelection);

    results.innerHTML = `
      <div class="compare-toolbar">
        <button type="button" class="panel-action-button" data-export-target="compare-results" data-export-format="png">${currentLanguage === "en" ? "Export image" : "Exportar imagen"}</button>
        <button type="button" class="panel-action-button" data-export-target="compare-results" data-export-format="pdf">${currentLanguage === "en" ? "Export PDF" : "Exportar PDF"}</button>
        <button type="button" class="panel-action-button" data-export-target="compare-results" data-export-format="csv">${currentLanguage === "en" ? "Download CSV" : "Descargar CSV"}</button>
        <button type="button" class="panel-action-button" data-share-target="compare-results">${currentLanguage === "en" ? "Share" : "Compartir"}</button>
      </div>
      <div class="compare-radar-wrap">${buildCompareRadarSVG(radarEntries)}</div>
      <div class="compare-country-cards">${cards}</div>
      <p class="compare-note">${currentLanguage === "en" ? "Benchmark means use countries with data. Observation dates may differ." : "Los promedios de referencia solo incluyen países con datos. Las fechas de observación pueden diferir."}</p>
      ${timelineSummary}
    `;

    if (openButton) openButton.disabled = compareSelection.length < 2;
  };
}

let offlineRegistrationEpoch = 0;
let stopOfflineRegistrationWatch = null;

function isLocalServiceWorker(worker) {
  if (!worker?.scriptURL) return false;
  const actual = new URL(worker.scriptURL);
  const expected = new URL("./sw.js", window.location.href);
  return actual.origin === expected.origin && actual.pathname === expected.pathname;
}

async function getLocalServiceWorkerRegistration() {
  const scope = new URL("./", window.location.href).href;
  const registration = await navigator.serviceWorker.getRegistration(scope);
  return registration?.scope === scope &&
    [registration.active, registration.waiting, registration.installing].some(isLocalServiceWorker)
    ? registration : null;
}

function watchServiceWorkerRegistration(registration) {
  const container = navigator.serviceWorker;
  const notice = document.getElementById("offline-update-notice");
  const apply = document.getElementById("offline-update-apply");
  const dismiss = document.getElementById("offline-update-dismiss");
  const status = document.getElementById("offline-status");
  const expectedUrl = new URL(`./sw.js?v=${APP_VERSION}`, window.location.href).href;
  const removers = [];
  const watched = new Set();
  const initialController = container.controller;
  let replacementController = null;
  let dismissedWorker = null;
  let requestedWorker = null;
  let timer = null;
  let workspaceCacheChecked = false;
  const cacheUsedWorkspaceModules = () => {
    if (workspaceCacheChecked || !isLocalServiceWorker(container.controller) || navigator.onLine === false ||
        !window.GeoRiskText || !window.GeoRiskUiPolish || !globalThis.caches) return;
    workspaceCacheChecked = true;
    // These modules were already loaded to open the workspace, possibly before the worker took control.
    const cache = navigator.connection?.saveData ? "only-if-cached" : "force-cache";
    const tasks = [DEFERRED_UI_MODULES.text, DEFERRED_UI_MODULES.uiPolish].map(async path => {
      const url = new URL(path, window.location.href).href;
      if (await caches.match(url)) return false;
      const response = await fetch(url, { cache, mode: "same-origin" });
      await response.body?.cancel();
      return response.ok;
    });
    void Promise.allSettled(tasks).then(results => {
      if (results.some(result => result.status === "fulfilled" && result.value)) return updateOfflineCacheSizeLabel();
    });
  };
  const listen = (target, event, handler) => {
    target.addEventListener(event, handler);
    removers.push(() => target.removeEventListener(event, handler));
  };
  const setStatus = (es, en) => {
    if (status) status.textContent = currentLanguage === "en" ? en : es;
    updateAppStatusPanel();
  };
  const candidate = () => registration.waiting ||
    (isLocalServiceWorker(replacementController) && replacementController.scriptURL !== expectedUrl
      ? replacementController : null);
  const refresh = () => {
    const worker = candidate();
    if (notice) notice.hidden = !worker || worker === dismissedWorker;
    if (apply) {
      apply.disabled = Boolean(requestedWorker);
      apply.textContent = currentLanguage === "en" ? "Update" : "Actualizar";
      apply.title = currentLanguage === "en" ? "Reload to apply the update" : "Recargar para aplicar la actualizacion";
    }
    if (dismiss) dismiss.textContent = currentLanguage === "en" ? "Later" : "Mas tarde";
    const title = document.getElementById("offline-update-title");
    if (title) title.textContent = currentLanguage === "en" ? "Update ready" : "Actualizacion lista";
    if (worker) setStatus("Actualizacion lista. Se aplicara cuando confirmes o vuelvas a abrir la app.", "Update ready. It will apply when you confirm or reopen the app.");
    else if (registration.active) setStatus("Cache local activo. El mapa puede requerir internet.", "Local cache active. The map may require internet.");
    else setStatus("Preparando cache local...", "Preparing local cache...");
  };
  const cancelRequest = () => {
    clearTimeout(timer);
    timer = null;
    requestedWorker = null;
  };
  const updateFailed = () => {
    cancelRequest();
    refresh();
    setStatus("No se pudo actualizar. Se conserva la version anterior; podes reintentar.", "Update failed. The previous version is retained; you can retry.");
  };
  const watchInstalling = () => {
    const worker = registration.installing;
    if (!worker || watched.has(worker)) return;
    watched.add(worker);
    listen(worker, "statechange", () => {
      if (worker.state === "redundant") {
        cancelRequest();
        refresh();
        setStatus(registration.active ? "Descarga incompleta. Se conserva el cache anterior." : "No se pudo preparar el cache offline.",
          registration.active ? "Download incomplete. The previous cache is retained." : "Offline cache could not be prepared.");
      } else {
        refresh();
        if (worker.state === "activated") void updateOfflineCacheSizeLabel();
      }
    });
  };
  listen(registration, "updatefound", () => { watchInstalling(); refresh(); });
  listen(container, "controllerchange", () => {
    if (container.controller !== initialController) replacementController = container.controller;
    // First install and updates accepted in another tab must not discard this view.
    if (requestedWorker && container.controller?.scriptURL === requestedWorker.scriptURL) {
      cancelRequest();
      if (!window.__geoRiskReloadingForSw) {
        window.__geoRiskReloadingForSw = true;
        window.location.reload();
      }
      return;
    }
    cacheUsedWorkspaceModules();
    refresh();
  });
  if (apply) listen(apply, "click", () => {
    if (requestedWorker) return;
    const worker = candidate();
    if (!worker) { refresh(); return; }
    if (worker === container.controller) {
      if (!window.__geoRiskReloadingForSw) {
        window.__geoRiskReloadingForSw = true;
        window.location.reload();
      }
      return;
    }
    requestedWorker = worker;
    refresh();
    timer = setTimeout(updateFailed, 15000);
    try { worker.postMessage({ type: "SKIP_WAITING" }); } catch { updateFailed(); }
  });
  if (dismiss) listen(dismiss, "click", () => { dismissedWorker = candidate(); refresh(); });
  watchInstalling();
  cacheUsedWorkspaceModules();
  refresh();
  return () => {
    cancelRequest();
    removers.forEach(remove => remove());
    if (notice) notice.hidden = true;
  };
}

async function registerServiceWorker() {
  const status = document.getElementById("offline-status");

  if (!("serviceWorker" in navigator)) {
    if (status) {
      status.textContent = currentLanguage === "en" ? "Offline cache is not supported by this browser." : "Cache offline no disponible en este navegador.";
    }
    await updateOfflineCacheSizeLabel();
    return;
  }

  const epoch = ++offlineRegistrationEpoch;
  stopOfflineRegistrationWatch?.();
  try {
    const registration = await navigator.serviceWorker.register(`./sw.js?v=${APP_VERSION}`, { updateViaCache: "none" });
    if (epoch !== offlineRegistrationEpoch) return;
    stopOfflineRegistrationWatch = watchServiceWorkerRegistration(registration);
    await updateOfflineCacheSizeLabel();
    updateAppStatusPanel();
  } catch (error) {
    if (epoch !== offlineRegistrationEpoch) return;
    const previous = await getLocalServiceWorkerRegistration().catch(() => null);
    if (epoch !== offlineRegistrationEpoch) return;
    if (previous) stopOfflineRegistrationWatch = watchServiceWorkerRegistration(previous);
    if (status) {
      status.textContent = currentLanguage === "en"
        ? (previous?.active ? "Update unavailable. The previous local cache is retained." : "Offline cache could not be initialized.")
        : (previous?.active ? "Actualizacion no disponible. Se conserva el cache local anterior." : "No se pudo inicializar el cache offline.");
    }
    await updateOfflineCacheSizeLabel();
    updateAppStatusPanel();
  }
}

async function setupWorkspaceUi(hasMap) {
  const loaded = await Promise.all([ensureDeferredUiModule("text"), ensureDeferredUiModule("uiPolish")]);
  if (!loaded.every(Boolean)) throw new Error("Required interface module unavailable");
  const tasks = [
    ["search events", setupSearchEvents], ["theme controls", setupThemeControls],
    ["ranking groups", setupRankingGroups], ["extended static text", updateExtendedStaticText],
    ["compare controls", setupCompareControls], ["quiz controls", setupQuizControls],
    ["rankings panel", setupRankingsPanel], ["compare hub", setupCompareHubPanel],
    ["quiz hub", setupQuizHubPanel], ["news hub", setupNewsHubPanel],
    ["saved views", setupSavedViewControls],
    ["mobile controls", setupMobilePanelControls], ["workspace navigation", setupWorkspaceNavigation],
    ["ui polish", () => uiPolish.init()]
  ];
  if (hasMap) tasks.splice(2, 0, ["map mode control", setupMapModeControl]);
  const failures = [];
  for (const [name, task] of tasks) {
    await yieldToMainThread("user-visible");
    try { task(); }
    catch (error) {
      console.error(`No se pudo inicializar ${name}:`, error);
      failures.push(name);
    }
  }
  if (failures.length) throw new Error(`Interface setup failed: ${failures.join(", ")}`);
}

function activateDataWorkspace() {
  closeMobilePanels();
  document.getElementById("map-toolbar").open = false;
  document.body.classList.add("workspace-lite");
  document.getElementById("workspace-map")?.removeAttribute("aria-current");
  uiPolish.syncNetworkStatus?.();
}

async function startDataWorkspace() {
  const en = currentLanguage === "en";
  if (viewer) viewer.useDefaultRenderLoop = false;
  setStartupStatus(en ? "Preparing the data workspace." : "Preparando la consulta sin mapa.");
  try {
    const indexReady = await loadData().then(() => true, () => false);
    if (!indexReady) {
      if (document.getElementById("fatal-error-banner")?.hidden) showFatalError(en
        ? "The country index is unavailable. Reload when you have a connection."
        : "El índice de países no está disponible. Recargá cuando tengas conexión.");
      if (window.GeoRiskDataOnly) addResearchAction(document.getElementById("fatal-error-banner"), () => openResearch(),
        en ? "Open local research" : "Abrir investigaciones locales");
      return;
    }
    await setupWorkspaceUi(false);
    activateDataWorkspace();
    if (window.location?.hash?.startsWith("#context=")) void restorePublicContext();
    registerServiceWorker().catch(error => console.warn("No se pudo preparar el modo offline:", error));
  } catch (error) {
    console.error("No se pudo activar la consulta sin mapa:", error);
    if (window.GeoRiskDataOnly) showFatalError(en ? "The workspace could not load. Reload to retry."
      : "No se pudo abrir la consulta. Recargá para reintentar.");
  } finally {
    hideStartupStatus();
  }
}

async function init() {
  try {
    bootMetrics.startedAt = performance.now();
    if (!window.GeoRiskDataOnly) startLongTaskObserver();
    const startupStatus = document.getElementById("startup-status");
    if (startupStatus) {
      startupStatus.hidden = false;
    }
    document.body.classList.add("globe-loading");
    setStartupStatus(
      currentLanguage === "en" ? "Creating the lightweight map view." : "Creando la vista liviana del mapa.",
      currentLanguage === "en" ? "Preparing GeoRisk" : "Preparando GeoRisk"
    );
    closeCountryModal();
    closeCompareModal?.();
    closeConflictModal?.();
    closeTimelineModal?.();
    closeHelpModal?.();
    closeIntroModal?.(false);
    closeProductModal?.();
    setupProductModalControls();
    setupGlobalKeyboardShortcuts();
    loadSavedPreferences();
    const shouldStartCollapsed = true;
    currentTheme = "default";
    applyAppMode(appMode, false);
    if (window.GeoRiskDataOnly) {
      await startDataWorkspace();
      return;
    }
    await measureBootStep("mapEngine", () => window.GeoRiskMapEngineReady);
    // Let the loading state paint before constructing the WebGL scene.
    await yieldToMainThread("user-visible");
    await measureBootStep("viewerBoot", async () => {
      setStartupStatus(currentLanguage === "en" ? "Starting the map engine." : "Iniciando el motor del mapa.");
      initializeViewer();
      requestSceneRender();
    });
    setStartupStatus(currentLanguage === "en" ? "Loading simplified geography first." : "Cargando geografia simplificada primero.");
    const overlayLoadPromise = loadMap(true).catch(error => {
      throw new Error(currentLanguage === "en"
        ? "Country boundaries could not be loaded. Check your connection and reload."
        : "No se pudieron cargar los limites de paises. Revisa tu conexion y recarga.", { cause: error });
    });
    const bootReadyPromise = measureBootStep("mapBootReady", () => waitForMapBootReady(isMobileLayout() ? 5200 : 4200));
    const dataLoadPromise = loadData()
      .then(() => {
        setStartupStatus(currentLanguage === "en" ? "Preparing country boundaries and controls." : "Preparando limites de paises y controles.");
        refreshLoadedCountryLayers();
        updateAppStatusPanel();
        return countriesData;
      }).catch(error => {
        throw new Error(currentLanguage === "en"
          ? "Country data could not be loaded. Check your connection and reload."
          : "No se pudieron cargar los datos de paises. Revisa tu conexion y recarga.", { cause: error });
      });
    if (shouldStartCollapsed) {
      const toolbar = document.getElementById("map-toolbar");
      const rankingsPanel = document.getElementById("rankings-panel");
      if (toolbar) {
        toolbar.open = false;
      }
      if (rankingsPanel) {
        rankingsPanel.open = false;
      }
    }
    setStartupStatus(currentLanguage === "en" ? "Loading country data and boundaries." : "Cargando datos de paises y limites del mapa.");
    await measureBootStep("startupResources", () => waitForStartupResources([
      bootReadyPromise, overlayLoadPromise, dataLoadPromise
    ]));
    setStartupStatus(currentLanguage === "en" ? "Drawing countries." : "Dibujando los paises.");
    const initialCountrySource = activeGeoJsonDataSource;
    await measureBootStep("countryOverlayReady", () => mapCore.waitForDataSourceFrame({
      viewer, source: initialCountrySource, isCurrent: () => activeGeoJsonDataSource === initialCountrySource
    })).catch(error => {
      throw new Error(currentLanguage === "en"
        ? "Country boundaries could not be displayed. Reload to try again."
        : "No se pudieron dibujar los limites de paises. Recarga para reintentar.", { cause: error });
    });
    setStartupStatus(currentLanguage === "en" ? "Showing the initial map." : "Mostrando el mapa inicial.");
    if (shouldStartCollapsed) {
      const toolbar = document.getElementById("map-toolbar");
      const rankingsPanel = document.getElementById("rankings-panel");
      if (toolbar) {
        toolbar.open = false;
      }
      if (rankingsPanel) {
        rankingsPanel.open = false;
      }
    }
    update3DPresentationState();
    startPerformanceMonitor();
    updateMapInteractionTuning();
    setTimeout(() => {
      scheduleWhenGlobeIsQuiet(() => {
        if (viewer && !isMobileLayout() && activeImagerySignature.includes(":boot")) {
          applyImageryForMode(false);
          requestSceneRender();
        }
      }, {
        delay: isMobileLayout() ? 7000 : 1100,
        quietFor: isMobileLayout() ? 4500 : 1200,
        timeout: isMobileLayout() ? 45000 : 12000
      });
      dataLoadPromise
        .then(() => scheduleDetailedOverlayUpgrade())
        .catch(() => {});
    }, 120);

    const bootDeferredUi = () => {
      return measureBootStep("deferredUi", async () => {
        setStartupStatus(currentLanguage === "en" ? "Activating search, layers and panels." : "Activando buscador, capas y paneles.");
        await setupWorkspaceUi(true);
      }).then(() => {
        document.body.classList.remove("globe-loading");
        hideStartupStatus();
        completeBootMetrics();
        updateAppStatusPanel();
        if (window.GEORISK_DEBUG_BOOT === true || readLocalPreference("georisk.debugBoot") === "true") {
          console.info("GeoRisk boot profile", getBootProfileSummary(), bootMetrics.steps);
        }
        if (window.location?.hash?.startsWith("#context=")) {
          void restorePublicContext();
        } else if (readLocalPreference(STORAGE_KEYS.introSeen) !== "true") {
          openIntroModal();
        }
        // Offline setup must not delay controls that are already connected.
        registerServiceWorker().catch(error => console.warn("No se pudo preparar el modo offline:", error));
      }).catch(error => {
        document.body.classList.add("globe-loading");
        hideStartupStatus();
        console.error("No se pudo activar la interfaz:", error);
        showFatalError(currentLanguage === "en"
          ? "The controls could not be loaded. Check your connection and reload."
          : "No se pudieron cargar los controles. Revisa tu conexion y recarga la pagina.");
      });
    };

    const bootHeavyDataEnhancements = () => {
      dataLoadPromise
        .then(() => loadDeferredDataEnhancements())
        .catch(error => {
          console.warn("No se pudieron completar las mejoras pesadas diferidas:", error);
        });
    };

    if (window.requestIdleCallback) {
      window.requestIdleCallback(() => bootDeferredUi(), { timeout: 900 });
    } else {
      setTimeout(() => bootDeferredUi(), 120);
    }

    scheduleWhenGlobeIsQuiet(bootHeavyDataEnhancements, {
      delay: isMobileLayout() ? 28000 : 16000,
      quietFor: isMobileLayout() ? 9000 : 6000,
      timeout: isMobileLayout() ? 120000 : 90000
    });

  } catch (error) {
    hideStartupStatus();
    console.error("Error al inicializar GeoRisk 3D:", error);
    const status = document.getElementById("offline-status");
    if (status) {
      status.textContent = "La vista 3D no pudo inicializarse por completo.";
    }
    showFatalError(currentLanguage === "en"
      ? `GeoRisk could not finish starting: ${error?.message || error}`
      : `GeoRisk no pudo terminar de inicializarse: ${error?.message || error}`);
    const banner = document.getElementById("fatal-error-banner");
    if (banner) {
      addResearchAction(banner, () => openResearch(null, { loadIndex: true }),
        currentLanguage === "en" ? "Research without map" : "Investigación sin mapa");
    }
    await startDataWorkspace();
  }
}

init();
