export function periodBounds(unit, value) {
  if (!value && value !== 0) return null;
  const number = Number(value);
  if (!Number.isInteger(number) || !number || Math.abs(number) > 9999) return null;
  if (unit === "century") return number < 0 ? [number * 100, (number + 1) * 100 - 1] : [(number - 1) * 100 + 1, number * 100];
  if (unit === "decade") {
    const start = Math.floor(number / 10) * 10;
    return [start || 1, start + 9];
  }
  return [number, number];
}

export function buildAtlasEvents(rows) {
  const events = new Map();
  for (const row of rows) {
    if (!Number.isInteger(row?.year) || !row.year || typeof row.title !== "string" || !row.title.trim() || typeof row.country !== "string" || !row.country) continue;
    const endYear = Number.isInteger(row.endYear) && row.endYear >= row.year ? row.endYear : row.year;
    const category = row.source === "military.conflicts" ? "conflict" : row.source === "history" ? "formation" : "event";
    const key = JSON.stringify([row.year, endYear, row.title, row.type, category, category === "conflict" ? "" : row.country]);
    if (!events.has(key)) events.set(key, { ...row, endYear, category, countries: [] });
    const event = events.get(key);
    if (!event.countries.includes(row.country)) event.countries.push(row.country);
  }
  return Array.from(events.values()).sort((a, b) => a.year - b.year || a.endYear - b.endYear);
}

export function filterAtlasEvents(events, countries, { bounds, continent, country, category }) {
  return events.filter(event => (!bounds || event.year <= bounds[1] && event.endYear >= bounds[0]) &&
    (!category || event.category === category) && (!continent && !country || event.countries.some(code =>
      (!country || country === code) && (!continent || countries[code]?.continent === continent))));
}

export function mountHistoryAtlas(root, rows, options) {
  const { countries, escapeHtml: text, year, continentLabel, language, openCountry, openConflict, highlight, canHighlight } = options;
  const en = language === "en";
  const label = (es, english) => en ? english : es;
  const categories = { conflict: label("Conflictos", "Conflicts"), formation: label("Formación política", "State formation"), event: label("Otros acontecimientos", "Other events") };
  const events = buildAtlasEvents(rows);
  const countryCodes = new Set(events.flatMap(event => event.countries));
  const countryName = code => countries[code]?.name || code;
  const entries = Array.from(countryCodes).filter(code => Object.hasOwn(countries, code))
    .sort((a, b) => countryName(a).localeCompare(countryName(b), language));
  const continents = [...new Set(entries.map(code => countries[code].continent).filter(Boolean))];
  const option = (value, name) => `<option value="${text(value)}">${text(name)}</option>`;
  root.innerHTML = `
    <p>${label("Las fichas y el mapa usan referencias geográficas actuales. Las fechas conservan la precisión del índice.", "Country links and the map use modern geographic references. Dates retain the precision of the index.")}</p>
    <form class="history-atlas-filters">
      <label>${label("Período", "Period")} <select name="unit">${option("year",label("Año", "Year"))}${option("decade",label("Década", "Decade"))}${option("century",label("Siglo", "Century"))}</select></label>
      <label>${label("Valor del período", "Period value")} <input name="period" type="number" min="-9999" max="9999" step="1" placeholder="1900" aria-describedby="atlas-period-help"></label>
      <small id="atlas-period-help">${label("Ejemplos: año 1783, década 1940, siglo 19. Para a. C., usá números negativos. Dejá vacío para ver todas las fechas.", "Examples: year 1783, decade 1940, century 19. Use negative numbers for BCE. Leave blank for all dates.")}</small>
      <label>${label("Continente actual", "Modern continent")} <select name="continent">${option("", label("Todos", "All"))}${continents.map(value => option(value, continentLabel(value))).join("")}</select></label>
      <label>${label("País o territorio actual", "Modern country or territory")} <select name="country">${option("", label("Todos", "All"))}${entries.map(code => option(code, countryName(code))).join("")}</select></label>
      <label>${label("Tipo", "Type")} <select name="category">${option("", label("Todos", "All"))}${Object.entries(categories).map(([key, name]) => option(key, name)).join("")}</select></label>
      <button class="panel-action-button" type="submit">${label("Aplicar filtros", "Apply filters")}</button>
    </form>
    <p data-atlas-status role="status"></p>
    <div data-atlas-results></div>`;
  const form = root.querySelector("form");
  const status = root.querySelector("[data-atlas-status]");
  const results = root.querySelector("[data-atlas-results]");
  const pageSize = 20;
  let filtered = events;
  let page = 0;
  let selected = null;
  const dates = event => event.year === event.endYear ? year(event.year) : `${year(event.year)} – ${year(event.endYear)}`;
  const button = (action, value, title, disabled = false) => `<button type="button" class="panel-action-button" data-atlas-${action}="${text(String(value))}"${disabled ? " disabled" : ""}>${text(title)}</button>`;

  function renderPage() {
    const start = page * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    selected = null;
    status.textContent = filtered.length ? `${start + 1}–${start + visible.length} / ${filtered.length}` : label("No hay acontecimientos para estos filtros. Probá otro período o quitá un filtro.", "No events match. Try another period or remove a filter.");
    results.innerHTML = visible.length ? `<ol class="history-atlas-events" start="${start + 1}">${visible.map((event, index) => `<li><span>${text(dates(event))}</span> ${button("event", start + index, event.title)}</li>`).join("")}</ol>
      ${button("page", page - 1, label("Anterior", "Previous"), page === 0)} ${button("page", page + 1, label("Siguiente", "Next"), start + pageSize >= filtered.length)}` : "";
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const unit = form.elements.unit.value;
    const period = form.elements.period.value;
    const bounds = periodBounds(unit, period);
    if (period && !bounds) {
      status.textContent = label("Ingresá un período entero distinto de cero.", "Enter a nonzero whole-number period.");
      form.elements.period.focus();
      return;
    }
    filtered = filterAtlasEvents(events, countries, { bounds, continent: form.elements.continent.value,
      country: form.elements.country.value, category: form.elements.category.value });
    page = 0;
    renderPage();
  });

  results.addEventListener("click", event => {
    const trigger = event.target.closest("button");
    if (!trigger) return;
    const data = trigger.dataset;
    if (data.atlasPage !== undefined) {
      page = Number(data.atlasPage);
      renderPage();
      results.querySelector("[data-atlas-event]")?.focus();
    } else if (data.atlasEvent !== undefined) {
      const index = Number(data.atlasEvent);
      selected = filtered[index];
      const linked = selected.countries.filter(code => Object.hasOwn(countries, code));
      const source = selected.category === "conflict" ? label("Índice de conflictos de GeoRisk", "GeoRisk conflict index") : label("Cronología de la ficha de GeoRisk", "GeoRisk country timeline");
      results.innerHTML = `<article><h3 tabindex="-1">${text(selected.title)}</h3>
        <p>${text(dates(selected))} · ${text(selected.type || categories[selected.category])}</p>
        <p>${text(source)} (${text(selected.source)}). ${label("El índice solo aporta años y asociaciones de catálogo. Estas referencias no establecen fronteras ni bandos históricos.", "The index provides years and catalogue links. These references do not establish historic borders or belligerents.")}</p>
        ${linked.map(code => button("country", code, countryName(code))).join(" ")}
        ${linked.some(canHighlight) ? button("map", "", label("Destacar en el mapa actual", "Highlight on modern map")) : ""}
        ${selected.category === "conflict" ? button("conflict", "", label("Abrir ficha y fuentes del conflicto", "Open conflict record and sources")) : ""}
        <p>${button("back", index, label("Volver a la cronología", "Back to timeline"))}</p></article>`;
      results.querySelector("h3").focus();
    } else if (data.atlasBack !== undefined) {
      renderPage();
      results.querySelector(`[data-atlas-event="${Number(data.atlasBack)}"]`)?.focus();
    } else if (data.atlasCountry) {
      openCountry(data.atlasCountry);
    } else if (selected && data.atlasMap !== undefined) {
      highlight(selected.countries.filter(canHighlight));
    } else if (selected && data.atlasConflict !== undefined) {
      openConflict(selected);
    }
  });
  renderPage();
}

if (typeof window !== "undefined") window.GeoRiskHistoryAtlas = { mountHistoryAtlas };
