import assert from "node:assert/strict";
import fs from "fs-extra";
import path from "node:path";
import vm from "node:vm";
import "./saved-view-storage.test.js";
import "./country-source-transparency.test.js";
import "./country-navigation-focus.test.js";

const projectRoot = process.cwd();

async function loadBrowserModule(file) {
  const source = await fs.readFile(path.join(projectRoot, file), "utf8");
  const context = { window: {}, document: { addEventListener() {} } };
  vm.runInNewContext(source, context);
  return context.window;
}

const storeWindow = await loadBrowserModule("app-store.js");
assert.ok(storeWindow.GeoRiskStore.createStore, "store central debe exponer factory");
assert.ok(storeWindow.GeoRiskStore.store, "store central debe exponer instancia");
storeWindow.GeoRiskStore.store.setState({ appMode: "presentation" }, "test");
assert.equal(storeWindow.GeoRiskStore.store.getState().appMode, "presentation");
assert.equal(storeWindow.GeoRiskStore.selectUiState().appMode, "presentation");

const countryPanelWindow = await loadBrowserModule("app-country-panel.js");
const countryPanel = countryPanelWindow.GeoRiskCountryPanel;
const normalizeRelation = value => String(value || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const sourceProfile = {
  politics: { organizations: [{ name: "Unión" }, { name: "Unión", startYear: 1990 }, { name: "Grupo A" }] }
};
const peerProfile = {
  politics: { organizations: [{ name: "Union" }], relations: { blocs: ["Grupo A"] } }
};
assert.deepEqual(Array.from(countryPanel.getSharedOrganizations(sourceProfile, peerProfile, normalizeRelation)), ["Unión"]);
assert.equal(countryPanel.getSharedOrganizations(sourceProfile, { ...peerProfile, metadata: { isIndex: true } }, normalizeRelation), null);
const organizationSplit = countryPanel.compareRecordedOrganizations(sourceProfile, peerProfile, normalizeRelation);
assert.deepEqual(Array.from(organizationSplit.shared), ["Unión"]);
assert.deepEqual(Array.from(organizationSplit.leftOnly), ["Grupo A"]);
assert.deepEqual(Array.from(organizationSplit.rightOnly), []);
assert.equal(countryPanel.compareRecordedOrganizations(sourceProfile, { politics: {} }, normalizeRelation), null);
const qualityHtml = countryPanel.renderDataQuality({
  general: { cities: [{ name: "Buenos Aires" }, { name: "Cordoba" }] },
  religion: { composition: [{ name: "Cristianismo", percentage: 70 }] },
  metadata: {
    updatedAt: "2026-07-10",
    sources: { general: ["Fuente oficial"] },
    provenance: {
      general: { status: "confirmed" },
      sections: { general: { status: "curated" }, military: { status: "base" } }
    },
    quality: {
      score: 92,
      estimatedFields: ["economy.inflation"],
      curatedFields: ["general.cities"],
      confirmedFields: ["general.population"],
      missingFields: [],
      sectionStatus: { general: "curated" }
    }
  }
}, {
  currentLanguage: "es",
  organizationCount: 12,
  conflictCount: 3,
  formatNumber: value => String(value),
  escapeHtml: value => String(value),
  noData: "Sin datos"
});
assert.ok(qualityHtml.includes("Indicador de curaduria"), "ficha diferida debe identificar el indicador interno sin certificar exactitud");
assert.ok(qualityHtml.includes("92/100"), "ficha diferida debe mostrar score de calidad");
assert.ok(qualityHtml.includes("Fuente oficial"), "ficha diferida debe mostrar fuentes por seccion");
assert.ok(qualityHtml.includes("Organizaciones"), "ficha diferida debe conservar metricas de cobertura");
assert.ok(!qualityHtml.includes("[object Object]"), "procedencia anidada debe mostrarse como texto legible");
assert.ok(qualityHtml.includes("General: Revisado internamente"), "procedencia debe resumir estados traducidos por seccion");

const originalQualityRenderer = countryPanel.renderDataQuality;
let deferredQualityRenders = 0;
countryPanel.renderDataQuality = (...args) => {
  deferredQualityRenders += 1;
  return originalQualityRenderer(...args);
};
const profileHtml = countryPanel.renderProfile({
  country: {
    name: "Argentina",
    continent: "South America",
    general: {
      officialName: "Republica Argentina",
      population: 46000000,
      capitals: [{ name: "Buenos Aires" }],
      historicalNames: []
    },
    economy: { gdp: 640000000000, gdpPerCapita: 14000, exports: ["Soja"], industries: ["Alimentos"] },
    politics: { system: "Republica federal", organizations: [], rivals: [] },
    history: { year: 1816 },
    religion: {},
    metadata: { quality: { score: 90 } }
  },
  countryCode: "ARG",
  language: "en",
  viewMode: "compact",
  viewModes: [{ key: "compact", label: "Compact" }],
  executiveSummary: "Argentina overview.",
  sectionDescriptors: [
    { id: "country-section-general", label: "General" },
    { id: "country-section-economy", label: "Economy" }
  ],
  activeSection: "country-section-economy",
  loadedSections: ["country-section-general", "country-section-economy"],
  overviewStats: [{ label: "Country code", value: "ARG" }],
  curationItems: [],
  curationActions: [],
  conflictCount: 4,
  formatNumber: value => String(value),
  escapeHtml: value => String(value ?? ""),
  translate: key => ({
    addToCompare: "Add to compare",
    general: "General",
    population: "Population",
    continent: "Continent",
    cities: "Cities",
    history: "History",
    economy: "Economy",
    gdp: "GDP",
    gdpPerCapita: "GDP per capita",
    inflation: "Inflation",
    military: "Military",
    politics: "Politics",
    relations: "Relations",
    religion: "Religion",
    noData: "No data"
  }[key] || key),
  renderers: {
    renderFlagVisual: () => '<span data-test="flag"></span>',
    renderCoatVisual: () => '<span data-test="coat"></span>',
    translateContinentName: value => value,
    renderCapitalProfiles: () => "<p>Buenos Aires</p>",
    renderLanguages: () => "<p>Spanish</p>",
    renderSubdivisionSummary: () => "23 provinces",
    renderRelationChips: () => "",
    renderSymbolShowcase: () => "",
    renderCities: () => "<p>Cordoba</p>",
    formatInflation: () => "4%",
    renderEconomyMiniMetrics: () => "",
    renderList: values => `<ul>${(values || []).map(value => `<li>${value}</li>`).join("")}</ul>`
  }
});
assert.ok(profileHtml.includes('id="country-panel-title">Argentina'), "modulo diferido debe componer el encabezado completo de ficha");
assert.ok(profileHtml.includes('data-country-nav="country-section-economy"'), "ficha modular debe conservar navegacion por secciones");
assert.ok(profileHtml.includes("<b>Exports:</b>"), "ficha inglesa no debe dejar rotulos economicos en espanol");
assert.ok(!profileHtml.includes("Exportaciones"), "render ingles debe evitar traducciones mixtas");
assert.ok(profileHtml.includes('id="country-section-history"'), "secciones diferidas deben conservar su contenedor estable");
assert.ok(profileHtml.includes('data-country-load-section="country-section-history"'), "secciones diferidas deben conservar accion de carga");
assert.equal(deferredQualityRenders, 0, "calidad no debe renderizarse mientras Fuentes siga cerrada");
countryPanel.renderDataQuality = originalQualityRenderer;

const conflictAuditWindow = await loadBrowserModule("app-conflict-audit-ui.js");
const conflictAuditHtml = conflictAuditWindow.GeoRiskConflictAuditUi.renderConflictAuditPanelContent({
  language: "es",
  countriesData: { ARG: { name: "Argentina" } },
  report: {
    scannedConflicts: 3,
    issueCount: 0,
    advisoryCount: 1,
    reviewCount: 1,
    summary: { provisional_parent: 1 },
    topIssues: [],
    topAdvisories: [{
      name: "Batalla con padre regional",
      countries: ["ARG"],
      hierarchyLabel: "Conflicto regional de America",
      issues: ["provisional_parent"],
      severity: 1
    }]
  }
});
assert.ok(conflictAuditHtml.includes("Jerarquias provisionales"), "auditoria visual debe separar deuda editorial de errores");
assert.ok(conflictAuditHtml.includes("no guerras padre verificadas"), "auditoria debe explicar el alcance de agrupadores provisionales");
assert.ok(conflictAuditHtml.includes("Batalla con padre regional"), "auditoria debe listar casos provisionales accionables");

function createPanelInteractionEvent(selector, dataset = {}, textContent = "") {
  const trigger = { dataset, textContent };
  return {
    target: {
      closest(candidate) {
        return candidate === selector ? trigger : null;
      }
    }
  };
}

let openedCountry = null;
assert.equal(await countryPanel.handleInteraction(
  createPanelInteractionEvent("[data-open-country]", { openCountry: "ARG" }, "Argentina"),
  {
    openCountryByCode: (code, label) => {
      openedCountry = { code, label };
    }
  }
), true, "controlador diferido debe reconocer aperturas de pais");
assert.equal(openedCountry.code, "ARG", "listas de ficha deben abrir el codigo correcto");
assert.equal(openedCountry.label, "Argentina", "apertura de ficha debe conservar la etiqueta visible");

const timelineState = {};
let panelRenders = 0;
await countryPanel.handleInteraction(
  createPanelInteractionEvent("[data-timeline-century]", { timelineCentury: "XX" }),
  {
    getState: () => timelineState,
    rerenderCurrentPanel: () => { panelRenders += 1; }
  }
);
assert.equal(timelineState.timelineCentury, "XX", "filtros de timeline deben actualizar el estado compartido");
assert.equal(panelRenders, 1, "filtros de timeline deben refrescar la ficha");

const conflictState = { conflictVisibleLimit: 0 };
await countryPanel.handleInteraction(
  createPanelInteractionEvent("[data-conflict-load-more]"),
  {
    getState: () => conflictState,
    isMobileLayout: () => true,
    rerenderCurrentPanel() {}
  }
);
assert.equal(conflictState.conflictVisibleLimit, 16, "paginacion mobile de conflictos debe avanzar por una tanda controlada");

let savedFavorites = "";
const brokenStorage = {
  getItem: () => "{broken-json",
  setItem: (_key, value) => { savedFavorites = value; }
};
await countryPanel.handleInteraction(
  createPanelInteractionEvent("[data-country-favorite]", { countryFavorite: "ARG" }),
  {
    storage: brokenStorage,
    getCountriesData: () => ({ ARG: { name: "Argentina" } })
  }
);
assert.equal(JSON.parse(savedFavorites)[0], "ARG", "favoritos corruptos deben recuperarse sin bloquear la ficha");

const textWindow = await loadBrowserModule("app-text.js");
const textUi = textWindow.GeoRiskText;
const textElements = {
  "compare-title": { textContent: "" },
  "compare-empty": { textContent: "" },
  "map-search-input": { placeholder: "" },
  "map-search-button": { textContent: "" },
  "theme-select": { options: [{ value: "gdpPerCapita", textContent: "" }] },
  "quiz-mode": { options: Array.from({ length: 5 }, () => ({ textContent: "" })) },
  "news-topic-select": { options: Array.from({ length: 5 }, () => ({ textContent: "" })) },
  "semantic-helper": { textContent: "" },
  "help-modal": { hidden: true }
};
const textDocument = {
  activeElement: null,
  body: { classList: { contains: () => false } },
  getElementById: id => textElements[id] || null,
  querySelector: () => null,
  querySelectorAll: () => []
};
let themePickerRuns = 0;
assert.equal(textUi.applyStaticText({
  document: textDocument,
  currentLanguage: "en",
  translate: key => ({ compareTitle: "Comparer", compareHint: "Add countries" }[key] || key),
  renderThemePicker: () => { themePickerRuns += 1; },
  getNewsTopicLabel: value => value
}), true, "modulo de textos debe aceptar documentos parciales");
assert.equal(textElements["compare-title"].textContent, "Comparer", "titulo del comparador debe traducirse");
assert.equal(textElements["map-search-input"].placeholder, "Search country, conflict, region or organization", "buscador debe traducir placeholder");
assert.equal(textElements["theme-select"].options[0].textContent, "GDP per capita", "capas deben traducirse desde app-text");
assert.equal(themePickerRuns, 1, "traduccion debe refrescar selector visual de capas");
assert.equal(textUi.applyExtendedStaticText({ document: textDocument, currentLanguage: "en" }), true, "textos extendidos deben tolerar DOM parcial");
assert.equal(textElements["quiz-mode"].options[4].textContent, "Teacher", "modos nuevos del quiz deben traducirse");
assert.equal(textElements["news-topic-select"].options[4].textContent, "Diplomacy", "tema diplomacia debe traducirse");

const polishSource = await fs.readFile(path.join(projectRoot, "app-ui-polish.js"), "utf8");
assert.ok(polishSource.includes("TOOLTIP_MAP"), "ui polish debe centralizar tooltips");
assert.ok(polishSource.includes("trapFocus"), "ui polish debe exponer trap de foco");
assert.ok(!polishSource.includes("installKeyboardA11y"), "ui polish no debe duplicar el listener principal de foco");
assert.ok(polishSource.includes("applyCompactLabels"), "ui polish debe soportar controles compactos");
assert.ok(polishSource.includes("loadPolishStyles"), "ui polish debe cargar estilos visuales bajo demanda");
assert.ok(polishSource.includes("function showToast"), "ui polish debe exponer avisos accesibles para acciones");

const architecture = await fs.readFile(path.join(projectRoot, "ARCHITECTURE.md"), "utf8");
for (const token of [
  "app-store.js",
  "app-ui-polish.js",
  "app-map.js",
  "app-country-panel.js",
  "app-timeline-conflicts.js",
  "app-news-ui.js",
  "app-export-share.js",
  "data/countries/conflicts/*.json",
  "Naming Conventions"
]) {
  assert.ok(architecture.includes(token), `arquitectura debe documentar ${token}`);
}

const contributing = await fs.readFile(path.join(projectRoot, "CONTRIBUTING_INTERNAL.md"), "utf8");
assert.ok(contributing.includes("startup assets"), "guia interna debe mencionar presupuestos");
assert.ok(contributing.includes("UI / UX Rules"), "guia interna debe cubrir UX");
assert.ok(contributing.includes("Architecture Rules"), "guia interna debe cubrir arquitectura");

const indexHtml = await fs.readFile(path.join(projectRoot, "index.html"), "utf8");
const helpUi = await fs.readFile(path.join(projectRoot, "app-help-ui.js"), "utf8");
assert.ok(indexHtml.includes("app-store.js"), "shell debe cargar store central");
assert.ok(!indexHtml.includes("app-ui-polish.js"), "polish UI debe quedar fuera del shell inicial");
assert.ok(!indexHtml.includes("Alt+C"), "ayuda larga debe quedar fuera del shell inicial");
assert.ok(helpUi.includes("Alt+C"), "ayuda diferida debe documentar atajos de hubs");

const script = await fs.readFile(path.join(projectRoot, "script.js"), "utf8");
assert.ok(script.includes("appStore?.setState"), "runtime debe publicar estado al store central");
assert.ok(script.includes("uiPolish: `./app-ui-polish.js?v=${APP_VERSION}`"), "runtime debe declarar polish UI como modulo diferido versionado");
assert.ok(script.includes("uiPolish.init"), "runtime debe inicializar polish UI");
assert.ok(script.includes("function containModalKeyboardFocus"), "runtime principal debe contener foco modal");
assert.ok(!indexHtml.includes("style-polish.css"), "estilos de paneles no deben bloquear el mapa inicial");
assert.ok(script.includes("event.key.toLowerCase() === \"p\""), "runtime debe exponer atajo de presentacion");
assert.ok(script.includes("event.altKey && event.key.toLowerCase() === \"n\""), "runtime debe exponer atajo de noticias");

console.log("ui-architecture.test.js ok");
