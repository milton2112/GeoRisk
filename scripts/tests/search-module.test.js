import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import "./search-lifecycle.test.js";

const projectRoot = process.cwd();
const source = await fs.readFile(path.join(projectRoot, "app-search.js"), "utf8");
const context = { window: {} };
vm.runInNewContext(source, context);

const search = context.window.GeoRiskSearch;
assert.ok(search, "app-search debe exponer GeoRiskSearch");

const index = [
  {
    code: "ARG",
    name: "Argentina",
    continent: "America",
    aliases: ["Argentina", "Republica Argentina", "Buenos Aires", "Mercosur"],
    facets: ["Mercosur", "Cristianismo"]
  },
  {
    code: "IDN",
    name: "Indonesia",
    continent: "Asia",
    aliases: ["Indonesia", "Islam", "ASEAN"],
    facets: ["Islam", "ASEAN"]
  }
];

const aliases = search.buildAliasEntriesFromSearchIndex(index);
assert.ok(aliases.some(item => item.label === "Argentina" && item.value === "ARG"), "debe crear aliases desde el indice generado");

const suggestions = search.groupSuggestions(
  search.rankSuggestions([
    { label: "Argentina", type: "country", value: "ARG", subtitle: "America", aliases: ["Buenos Aires"] },
    { label: "Mercosur", type: "bloc", value: "Mercosur", subtitle: "Bloque" }
  ], "merco", { limit: 5 }),
  "es"
);
assert.equal(suggestions[0].type, "bloc", "debe rankear aliases cercanos");
assert.ok(suggestions[0].groupLabel, "debe agrupar sugerencias por tipo");

const exactCountryCollision = search.rankSuggestions([
  { label: "Estados Unidos", type: "origin", value: "Estados Unidos", subtitle: "Origen historico" },
  { label: "Estados Unidos", type: "country", value: "USA", subtitle: "Pais" },
  { label: "Estados Unidos", type: "unknown_future_type", value: "future", subtitle: "Otro" }
], "Estados Unidos", { limit: 5 });
assert.equal(exactCountryCollision[0].type, "country", "una coincidencia exacta de pais debe ganar ante origenes y tipos auxiliares");
assert.equal(exactCountryCollision.at(-1).type, "unknown_future_type", "tipos futuros desconocidos deben quedar al final, no antes que paises");
assert.equal(search.groupSuggestions([{ type: "origin" }], "es")[0].groupLabel, "Origenes historicos", "sugerencias no deben mostrar claves tecnicas de origen");
assert.equal(search.groupSuggestions([{ type: "metropole" }], "en")[0].groupLabel, "Former metropoles", "metropolis deben tener grupo legible en ingles");

const natural = search.parseNaturalQuery("paises de Asia con mas conflictos", {
  continents: [["asia", "Asia"]],
  religions: [["islam", "Islamismo"]],
  systems: [],
  organizations: [],
  blocs: [],
  rivals: []
});
assert.equal(natural.metric, "conflicts", "debe detectar ranking de conflictos");
assert.equal(natural.filters.continent, "Asia", "debe detectar continente");

const naturalOrganizations = search.parseNaturalQuery("paises con mas organizaciones", {
  continents: [],
  religions: [],
  systems: [],
  organizations: [],
  blocs: [],
  rivals: []
});
assert.equal(naturalOrganizations.metric, "organizations", "debe resolver rankings de organizaciones sin fallback duplicado");

for (const query of ["países con mayor PBI per cápita", "countries by GDP per capita"]) {
  assert.equal(search.parseNaturalQuery(query).metric, "gdpPerCapita");
}
assert.equal(search.parseNaturalQuery("países con mayor PBI").metric, "gdp");
assert.equal(search.parseNaturalQuery("países con más guerras activas").metric, "activeConflicts");
assert.equal(search.parseNaturalQuery("países con más guerras").metric, "conflicts");

const aliasContext = {
  countries: new Map([["argentina", "ARG"]]),
  countryNames: { ARG: { name: "Argentina" } },
  continents: new Map([["america del sur", "South America"]]),
  religions: new Map([["cristianismo", "Cristianismo"]]),
  religionDenominations: new Map([["catolicismo", "Catolicismo"]]),
  rivals: new Map([["argentina", "Argentina"]]),
  translateContinentName: value => value === "South America" ? "America del Sur" : value
};
const countryAliasResult = search.resolveAliasResult("Argentina", aliasContext);
assert.equal(countryAliasResult.label, "Argentina", "aliases exactos deben conservar el nombre publico");
assert.equal(countryAliasResult.type, "country", "aliases exactos deben priorizar paises");
assert.equal(countryAliasResult.value, "ARG", "aliases exactos deben conservar el codigo de pais");
const continentAliasResult = search.resolveAliasResult("America del Sur", aliasContext);
assert.equal(continentAliasResult.label, "America del Sur", "aliases de continente deben usar la traduccion visible");
assert.equal(continentAliasResult.type, "continent", "aliases de continente deben conservar su tipo");
assert.equal(continentAliasResult.value, "South America", "aliases de continente deben conservar el valor canonico");
assert.equal(
  search.resolveAliasResult("Argentina", aliasContext, { types: ["rival"] }).type,
  "rival",
  "resolucion por fases debe respetar los tipos permitidos"
);
assert.equal(search.resolveAliasResult("desconocido", aliasContext), null, "alias desconocidos no deben fabricar resultados");

const semanticContext = {
  continents: [["asia", "Asia"], ["america", "America"]],
  religions: [["islam", "Islam"], ["cristianismo", "Cristianismo"]],
  systems: [],
  organizations: [["otan", "OTAN"]],
  languages: [["espanol", "Espanol"]],
  blocs: [],
  metropoles: [],
  conflicts: [["guerra civil", "Guerra civil"]],
  periods: [],
  historyTypes: [],
  origins: [],
  rivals: []
};
const semanticReligion = search.parseSemanticFilters("paises islamicos de Asia con mas de 50 millones", semanticContext);
assert.equal(semanticReligion.continent, "Asia", "filtros semanticos deben resolver continente");
assert.equal(semanticReligion.religion, "Islam", "filtros semanticos deben resolver religion");
assert.equal(semanticReligion.minPopulation, 50000000, "filtros semanticos deben resolver poblacion minima");

for (const query of ["Países de Asia con más de 20 millones de población", "Countries in Asia with a population of more than 20 million"]) {
  assert.equal(search.parseNaturalQuery(query, semanticContext), null, "el umbral explícito debe conservarse en lugar de activar un ranking de población");
  const filters = search.parseSemanticFilters(query, semanticContext);
  assert.equal(filters.continent, "Asia");
  assert.equal(filters.minPopulation, 20000000);
}

const semanticContinentOnly = search.parseSemanticFilters("paises de Asia", semanticContext);
assert.equal(semanticContinentOnly.continent, "Asia", "una consulta simple por continente debe abrir el grupo de paises");

const semanticReligionOnly = search.parseSemanticFilters("paises islamicos", semanticContext);
assert.equal(semanticReligionOnly.religion, "Islam", "una consulta simple por religion debe abrir el grupo de paises");

const semanticSystem = search.parseSemanticFilters("monarquias constitucionales de Asia", semanticContext);
assert.equal(semanticSystem.system, "Monarquia constitucional", "debe reconocer sistemas politicos naturales");

const semanticHistory = search.parseSemanticFilters("paises de Asia del siglo XXI", semanticContext);
assert.equal(semanticHistory.period, "Siglo XXI", "debe reconocer periodos historicos");

const semanticConflict = search.parseSemanticFilters("paises de Asia en guerra civil", semanticContext);
assert.equal(semanticConflict.conflict, "Guerra civil", "debe reconocer conflictos desde aliases diferidos");

const numeric = search.parseSemanticFilters("Países de Asia con población mayor que 20 millones y PBI entre 100 y 500 mil millones", semanticContext);
assert.equal(numeric.continent, "Asia");
assert.equal(numeric.organization, "", "la palabra «que» no es la sigla UE");
assert.equal(numeric.numeric.length, 2);
const betweenFixtures = [
  [{ general: { population: 20e6 }, economy: { gdp: 400e9 } }, false],
  [{ general: { population: 25e6 }, economy: { gdp: 400e9 } }, true],
  [{ general: { population: 25e6 }, economy: { gdp: 500e9 } }, true],
  [{ general: { population: 25e6 }, economy: { gdp: 501e9 } }, false],
  [{ general: { population: 25e6 }, economy: { gdp: 0 } }, false]
];
for (const [country, expected] of betweenFixtures) assert.equal(search.matchesNumericFilters(country, numeric.numeric), expected);
const english = search.parseSemanticFilters("countries with GDP per capita less than 25000 and formation year equals 1945");
assert.equal(search.matchesNumericFilters({ economy: { gdpPerCapita: 20000 }, history: { year: 1945 } }, english.numeric), true);
assert.equal(search.matchesNumericFilters({ economy: {}, history: { year: 1945 } }, english.numeric), false);
const decimals = search.parseSemanticFilters("PBI mayor a 1,5 mil millones");
assert.equal(decimals.numeric[0].min, 1.5e9);
const inclusive = search.parseSemanticFilters("GDP >= 0 and GDP per capita at most 20000", semanticContext);
assert.equal(inclusive.numeric.length, 2);
assert.deepEqual(Array.from(inclusive.numeric, item => item.op), [">=", "<="]);
assert.equal(search.matchesNumericFilters({ economy: { gdp: 0, gdpPerCapita: 20000 } }, inclusive.numeric), true);
assert.equal(search.matchesNumericFilters({ economy: { gdpPerCapita: 20000 } }, inclusive.numeric), false);
assert.equal(search.matchesNumericFilters({ economy: { gdp: 0, gdpPerCapita: 20001 } }, inclusive.numeric), false);
const bce = search.parseSemanticFilters("Año de formación menor o igual que -1", semanticContext);
assert.equal(search.matchesNumericFilters({ history: { year: -1 } }, bce.numeric), true);
assert.equal(search.matchesNumericFilters({ history: { year: 0 } }, bce.numeric), false);

const recoveryContext = vm.createContext({ window: {}, console: { warn() {} } });
vm.runInContext(source, recoveryContext);
const recoverSearch = recoveryContext.window.GeoRiskSearch;
let conflictRequests = 0;
const recovery = { fetchResourceCached: async () => {
  if (++conflictRequests === 1) throw new Error("sin conexión");
  return [{ name: "Guerra de las Malvinas" }];
} };
const lookup = () => recoverSearch.findPublicConflictIndexEntry("Guerra de las Malvinas", recovery);
assert.deepEqual(await Promise.all([lookup(), lookup()]), [null, null]);
assert.equal(conflictRequests, 1, "las consultas simultáneas comparten el intento fallido");
assert.equal((await lookup()).name, "Guerra de las Malvinas", "la siguiente búsqueda explícita puede recuperar el índice");
assert.equal((await lookup()).name, "Guerra de las Malvinas");
assert.equal(conflictRequests, 2, "el éxito se reutiliza sin otra descarga");

const publicConflict = await search.findPublicConflictIndexEntry("Guerra de las Malvinas", {
  appVersion: "test",
  translateConflictName: value => value,
  fetchResourceCached: async (url, type) => {
    assert.ok(url.includes("data/conflicts_index.json"), "debe cargar indice publico de conflictos");
    assert.equal(type, "json", "debe pedir el indice como json");
    return [
      { name: "Guerra de las Malvinas", countries: ["ARG", "GBR", "FLK"] },
      { name: "Batalla de Khaz Oruzgan", countries: ["AUS", "USA"] }
    ];
  }
});
assert.deepEqual(publicConflict.countries, ["ARG", "GBR", "FLK"], "debe resolver paises desde conflicts_index bajo demanda");

const partialConflict = await search.findPublicConflictIndexEntry("Khaz Oruzgan", {
  appVersion: "test",
  translateConflictName: value => value,
  fetchResourceCached: async () => []
});
assert.equal(partialConflict.name, "Batalla de Khaz Oruzgan", "debe resolver un conflicto sin exigir que la consulta incluya 'batalla'");
assert.equal(
  await search.findPublicConflictIndexEntry("x", { fetchResourceCached: async () => [] }),
  null,
  "consultas demasiado cortas no deben cargar el indice diferido"
);

const runtime = await fs.readFile(path.join(projectRoot, "script.js"), "utf8");
const registerSource = runtime.slice(runtime.indexOf("function registerSuggestion("), runtime.indexOf("function getCountryLanguages("));
let normalizationCalls = 0;
const registration = {
  suggestionItems: [],
  normalizeText: value => {
    normalizationCalls += 1;
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
  }
};
vm.createContext(registration);
vm.runInContext(registerSource, registration);
for (let i = 0; i < 600; i += 1) registration.registerSuggestion(`Country ${i}`, "country", `C${i}`, "Country");
assert.equal(normalizationCalls, 600, "deduplicar debe reutilizar el texto normalizado, no procesar de nuevo todas las sugerencias");
registration.registerSuggestion("Espana", "country", "ESP", "Pais", ["Spain"]);
registration.registerSuggestion("ESPA\u00d1A", "country", "ESP", "Pais", ["Reino de Espana", "Spain", ""]);
assert.equal(registration.suggestionItems.length, 601, "equivalentes normalizados deben compartir sugerencia");
const spain = registration.suggestionItems.at(-1);
assert.deepEqual(Array.from(spain.normalizedAliases), ["spain", "reino de espana"], "duplicados deben agregar aliases nuevos sin repetir ni borrar los anteriores");
assert.equal(search.rankSuggestions([spain], "reino de espana", { limit: 5 })[0]?.value, "ESP", "el alias agregado debe ser buscable");
registration.registerSuggestion("Espana", "origin", "ESP", "Origen");
registration.registerSuggestion("Espana", "country", "OTHER", "Otro");
assert.equal(registration.suggestionItems.length, 603, "tipos y valores distintos no deben fusionarse");
registration.suggestionItems.length = 0;
registration.registerSuggestion("Espana", "country", "ESP", "Pais");
assert.equal(registration.suggestionItems.length, 1, "reconstruir el indice no debe conservar claves de elementos borrados");

const accents = [
  {type:"country",label:"África",aliases:["Río Azul"]},
  {type:"country",label:"Río",subtitle:"Azul"},
  {type:"country",label:"Río Azul",normalizedAliases:["africa"]}
];
assert.deepEqual(Array.from(search.rankSuggestions(accents," RÍO   azúl! "), item=>item.score),[0,0,6]);
assert.equal(search.rankSuggestions(accents,"...").length,0);
assert.equal(search.rankSuggestions(accents,"África")[0].label,"África");
assert.equal(search.rankSuggestions(Array(12).fill(accents[0]),"rio",{isMobile:true}).length,6);
console.log("search-module.test.js ok");
