const colors = ["#7ad9f2", "#ffc784", "#cfafff", "#8de6af", "#ffa3c8"];
const dashes = ["", "7 4", "2 3", "10 3 2 3", "4 3 1 3"];

export function compareSeries(entries, { first, last, base, mode }) {
  const years = Array.from({ length: last - first + 1 }, (_, index) => first + index);
  const values = entries.map(entry => new Map(entry?.points));
  const shared = years.filter(year => values.every(series => series.has(year)));
  const baseYears = shared.filter(year => values.every(series => series.get(year) !== 0));
  const baseYear = baseYears.includes(base) ? base : baseYears[0] ?? null;
  const ratio = (value, denominator) => {
    if (value === null || !Number.isFinite(denominator) || denominator === 0) return null;
    const result = value / denominator * 100;
    return Number.isFinite(result) ? result : null;
  };
  const rows = years.map(year => {
    const observed = values.map(series => series.get(year) ?? null);
    const comparison = observed.map((value, index) => {
      if (value === null) return null;
      if (mode === "gap") return observed[0] === null ? null : value - observed[0];
      if (mode === "level") return value;
      const denominator = mode === "annual" ? values[index].get(year - 1) : values[index].get(baseYear);
      if (mode === "cumulative" && year < baseYear) return null;
      const indexed = ratio(value, denominator);
      return indexed === null || mode === "index" ? indexed : indexed - 100;
    });
    return { year, observed, comparison };
  });
  return { rows, shared, baseYears, baseYear };
}

export function lineSeriesPaths(rows, count) {
  const present = rows.flatMap(row => row.comparison.filter(value => value !== null));
  if (!present.length) return null;
  const low = Math.min(...present);
  const high = Math.max(...present);
  const paths = Array.from({ length: count }, (_, index) => {
    const segments = [];
    let previousGap = true;
    rows.forEach(({ comparison }, i) => {
      const value = comparison[index];
      if (value === null) {
        previousGap = true;
        return;
      }
      if (previousGap) segments.push([]);
      segments.at(-1).push([
        rows.length === 1 ? 300 : 16 + i * 568 / (rows.length - 1),
        high === low ? 90 : 164 - (value - low) / (high - low) * 148
      ].map(point => point.toFixed(2)).join(" "));
      previousGap = false;
    });
    return segments;
  });
  return { low, high, paths };
}

export function renderSeriesFigure(rows, labels, { language, title, unit, text }) {
  const chart = lineSeriesPaths(rows, labels.length);
  if (!chart) return "";
  const { low, high, paths } = chart;
  const axis = new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 2 });
  const y = value => high === low ? 90 : 164 - (value - low) / (high - low) * 148;
  const crossesZero = low < 0 && high > 0;
  const middle = crossesZero && y(0) >= 45 && y(0) <= 135 ? 0 : low / 2 + high / 2;
  const ticks = low === high ? [low] : [low, middle, high];
  const grid = crossesZero && middle !== 0 ? [...ticks, 0] : ticks;
  const years = rows.length === 1 ? [rows[0].year] : [rows[0].year, rows.at(-1).year];
  const lines = paths.flatMap((segments, i) => segments.map(segment => {
    const color = `var(--series-${i}, ${colors[i]})`;
    if (segment.length > 1) return `<polyline points="${segment.join(" ")}" fill="none" stroke="${color}" stroke-width="3" stroke-dasharray="${dashes[i]}"/>`;
    const [cx, cy] = segment[0].split(" ");
    return `<circle cx="${cx}" cy="${cy}" r="4" fill="${color}"/>`;
  })).join("");
  return `<figure class="series-comparison-chart tool-chart">
    <figcaption><strong>${text(title)}</strong> · ${text(unit)}</figcaption>
    <div class="tool-chart-axes" aria-hidden="true">
      <div class="tool-chart-values">${ticks.map(value => `<span style="--axis-y:${y(value) / 1.8}%">${text(axis.format(value))}</span>`).join("")}</div>
      <svg viewBox="0 0 600 180" preserveAspectRatio="none" focusable="false">
        ${grid.map(value => `<path class="tool-chart-grid${value === 0 ? " tool-chart-zero" : ""}" d="M16 ${y(value)}H584"/>`).join("")}
        ${lines}
      </svg>
      <div class="tool-chart-years">${years.map(year => `<span>${year}</span>`).join("")}</div>
    </div>
    <ul>${labels.map((label, i) => `<li><svg viewBox="0 0 24 4" aria-hidden="true"><path d="M0 2H24" stroke="var(--series-${i}, ${colors[i]})" stroke-width="2" stroke-dasharray="${dashes[i]}"/></svg> ${text(label)}</li>`).join("")}</ul>
  </figure>`;
}

export function mountSeriesComparison(root, profiles, { language, escapeHtml: text, retry, serializeCsv, exportCsv, trade, restore, save, share }) {
  const en = language === "en";
  const l = (es, english) => en ? english : es;
  const indicators = trade?.tradeIndicators || window.GeoRiskCountrySeries.indicators;
  const metadata = [l("País", "Country"), "ISO3", l("Indicador", "Indicator"), l("Año", "Year"),
    l("Observación", "Observation"), l("Unidad original", "Original unit"), l("Modo", "Mode"), l("Resultado", "Result"),
    l("Unidad del resultado", "Result unit"), l("Año base", "Base year"), l("Referencia", "Reference"),
    l("Fuente", "Source"), l("Actualización de fuente", "Source update")];
  const modeLabels = {
    level: l("Valores absolutos", "Absolute values"), annual: l("Variación interanual", "Year-over-year change"),
    cumulative: l("Crecimiento acumulado", "Cumulative growth"), index: l("Índice base 100", "Base 100 index"),
    gap: l("Diferencia con el primer país", "Difference from the first country")
  };
  const options = (values, selected) => values.map(([value, label]) =>
    `<option value="${text(String(value))}"${value === selected ? " selected" : ""}>${text(String(label))}</option>`).join("");
  const failed = profiles.filter(profile => profile.failed);
  root.innerHTML = `<ul class="tool-country-list" aria-label="${l("Países en la comparación", "Countries in the comparison")}">${profiles.map(profile => `<li><b>${text(profile.code)}</b> ${text(profile.name)}</li>`).join("")}</ul>
    ${failed.length ? `<p role="status">${l("No se pudieron cargar las series de", "Could not load series for")} ${failed.map(profile => text(profile.name)).join(", ")}.</p><button type="button" class="panel-action-button" data-series-retry>${l("Reintentar", "Retry")}</button>` : ""}
    <form class="country-series-controls" data-series-compare-form>
      <label>${l("Indicador", "Indicator")} <select name="indicator">${options(Object.entries(indicators).map(([id, info]) => [id, info[en ? 1 : 0]]))}</select></label>
      <label>${l("Año inicial", "Start year")} <select name="first"></select></label>
      <label>${l("Año final", "End year")} <select name="last"></select></label>
      <label>${l("Cálculo", "Calculation")} <select name="mode">${options(Object.entries(modeLabels))}</select></label>
      <label data-base-label hidden>${l("Año base", "Base year")} <select name="base"></select></label>
      <label>${l("Visualización", "Display")} <select name="view">${options([["both", l("Gráfico y tabla", "Chart and table")], ["table", l("Tabla", "Table")], ["chart", l("Gráfico", "Chart")]])}</select></label>
    </form><p role="status" data-series-compare-status></p><div data-series-compare-result></div>
    <button type="button" class="panel-action-button" data-series-compare-export hidden>${l("Descargar CSV de series", "Download series CSV")}</button>
    ${save ? `<button type="button" class="panel-action-button" data-series-save-research>${l("Guardar en investigación", "Save to research")}</button>` : ""}
    ${share ? `<button type="button" class="panel-action-button" data-series-share-context>${l("Compartir contexto", "Share context")}</button>` : ""}
    ${restore ? '<p role="status" data-series-restore-status></p>' : ""}`;
  const form = root.querySelector("form");
  const fields = form.elements;
  const status = root.querySelector("[data-series-compare-status]");
  const result = root.querySelector("[data-series-compare-result]");
  const download = root.querySelector("[data-series-compare-export]");
  const format = new Intl.NumberFormat(en ? "en" : "es-AR", { maximumFractionDigits: 2 });
  const sourceName = "World Development Indicators (Banco Mundial / World Bank)";
  let csvRows = [];
  const entriesFor = () => profiles.map(profile => profile.series.find(entry => entry.indicator === fields.indicator.value));

  function resetRange() {
    const observed = entriesFor().flatMap(entry => (entry?.points || []).map(point => point[0]));
    const first = Math.min(...observed);
    const last = Math.max(...observed);
    const years = Array.from({ length: observed.length ? last - first + 1 : 0 }, (_, i) => [first + i, first + i]);
    fields.first.innerHTML = options(years, Math.max(first, last - 19));
    fields.last.innerHTML = options(years, last);
  }

  function render(changed, preferredBase = Number(fields.base.value)) {
    const id = fields.indicator.value;
    const entries = entriesFor();
    const isBalance = id === trade?.balanceIndicator;
    for (const option of fields.mode.options) option.disabled = isBalance && !["level", "gap"].includes(option.value);
    if (fields.mode.selectedOptions[0]?.disabled) fields.mode.value = "level";
    const mode = fields.mode.value;
    const usesBase = mode === "index" || mode === "cumulative";
    root.querySelector("[data-base-label]").hidden = !usesBase;
    result.replaceChildren();
    download.hidden = true;
    if (!fields.first.value) {
      status.textContent = l("No hay observaciones para este indicador en los países seleccionados.", "There are no observations for this indicator in the selected countries.");
      return;
    }
    if (Number(fields.first.value) > Number(fields.last.value)) {
      if (changed === "last") fields.first.value = fields.last.value;
      else fields.last.value = fields.first.value;
    }
    const { rows, shared, baseYears, baseYear } = compareSeries(entries, {
      first: Number(fields.first.value), last: Number(fields.last.value), base: preferredBase, mode
    });
    fields.base.innerHTML = options(baseYears.map(year => [year, year]), baseYear);
    fields.base.disabled = !baseYears.length;
    const [indicator, unit] = en ? [indicators[id][1], indicators[id][3]] : [indicators[id][0], indicators[id][2]];
    const resultUnit = mode === "index" ? l("índice", "index") : mode === "annual" || mode === "cumulative" ? "%" : unit;
    const extended = l("Probá otro intervalo, indicador o conjunto de países.", "Try another range, indicator or group of countries.");
    status.textContent = usesBase && baseYear === null
      ? `${l("No hay un año base con valores distintos de cero para todos los países.", "No shared year has nonzero values for every country.")} ${extended}`
      : `${l("Años con datos de todos los países", "Years with data for every country")}: ${shared.length ? shared.join(", ") : l("ninguno", "none")}.`;
    const source = `https://data.worldbank.org/indicator/${isBalance ? "TX.VAL.MRCH.CD.WT" : id}`;
    const importsSource = isBalance ? "https://data.worldbank.org/indicator/TM.VAL.MRCH.CD.WT" : null;
    const providers = trade ? "WTO · CC BY 4.0" : id === "SP.DYN.LE00.IN" ? "World Population Prospects (UN), NSOs, Eurostat" : null;
    const graph = fields.view.value === "table" ? "" : renderSeriesFigure(rows, profiles.map(profile => profile.name), {
      language, title: `${indicator} · ${modeLabels[mode]}`, unit: resultUnit, text
    });
    const table = `<div class="series-comparison-table" tabindex="0" role="region" aria-label="${l("Tabla de series", "Series table")}"><table><caption>${text(modeLabels[mode])} · ${text(resultUnit)}</caption>
      <thead><tr><th scope="col">${l("Año", "Year")}</th>${profiles.map(profile => `<th scope="col">${text(profile.name)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(({ year, comparison }) => `<tr><th scope="row">${year}</th>${comparison.map(value => `<td>${value === null ? l("Sin dato", "No data") : text(format.format(value))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    result.innerHTML = `${graph}${fields.view.value === "chart" ? `<details><summary>${l("Ver tabla de valores", "View value table")}</summary>${table}</details>` : table}
      <p class="tool-source"><a href="${source}" target="_blank" rel="noopener noreferrer">${sourceName}</a>${importsSource ? ` · <a href="${importsSource}" target="_blank" rel="noopener noreferrer">${l("Importaciones", "Imports")}</a>` : ""} · ${text(unit)}. ${l("Fechas de actualización", "Source update dates")}: ${profiles.map((profile, i) => `${text(profile.name)} ${text(entries[i]?.updated || "—")}`).join(" · ")}. ${providers ? text(providers) : ""}</p>
      <p>${trade ? l("Comercio de mercancías en valores nominales. La fuente puede incluir estimaciones. Los huecos se conservan.", "Merchandise trade in nominal values. The source may include estimates. Gaps are preserved.") : l("Los huecos se conservan. La variación interanual exige el año anterior. El acumulado y el índice usan un mismo año base para todos. El PBI en dólares corrientes mide variación nominal. La fuente puede incluir estimaciones.", "Gaps are preserved. Year-over-year change requires the previous year. Cumulative growth and the index use a shared base year. GDP in current dollars measures nominal change. The source may include estimates.")}
      ${isBalance ? l("El saldo admite valores absolutos y brechas. Los porcentajes e índices quedan desactivados por los ceros y cambios de signo.", "Balances support absolute values and gaps. Percentages and indices are disabled because of zeros and sign changes.") : ""}</p>`;
    csvRows = [metadata, ...rows.flatMap(row => profiles.map((profile, i) => [profile.name, profile.code, id, row.year,
      row.observed[i], unit, modeLabels[mode], row.comparison[i], resultUnit, usesBase ? baseYear : null,
      mode === "gap" ? profiles[0].code : null, entries[i] ? [source, importsSource, providers].filter(Boolean).join(" · ") : null, entries[i]?.updated]))];
    download.hidden = !rows.some(row => row.comparison.some(value => value !== null));
  }

  root.querySelector("[data-series-retry]")?.addEventListener("click", retry);
  form.addEventListener("submit", event => event.preventDefault());
  form.addEventListener("change", event => {
    if (event.target.name === "indicator") resetRange();
    render(event.target.name);
  });
  download.addEventListener("click", () => exportCsv(serializeCsv(csvRows)));
  const dateValue = name => fields[name].value ? Number(fields[name].value) : null;
  const selectedContext = () => ({
    indicator: fields.indicator.value, mode: fields.mode.value, view: fields.view.value, first: dateValue("first"),
    last: dateValue("last"), base: ["index", "cumulative"].includes(fields.mode.value) ? dateValue("base") : null
  });
  root.querySelector("[data-series-save-research]")?.addEventListener("click", () => save(selectedContext()));
  root.querySelector("[data-series-share-context]")?.addEventListener("click", () => share(selectedContext()));
  function select(name, value) {
    if (value !== null && [...fields[name].options].some(option => !option.disabled && option.value === String(value))) {
      fields[name].value = String(value);
    }
  }
  if (restore) select("indicator", restore.indicator);
  resetRange();
  if (restore) for (const name of ["first", "last", "mode", "view"]) select(name, restore[name]);
  render(undefined, restore?.base ?? undefined);
  if (restore && (["indicator", "mode", "view"].some(name => fields[name].value !== restore[name]) ||
    ["first", "last", "base"].some(name => restore[name] !== null && dateValue(name) !== restore[name]))) {
    root.querySelector("[data-series-restore-status]").textContent = l(
      "Una parte de la configuración guardada ya no está disponible. Revisá los controles actuales.",
      "Part of the saved configuration is no longer available. Review the current controls.");
  }
  fields.indicator.focus();
}

if (typeof window !== "undefined") window.GeoRiskSeriesCompare = { mountSeriesComparison, compareSeries, lineSeriesPaths, renderSeriesFigure };
