export function periodBounds(unit, value, endValue) {
  if (!value && value !== 0) return null;
  const number = Number(value);
  if (!Number.isInteger(number) || !number || Math.abs(number) > 9999) return null;
  if (unit === "range") {
    const end = Number(endValue);
    return Number.isInteger(end) && end !== 0 && end >= number && end <= 9999 ? [number, end] : null;
  }
  if (unit === "century") {
    if (Math.abs(number) > 100) return null;
    return number < 0 ? [Math.max(-9999, number * 100), (number + 1) * 100 - 1] :
      [(number - 1) * 100 + 1, Math.min(9999, number * 100)];
  }
  if (unit === "decade") {
    const start = Math.floor(number / 10) * 10;
    return [Math.max(-9999, start || 1), start + 9];
  }
  return [number, number];
}

function validDatePoint(point) {
  if (!Number.isInteger(point?.year) || !point.year || Math.abs(point.year) > 9999) return false;
  if (point.approximate !== undefined && typeof point.approximate !== "boolean") return false;
  if (point.month === undefined) return point.day === undefined;
  if (!Number.isInteger(point.month) || point.month < 1 || point.month > 12) return false;
  if (point.day === undefined) return true;
  const year = point.year < 0 ? point.year + 1 : point.year;
  const date = new Date(0);
  date.setUTCFullYear(year, point.month - 1, point.day);
  return Number.isInteger(point.day) && point.day >= 1 && point.day <= 31 && date.getUTCMonth() === point.month - 1;
}

export function validAtlasDate(date) {
  if (!date) return false;
  if (date.kind === "unknown") return date.start === undefined && date.end === undefined;
  if (!validDatePoint(date.start)) return false;
  if (date.kind === "point") return date.end === undefined;
  if (!["interval", "process", "disputed"].includes(date.kind) || !validDatePoint(date.end)) return false;
  const order = (p, end) => p.year * 10000 + (p.month ?? (end ? 12 : 1)) * 100 + (p.day ?? (end ? 31 : 1));
  return order(date.start, false) <= order(date.end, true);
}

const legacyReference = (country, year, title) => JSON.stringify([country, year, title]);

export function buildAtlasEvents(rows, curated = [], language = "es") {
  const events = new Map();
  const enriched = new Map(curated.filter(event => event.legacy).map(event => [JSON.stringify(event.legacy), event.id]));
  const originals = new Map();
  for (const row of rows) {
    if (typeof row?.title !== "string" || !row.title.trim() || typeof row.country !== "string" || !row.country) continue;
    const year = Number.isInteger(row.year) && row.year ? row.year : null;
    const endYear = year && Number.isInteger(row.endYear) && row.endYear >= year ? row.endYear : year;
    const category = row.source === "military.conflicts" ? "conflict" : row.source === "history" ? "formation" : "event";
    const key = JSON.stringify([year, endYear, row.title, row.type, category, category === "conflict" ? "" : row.country]);
    if (!events.has(key)) events.set(key, { ...row, year, endYear, category, countries: [] });
    const event = events.get(key);
    if (!event.countries.includes(row.country)) event.countries.push(row.country);
    if (category !== "conflict" && enriched.size) {
      const id = enriched.get(legacyReference(row.country, year, row.title));
      if (id) originals.set(id, key);
    }
  }
  for (const event of curated) {
    if (!validAtlasDate(event.date)) continue;
    const originalKey = originals.get(event.id);
    const original = events.get(originalKey);
    const year = event.date.start?.year ?? null;
    if (original) events.delete(originalKey);
    events.set(event.id, { ...original, ...event, title: event.title[language] || event.title.es,
      year, endYear: event.date.end?.year ?? year, category: original?.category ?? "event" });
  }
  const startKey = event => event.year === null ? Infinity :
    event.year * 10000 + (event.date?.start?.month ?? 0) * 100 + (event.date?.start?.day ?? 0);
  return Array.from(events.values()).sort((a, b) => startKey(a) - startKey(b) || a.endYear - b.endYear);
}

function overlaps(event, bounds) {
  return Number.isInteger(event.year) && event.year !== 0 && event.year <= bounds[1] && event.endYear >= bounds[0];
}

export function filterAtlasEvents(events, countries, { bounds, continent, country, category }) {
  return events.filter(event => (!bounds || overlaps(event, bounds)) &&
    (!category || event.category === category) && (!continent && !country || event.countries.some(code =>
      (!country || country === code) && (!continent || countries[code]?.continent === continent))));
}

export function compareAtlasPeriods(events, first, second) {
  const groups = { first: [], second: [], both: [] };
  for (const event of events) {
    const inFirst = overlaps(event, first);
    const inSecond = overlaps(event, second);
    if (inFirst || inSecond) groups[inFirst && inSecond ? "both" : inFirst ? "first" : "second"].push(event);
  }
  return groups;
}

export function shiftAtlasPeriod(unit, value, direction) {
  if (!["year", "decade", "century"].includes(unit) || !periodBounds(unit, value) || ![-1, 1].includes(direction)) return null;
  const number = Number(value);
  const step = unit === "decade" ? 10 : 1;
  const next = unit === "decade" ? Math.floor(number / 10) * 10 + step * direction : number + direction;
  const result = next || (unit === "decade" || direction === 1 ? 1 : -1);
  return periodBounds(unit, result) ? result : null;
}

const independenceStops = [
  [1775, "Batalla de Bunker Hill", "conflict"],
  [1776, "Declaración de Independencia", "event"],
  [1783, "Acción naval del Alliance y el Sybil (10 de marzo de 1783)", "conflict"]
];

export function atlanticIndependenceEvents(events) {
  const stops = independenceStops.flatMap(([year, title, category]) => {
    const event = events.find(item => item.year === year && item.title === title &&
      item.category === category && item.countries.includes("USA"));
    return event ? [event] : [];
  });
  const treaty = events.find(event => event.id === "treaty-paris-1783");
  if (treaty) stops.push(treaty);
  return stops;
}

const normalizeHistoricalName = value => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const historyId = value => typeof value === "string" && /^[a-z][a-z0-9-]{0,79}$/.test(value);
const nonempty = value => typeof value === "string" && Boolean(value.trim());
const bilingual = value => nonempty(value?.es) && nonempty(value?.en);
const items = (list, valid) => Array.isArray(list) && list.every(valid);
const countryCode = value => typeof value === "string" && /^[A-Z]{3}$/.test(value);

export function validHistoryCatalogue(value) {
  if (!value?.sources || typeof value.sources !== "object" || Array.isArray(value.sources)) return false;
  const sourceIds = Object.keys(value.sources);
  if (!sourceIds.every(id => historyId(id) && nonempty(value.sources[id]?.label) && typeof value.sources[id].url === "string")) return false;
  const hasSources = refs => items(refs, id => Object.hasOwn(value.sources, id)) && refs.length > 0;
  if (!items(value.entities, entity => historyId(entity?.id) && bilingual(entity.name) &&
    items(entity.aliases, nonempty) && ["state", "viceroyalty", "provinces"].includes(entity.type))) return false;
  const entityIds = new Set(value.entities.map(entity => entity.id));
  if (entityIds.size !== value.entities.length || !items(value.events, event => historyId(event?.id) && bilingual(event.title) &&
    bilingual(event.context) && bilingual(event.place) && validAtlasDate(event.date) && hasSources(event.sources) &&
    items(event.entities, id => entityIds.has(id)) && items(event.countries, countryCode) &&
    (event.legacy === undefined || Array.isArray(event.legacy) && event.legacy.length === 3 &&
      countryCode(event.legacy[0]) && Number.isInteger(event.legacy[1]) && nonempty(event.legacy[2])))) return false;
  const eventIds = new Set(value.events.map(event => event.id));
  if (eventIds.size !== value.events.length || !items(value.routes, route => historyId(route?.id) && bilingual(route.title) &&
    bilingual(route.intro) && bilingual(route.consequences) && hasSources(route.sources) &&
    items(route.events, id => eventIds.has(id)) && route.events.length > 0)) return false;
  return new Set(value.routes.map(route => route.id)).size === value.routes.length;
}

export function validHistoryEntity(value, id, catalogue) {
  if (value?.id !== id || !validAtlasDate(value.period) || !bilingual(value.summary) || !bilingual(value.limits)) return false;
  const source = ref => typeof ref === "string" && Object.hasOwn(catalogue.sources, ref);
  const relation = entry => entry && source(entry.source) && ["legal", "accession", "political"].includes(entry.kind) &&
    (entry.entity ? entry.entity !== id && catalogue.entities.some(entity => entity.id === entry.entity) && !entry.country : countryCode(entry.country));
  const modernLink = (entry, kind) => entry?.kind === kind && countryCode(entry.country) && source(entry.source);
  return items(value.sources, source) && value.sources.length > 0 && items(value.predecessors, relation) &&
    items(value.successors, relation) && items(value.territories, entry => modernLink(entry, "geographic")) &&
    items(value.affiliations ?? [], entry => modernLink(entry, "official-name")) &&
    items(value.occupations ?? [], entry => entry?.kind === "occupation" && bilingual(entry.name) && source(entry.source));
}

export function searchHistoricalEntities(entities, query) {
  const terms = normalizeHistoricalName(query).split(/\s+/).filter(Boolean);
  return entities.filter(entity => [entity.name.es, entity.name.en, ...entity.aliases].some(name => {
    const normalized = normalizeHistoricalName(name);
    return terms.every(term => normalized.includes(term));
  }));
}

export function atlasResearchReference(event) {
  return {
    kind: event.category === "conflict" ? "conflict" : "event",
    id: event.id || JSON.stringify([event.year, event.endYear, event.title, event.category,
      event.category === "conflict" ? null : event.countries[0]]),
    label: event.title.slice(0, 200)
  };
}

export function mountHistoryAtlas(root, rows, options) {
  const { countries, escapeHtml: text, year, continentLabel, language, openCountry, openConflict, highlight, canHighlight,
      catalogue, loadEntity, retryCatalogue, safeUrl, initialCountry, reference, saveReference, filters, saveFilters, shareFilters } = options;
  const en = language === "en";
  const label = (es, english) => en ? english : es;
  const localized = value => value?.[en ? "en" : "es"] || value?.es || "";
  const entityTypes = { state: label("Estado histórico", "Historical state"), viceroyalty: label("Virreinato", "Viceroyalty"),
    provinces: label("Organización política", "Political organization") };
  const relationTypes = { legal: label("Sucesión de Estados", "State succession"), political: label("Transición política", "Political transition"),
    accession: label("Incorporación jurídica", "Legal accession"), geographic: label("Referencia geográfica", "Geographic reference"),
    occupation: label("Ocupación territorial", "Territorial occupation"), "official-name": label("Denominación oficial", "Official name") };
  const categories = { conflict: label("Conflictos", "Conflicts"), formation: label("Formación política", "State formation"), event: label("Otros acontecimientos", "Other events") };
  const events = buildAtlasEvents(rows, catalogue?.events, language);
  const entities = new Map((catalogue?.entities ?? []).map(entity => [entity.id, entity]));
  const curated = new Map(events.filter(event => event.id).map(event => [event.id, event]));
  const routes = new Map((catalogue?.routes ?? []).map(route => [route.id, route]));
  const countryCodes = new Set(events.flatMap(event => event.countries));
  const countryName = code => countries[code]?.name || code;
  const entries = Array.from(countryCodes).filter(code => Object.hasOwn(countries, code))
    .sort((a, b) => countryName(a).localeCompare(countryName(b), language));
  const continents = [...new Set(entries.map(code => countries[code].continent).filter(Boolean))];
  const option = (value, name) => `<option value="${text(value)}">${text(name)}</option>`;
  const units = option("year", label("Año", "Year")) + option("decade", label("Década", "Decade")) +
    option("century", label("Siglo", "Century")) + option("range", label("Rango de años", "Year range"));
  const yearInput = name => `<input name="${name}" type="number" min="-9999" max="9999" step="1">`;
  const periodLabels = { first: label("Solo A", "Only A"), second: label("Solo B", "Only B"), both: label("En ambos", "In both") };
  root.innerHTML = `
    ${options.evolution ? `<button type="button" class="panel-action-button" data-evolution>${label("Evolución de Estados y territorios","States and territories over time")}</button>` : ""}
    <p>${label("Las fichas y el mapa usan referencias geográficas actuales. Las fechas conservan la precisión del índice.", "Country links and the map use modern geographic references. Dates retain the precision of the index.")}</p>
    ${catalogue ? `<details data-atlas-entities>
      <summary>${label("Buscar entidades históricas", "Search historical entities")}</summary>
      <form data-atlas-entity-search>
        <label>${label("Nombre o alias", "Name or alias")} <input name="entityQuery" type="search" maxlength="120"></label>
        <button type="submit" class="panel-action-button">${label("Buscar", "Search")}</button>
      </form>
      <div data-atlas-entity-results></div>
    </details>` : retryCatalogue ? `<p>${label("El catálogo de entidades y los recorridos nuevos no están disponibles.", "The entity catalogue and new routes are unavailable.")}
      <button type="button" class="panel-action-button" data-atlas-retry>${label("Reintentar", "Retry")}</button></p>` : ""}
    <form class="history-atlas-filters">
      <label>${label("Período A", "Period A")} <select name="unit">${units}</select></label>
      <label>${label("Valor del período", "Period value")} <input name="period" type="number" min="-9999" max="9999" step="1" placeholder="1900" aria-describedby="atlas-period-help"></label>
      <div>
        <button class="panel-action-button" type="button" data-atlas-shift="-1" disabled>${label("Período A anterior", "Previous period A")}</button>
        <button class="panel-action-button" type="button" data-atlas-shift="1" disabled>${label("Período A siguiente", "Next period A")}</button>
      </div>
      <label data-atlas-end hidden>${label("Año final A", "End year A")} ${yearInput("end")}</label>
      <label><input name="compare" type="checkbox"> ${label("Comparar dos períodos", "Compare two periods")}</label>
      <div data-atlas-second hidden>
        <label>${label("Período B", "Period B")} <select name="unitB">${units}</select></label>
        <label>${label("Valor del período B", "Period B value")} ${yearInput("periodB")}</label>
        <label data-atlas-end-b hidden>${label("Año final B", "End year B")} ${yearInput("endB")}</label>
      </div>
      <small id="atlas-period-help">${label("Ejemplos: año 1783, década 1940, siglo 19. Para a. C., usá números negativos. Dejá vacío para ver todas las fechas.", "Examples: year 1783, decade 1940, century 19. Use negative numbers for BCE. Leave blank for all dates.")}</small>
      <label>${label("Continente actual", "Modern continent")} <select name="continent">${option("", label("Todos", "All"))}${continents.map(value => option(value, continentLabel(value))).join("")}</select></label>
      <label>${label("País o territorio actual", "Modern country or territory")} <select name="country">${option("", label("Todos", "All"))}${entries.map(code => option(code, countryName(code))).join("")}</select></label>
      <label>${label("Tipo", "Type")} <select name="category">${option("", label("Todos", "All"))}${Object.entries(categories).map(([key, name]) => option(key, name)).join("")}</select></label>
      <label>${label("Recorrido histórico", "Historical route")} <select name="route">
        ${option("", label("Catálogo completo", "Full catalogue"))}
        ${option("independence", label("Independencia de Estados Unidos · 1775–1783", "United States independence · 1775–1783"))}
        ${Array.from(routes.values(), route => option(route.id, localized(route.title))).join("")}
      </select></label>
      <button class="panel-action-button" type="submit">${label("Aplicar filtros", "Apply filters")}</button>
      ${saveFilters ? '<button type="button" class="panel-action-button" data-atlas-save-filters></button>' : ""}
      ${shareFilters ? `<button type="button" class="panel-action-button" data-atlas-share-filters>${label("Compartir contexto", "Share context")}</button>` : ""}
    </form>
    <section data-atlas-route-context hidden></section>
    <div data-atlas-coverage hidden></div>
    <label data-atlas-group-control hidden>${label("Acontecimientos a consultar", "Events to browse")}
      <select data-atlas-period-group>${Object.entries(periodLabels).map(([key, name]) => option(key, name)).join("")}</select>
    </label>
    <p data-atlas-status role="status"></p>
    <div data-atlas-results></div>`;
  const form = root.querySelector(".history-atlas-filters");
  const status = root.querySelector("[data-atlas-status]");
  const results = root.querySelector("[data-atlas-results]");
  const coverage = root.querySelector("[data-atlas-coverage]");
  const routeContext = root.querySelector("[data-atlas-route-context]");
  const entityPanel = root.querySelector("[data-atlas-entities]");
  const entityForm = root.querySelector("[data-atlas-entity-search]");
  const entityResults = root.querySelector("[data-atlas-entity-results]");
  root.querySelector("[data-atlas-retry]")?.addEventListener("click", retryCatalogue);
  const shifts = Array.from(root.querySelectorAll("[data-atlas-shift]"));
  let independenceEvents;
  const periodGroup = root.querySelector("[data-atlas-period-group]");
  const pageSize = 20;
  let filtered = events;
  let page = 0;
  let selected = null;
  let comparison = null;
  let applied;
  let entityRequest = 0;
  let lastEntity = "";
  let entityReturn = null;
  let eventReturn = null;
  root.querySelector("[data-evolution]")?.addEventListener("click",()=>options.evolution({query:initialCountry||""}));
  let monthFormatter;
  const point = date => {
    let value = year(date.year);
    if (date.month) {
      monthFormatter ??= new Intl.DateTimeFormat(en ? "en" : "es", { month: "long", timeZone: "UTC" });
      const month = monthFormatter.format(new Date(Date.UTC(2000, date.month - 1, 1)));
      value = en ? `${month}${date.day ? ` ${date.day},` : ""} ${value}` :
        `${date.day ? `${date.day} de ` : ""}${month} de ${value}`;
    }
    return date.approximate ? `c. ${value}` : value;
  };
  const dates = event => {
    if (event.year === null || event.date?.kind === "unknown") return label("Fecha desconocida", "Unknown date");
    if (event.date) {
      const { start, end, kind } = event.date;
      if (!end) return point(start);
      return kind === "disputed" ? `${point(start)} / ${point(end)} · ${label("Fecha disputada", "Disputed date")}` :
        `${point(start)} – ${point(end)}`;
    }
    return event.year === event.endYear ? year(event.year) : `${year(event.year)} – ${year(event.endYear)}`;
  };
  const button = (action, value, title, disabled = false) => `<button type="button" class="panel-action-button" data-atlas-${action}="${text(String(value))}"${disabled ? " disabled" : ""}>${text(title)}</button>`;
  const sourceLink = id => {
    const source = Object.hasOwn(catalogue?.sources ?? {}, id) ? catalogue.sources[id] : null;
    if (!source) return "";
    const href = source.url?.startsWith("https://") ? safeUrl(source.url) : "";
    return href ? `<a href="${text(href)}" target="_blank" rel="noopener noreferrer">${text(source.label)}</a>` : text(source.label);
  };
  const sourceList = ids => ids?.length ? `<ul>${ids.map(id => `<li>${sourceLink(id)}</li>`).join("")}</ul>` : "";
  const entityButton = id => entities.has(id) ? button("entity", id, localized(entities.get(id).name)) : "";
  const section = (heading, content) => content ? `<section><h4>${text(heading)}</h4>${content}</section>` : "";
  const linkedEvents = new Map();
  for (const event of curated.values()) {
    for (const id of event.entities) {
      if (!linkedEvents.has(id)) linkedEvents.set(id, []);
      linkedEvents.get(id).push(event);
    }
  }
  const precision = event => {
    if (event.year === null) return label("Fecha desconocida. El registro no se incluye en los filtros por período.", "Unknown date. Period filters exclude this record.");
    if (event.date?.kind === "process") return label("Proceso prolongado. El intervalo indica los hitos cubiertos por la ficha.", "Extended process. The span marks the milestones covered by this record.");
    if (event.date?.kind === "disputed") return label("La fecha es disputada. Los filtros usan el rango entre las alternativas registradas.", "The date is disputed. Filters use the range between the recorded alternatives.");
    if (event.date) return "";
    return event.year < event.endYear ? label("Inicio y fin registrados por año.", "Start and end recorded by year.") :
      label("El índice muestra un solo año. La duración y la precisión pueden requerir consultar la fuente.", "The index shows one year. Consult the source for duration and date precision.");
  };
  const dateKind = event => {
    const kind = event.date?.kind;
    if (event.year === null || kind === "unknown") return label("Sin fecha", "Undated");
    if (kind === "disputed") return label("Disputada", "Disputed");
    if (event.date?.start?.approximate || event.date?.end?.approximate) return label("Aproximada", "Approximate");
    if (kind === "process") return label("Proceso", "Process");
    return kind === "interval" || event.year < event.endYear ? label("Intervalo", "Span") : label("Puntual", "Single date");
  };

  function renderPage() {
    const start = page * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    selected = null;
    eventReturn = null;
    status.textContent = filtered.length ? `${start + 1}–${start + visible.length} / ${filtered.length}` : label("No hay acontecimientos para estos filtros. Probá otro período o quitá un filtro.", "No events match. Try another period or remove a filter.");
    results.innerHTML = visible.length ? `<ol class="history-atlas-events" start="${start + 1}">${visible.map((event, index) => `<li><span>${text(dates(event))}</span>
      <small class="tool-date-kind">${text(dateKind(event))}</small>
      ${button("event", start + index, event.title)}</li>`).join("")}</ol>
      ${button("page", page - 1, label("Anterior", "Previous"), page === 0)} ${button("page", page + 1, label("Siguiente", "Next"), start + pageSize >= filtered.length)}` : "";
  }

  function syncPeriodFields() {
    const fields = form.elements;
    root.querySelector("[data-atlas-end]").hidden = fields.unit.value !== "range";
    root.querySelector("[data-atlas-second]").hidden = !fields.compare.checked;
    root.querySelector("[data-atlas-end-b]").hidden = fields.unitB.value !== "range";
    fields.end.disabled = fields.unit.value !== "range";
    fields.unitB.disabled = fields.periodB.disabled = !fields.compare.checked;
    fields.endB.disabled = !fields.compare.checked || fields.unitB.value !== "range";
    for (const control of shifts) {
      control.disabled = shiftAtlasPeriod(fields.unit.value, fields.period.value, Number(control.dataset.atlasShift)) === null;
    }
  }

  form.addEventListener("change", syncPeriodFields);
  form.elements.period.addEventListener("input", syncPeriodFields);
  for (const control of shifts) control.addEventListener("click", () => {
    const fields = form.elements;
    const next = shiftAtlasPeriod(fields.unit.value, fields.period.value, Number(control.dataset.atlasShift));
    if (next === null) return;
    fields.period.value = String(next);
    syncPeriodFields();
    form.requestSubmit();
  });
  syncPeriodFields();
  periodGroup.addEventListener("change", () => {
    if (!comparison) return;
    filtered = comparison[periodGroup.value];
    page = 0;
    renderPage();
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    const fields = form.elements;
    const unit = fields.unit.value;
    const period = fields.period.value;
    const compare = fields.compare.checked;
    const bounds = periodBounds(unit, period, fields.end.value);
    const second = compare ? periodBounds(fields.unitB.value, fields.periodB.value, fields.endB.value) : null;
    if ((period || compare || unit === "range") && !bounds || compare && !second) {
      status.textContent = label("Ingresá períodos válidos sin año cero. El fin de un rango debe ser igual o posterior al inicio.", "Enter valid periods with no year zero. A range must end on or after its start.");
      (bounds ? fields.periodB : fields.period).focus();
      return;
    }
    applied = { kind: "atlas", first: bounds ? { unit, start: Number(period), end: unit === "range" ? Number(fields.end.value) : null } : null,
      second: second ? { unit: fields.unitB.value, start: Number(fields.periodB.value), end: fields.unitB.value === "range" ? Number(fields.endB.value) : null } : null,
      continent: fields.continent.value, country: fields.country.value, category: fields.category.value, route: fields.route.value };
    const independence = fields.route.value === "independence";
    const route = routes.get(fields.route.value);
    if (independence && !independenceEvents) independenceEvents = atlanticIndependenceEvents(events);
    routeContext.hidden = !independence && !route;
    if (independence) routeContext.innerHTML = `
      <h3>${label("Independencia de Estados Unidos · 1775–1783", "United States independence · 1775–1783")}</h3>
      <p>${label(
        "El recorrido conecta los combates de las colonias británicas de Norteamérica, la declaración de las trece colonias, una acción naval frente a Florida y el reconocimiento británico de la independencia en el Tratado de París de 1783.",
        "The route connects fighting in British North America, the declaration by the thirteen colonies, a naval action off Florida and British recognition of independence in the 1783 Treaty of Paris."
      )}</p>
      <ul>
        <li><a href="https://www.nps.gov/bost/learn/historyculture/bhm.htm" target="_blank" rel="noopener noreferrer">Bunker Hill · National Park Service</a></li>
        <li><a href="https://www.archives.gov/historical-docs/declaration" target="_blank" rel="noopener noreferrer">${label("Declaración de Independencia", "Declaration of Independence")} · National Archives</a></li>
        <li><a href="https://www.archives.gov/milestone-documents/treaty-of-paris" target="_blank" rel="noopener noreferrer">${label("Tratado de París", "Treaty of Paris")} · National Archives</a></li>
      </ul>`;
    const routeEvents = route ? route.events.map(id => curated.get(id)).filter(Boolean) : null;
    if (route) {
      const ids = new Set(routeEvents.flatMap(event => event.entities));
      const places = new Set(routeEvents.map(event => localized(event.place)));
      routeContext.innerHTML = `<h3>${text(localized(route.title))}</h3>
        <p>${text(localized(route.intro))}</p><p>${text(localized(route.consequences))}</p>
        <p>${label("Lugares", "Places")} · ${text([...places].join(" · "))}</p>
        <p>${Array.from(ids, entityButton).join(" ")}</p>${sourceList(route.sources)}`;
    }
    filtered = filterAtlasEvents(independence ? independenceEvents : routeEvents ?? events, countries, { bounds: compare ? null : bounds, continent: fields.continent.value,
      country: fields.country.value, category: fields.category.value });
    coverage.hidden = periodGroup.parentElement.hidden = !compare;
    comparison = compare ? compareAtlasPeriods(filtered, bounds, second) : null;
    if (comparison) {
      const { first, second: onlySecond, both } = comparison;
      coverage.innerHTML = `<p>A · ${text(year(bounds[0]))} – ${text(year(bounds[1]))} · ${first.length + both.length} /
        B · ${text(year(second[0]))} – ${text(year(second[1]))} · ${onlySecond.length + both.length}</p>
        <p>${periodLabels.first} ${first.length} · ${periodLabels.second} ${onlySecond.length} · ${periodLabels.both} ${both.length}</p>
        <p>${label("Cada acontecimiento cuenta una vez por período cuando su intervalo lo toca. Las cifras describen la cobertura del catálogo.", "Each event counts once per period whose bounds it overlaps. Counts describe catalogue coverage.")}</p>`;
      periodGroup.value = first.length ? "first" : onlySecond.length ? "second" : "both";
      filtered = comparison[periodGroup.value];
    } else {
      coverage.textContent = "";
    }
    page = 0;
    renderPage();
  });

  function renderEvent(event, index, returnTo = null) {
    if (!event) return;
    selected = event;
    eventReturn = returnTo;
    if (index >= 0) page = Math.floor(index / pageSize);
    const linked = event.countries.filter(code => Object.hasOwn(countries, code));
    const source = event.category === "conflict" ? label("Índice de conflictos de GeoRisk", "GeoRisk conflict index") :
      label("Cronología de la ficha de GeoRisk", "GeoRisk country timeline");
    const precisionNote = precision(event);
    results.innerHTML = `<article><h3 tabindex="-1">${text(event.title)}</h3>
      <p>${text(dates(event))} · ${text(event.type || categories[event.category])}</p>
      ${precisionNote ? `<p>${text(precisionNote)}</p>` : ""}
      ${event.id ? `<p>${text(localized(event.place))} · ${text(localized(event.context))}</p>
        <p>${event.entities.map(entityButton).join(" ")}</p>${sourceList(event.sources)}` :
        `<p>${text(source)} (${text(event.source)}). ${label("El índice solo aporta años y asociaciones de catálogo. Estas referencias no establecen fronteras ni bandos históricos.", "The index provides years and catalogue links. These references do not establish historic borders or belligerents.")}</p>`}
      ${linked.map(code => button("country", code, countryName(code))).join(" ")}
      ${linked.some(canHighlight) ? button("map", "", label("Destacar en el mapa actual", "Highlight on modern map")) : ""}
      ${event.category === "conflict" ? button("conflict", "", label("Abrir ficha y fuentes del conflicto", "Open conflict record and sources")) : ""}
      ${saveReference ? button("save-event", "", label("Guardar en investigación", "Save to research")) : ""}
      <p>${index >= 0 && !returnTo ? button("event", index - 1, label("Acontecimiento anterior", "Previous event"), index === 0) +
        button("event", index + 1, label("Acontecimiento siguiente", "Next event"), index + 1 >= filtered.length) : ""}
        ${button("back", index, returnTo ? label("Volver a la entidad", "Back to entity") : label("Volver a la cronología", "Back to timeline"))}</p></article>`;
    results.querySelector("h3").focus();
  }

  function renderEntitySearch(focusId = "") {
    entityRequest++;
    lastEntity = "";
    const found = searchHistoricalEntities([...entities.values()], entityForm.elements.entityQuery.value);
    entityResults.innerHTML = `<p role="status">${found.length ? text(`${found.length} ${label("entidades", "entities")}`) :
      label("No hay entidades para esa búsqueda.", "No entities match that search.")}</p>
      ${found.length ? `<ul>${found.map(entity => `<li>${entityButton(entity.id)} · ${text(entityTypes[entity.type])}</li>`).join("")}</ul>` : ""}`;
    if (focusId) Array.from(entityResults.querySelectorAll("[data-atlas-entity]"))
      .find(control => control.dataset.atlasEntity === focusId)?.focus();
  }

  function relations(entries = []) {
    return entries.length ? `<ul>${entries.map(entry => `<li>${text(relationTypes[entry.kind])} ·
      ${entry.entity ? entityButton(entry.entity) : entry.country ? button("country", entry.country, countryName(entry.country)) : text(localized(entry.name))}
      · ${sourceLink(entry.source)}</li>`).join("")}</ul>` : "";
  }

  async function showEntity(id, trigger) {
    const entity = entities.get(id);
    if (!entity) return;
    if (trigger && !entityResults.contains(trigger)) entityReturn = trigger;
    lastEntity = id;
    const request = ++entityRequest;
    entityPanel.open = true;
    entityResults.innerHTML = `<p tabindex="-1" role="status">${label("Cargando ficha histórica…", "Loading historical profile…")}</p>`;
    entityResults.firstElementChild.focus();
    const back = button("entity-back", "", label("Volver a la búsqueda", "Back to search"));
    try {
      const detail = await loadEntity(id);
      if (request !== entityRequest || !root.isConnected) return;
      const period = { date: detail.period, year: detail.period.start?.year ?? null };
      const related = linkedEvents.get(id) ?? [];
      entityResults.innerHTML = `<article>
        <h3 tabindex="-1">${text(localized(entity.name))}</h3>
        <p>${text(entityTypes[entity.type])} · ${text(dates(period))}</p>
        <p>${text(localized(detail.summary))}</p>
        <p>${text(localized(detail.limits))}</p>
        ${section(label("Denominaciones alternativas", "Alternative names"), `<p>${text(entity.aliases.join(" · "))}</p>`)}
        ${section(label("Predecesoras", "Predecessors"), relations(detail.predecessors))}
        ${section(label("Sucesoras o incorporación", "Successors or accession"), relations(detail.successors))}
        ${section(label("Países actuales relacionados", "Related modern countries"), relations(detail.territories))}
        ${section(label("Denominaciones vigentes", "Current official names"), relations(detail.affiliations))}
        ${section(label("Contexto de ocupación", "Occupation context"), relations(detail.occupations))}
        ${section(label("Acontecimientos relacionados", "Related events"), `<ul>${related.map(event =>
          `<li>${button("related-event", event.id, event.title)}</li>`).join("")}</ul>`)}
        ${section(label("Fuentes", "Sources"), sourceList(detail.sources))}
        ${saveReference ? button("save-entity", entity.id, label("Guardar en investigación", "Save to research")) : ""}
        ${back}</article>`;
      if (entityPanel.open && document.activeElement === document.body) entityResults.querySelector("h3").focus();
    } catch {
      if (request !== entityRequest || !root.isConnected) return;
      entityResults.innerHTML = `<p role="status">${label("No se pudo cargar la ficha histórica.", "The historical profile could not load.")}</p>
        ${button("entity", id, label("Reintentar", "Retry"))} ${back}`;
      if (entityPanel.open && document.activeElement === document.body) entityResults.querySelector("button").focus();
    }
  }
  entityForm?.addEventListener("submit", event => {
    event.preventDefault();
    entityReturn = null;
    renderEntitySearch();
  });

  root.addEventListener("click", event => {
    const trigger = event.target.closest("button");
    if (!trigger) return;
    const data = trigger.dataset;
    if (data.atlasSaveEntity && entities.has(data.atlasSaveEntity)) {
      const item = entities.get(data.atlasSaveEntity);
      saveReference?.({ kind: "entity", id: item.id, label: localized(item.name) });
    } else if (selected && data.atlasSaveEvent !== undefined) {
      saveReference?.(atlasResearchReference(selected));
    } else if (data.atlasEntity) {
      void showEntity(data.atlasEntity, trigger);
    } else if (data.atlasEntityBack !== undefined) {
      const previous = lastEntity;
      const returnTo = entityReturn;
      entityReturn = null;
      renderEntitySearch(previous);
      if (returnTo?.isConnected) returnTo.focus();
      else if (!entityResults.contains(document.activeElement)) entityForm.elements.entityQuery.focus();
    } else if (data.atlasRelatedEvent) {
      renderEvent(curated.get(data.atlasRelatedEvent), -1, trigger);
    } else if (data.atlasPage !== undefined) {
      page = Number(data.atlasPage);
      renderPage();
      results.querySelector("[data-atlas-event]")?.focus();
    } else if (data.atlasEvent !== undefined) {
      const index = Number(data.atlasEvent);
      renderEvent(filtered[index], index);
    } else if (data.atlasBack !== undefined) {
      const returnTo = eventReturn;
      renderPage();
      if (returnTo?.isConnected) returnTo.focus();
      else results.querySelector(`[data-atlas-event="${Number(data.atlasBack)}"]`)?.focus();
    } else if (data.atlasCountry) {
      openCountry(data.atlasCountry);
    } else if (selected && data.atlasMap !== undefined) {
      highlight(selected.countries.filter(canHighlight));
    } else if (selected && data.atlasConflict !== undefined) {
      openConflict(selected);
    }
  });
  const useFilters = callback => {
    if (!applied) form.requestSubmit();
    if (applied) callback({ ...applied, group: comparison ? periodGroup.value : "first" });
  };
  root.querySelector("[data-atlas-share-filters]")?.addEventListener("click", () => useFilters(shareFilters));
  const saveFilterButton = root.querySelector("[data-atlas-save-filters]");
  if (saveFilterButton) {
    saveFilterButton.textContent = label("Guardar filtros en investigación", "Save filters to research");
    saveFilterButton.addEventListener("click", () => useFilters(saveFilters));
  }
  if (filters) {
    const fields = form.elements;
    let missing = false;
    for (const name of ["continent", "country", "category", "route"]) {
      if (Array.from(fields[name].options).some(option => option.value === filters[name])) fields[name].value = filters[name];
      else missing = true;
    }
    for (const [saved, suffix] of [[filters.first, ""], [filters.second, "B"]]) {
      if (!saved) continue;
      fields["unit" + suffix].value = saved.unit;
      fields["period" + suffix].value = saved.start;
      fields["end" + suffix].value = saved.end ?? "";
    }
    fields.compare.checked = Boolean(filters.second);
    syncPeriodFields();
    form.requestSubmit();
    if (comparison) {
      periodGroup.value = filters.group;
      filtered = comparison[periodGroup.value];
      renderPage();
    }
    if (missing) status.textContent += " " + label("Un filtro guardado ya no está disponible.", "A saved filter is unavailable.");
  } else if (entries.includes(initialCountry)) {
    form.elements.country.value = initialCountry;
    form.requestSubmit();
  } else {
    renderPage();
  }
  if (reference) {
    if (reference.kind === "entity" && entities.has(reference.id)) {
      void showEntity(reference.id);
    } else {
      const found = events.find(event => {
        const item = atlasResearchReference(event);
        return item.kind === reference.kind && item.id === reference.id;
      });
      if (found) renderEvent(found, filtered.indexOf(found));
      else {
        const status = document.createElement("p");
        status.setAttribute("role", "status");
        status.textContent = label("La referencia guardada ya no está disponible en el catálogo actual.",
          "The saved reference is unavailable in the current catalogue.");
        root.prepend(status);
      }
    }
  }
}

if (typeof window !== "undefined") window.GeoRiskHistoryAtlas = { mountHistoryAtlas, validHistoryCatalogue, validHistoryEntity, validAtlasDate,
  buildAtlasEvents, atlasResearchReference, periodBounds, filterAtlasEvents, compareAtlasPeriods, atlanticIndependenceEvents };
