export const indicators = {
  "SP.POP.TOTL": ["Población total", "Total population", "personas", "people"],
  "NY.GDP.MKTP.CD": ["PBI nominal", "Nominal GDP", "US$ corrientes", "current US$"],
  "NY.GDP.PCAP.CD": ["PBI per cápita", "GDP per capita", "US$ corrientes por persona", "current US$ per person"],
  "SP.DYN.LE00.IN": ["Esperanza de vida al nacer", "Life expectancy at birth", "años", "years"]
};
const indicatorCount = Object.keys(indicators).length;

export function isCountrySeries(payload, code) {
  return payload?.code === code && Array.isArray(payload.series) && payload.series.length <= indicatorCount &&
    new Set(payload.series.map(entry => entry?.indicator)).size === payload.series.length && payload.series.every(series =>
    Object.hasOwn(indicators, series?.indicator) && /^\d{4}-\d{2}-\d{2}$/.test(series.updated) &&
    Array.isArray(series.points) && series.points.length > 0 && series.points.length <= 150 &&
    series.points.every((point, index) => Array.isArray(point) && point.length === 2 &&
      Number.isInteger(point[0]) && point[0] >= 1900 && point[0] <= 2100 && (index === 0 || point[0] > series.points[index - 1][0]) &&
      Number.isFinite(point[1]) && point[1] > 0));
}

export function seriesYears(points, years) {
  const last = points.at(-1)[0];
  const first = Math.max(points[0][0], years ? last - years + 1 : points[0][0]);
  const values = new Map(points);
  return Array.from({ length: last - first + 1 }, (_, i) => [first + i, values.get(first + i) ?? null]);
}

export function mountCountrySeries(root, payload, language, escapeHtml) {
  const en = language === "en";
  const label = (es, english) => en ? english : es;
  if (!payload.series.length) {
    root.textContent = label("La fuente no aporta series para este código de país.", "The source provides no series for this country code.");
    return;
  }
  const descriptions = series => indicators[series.indicator];
  root.innerHTML = `<div class="country-series-controls">
    <label>${label("Indicador", "Indicator")} <select data-series-indicator>${payload.series.map((series, i) => `<option value="${i}">${escapeHtml(descriptions(series)[en ? 1 : 0])}</option>`).join("")}</select></label>
    <label>${label("Período", "Period")} <select data-series-range><option value="0">${label("Todo", "All")}</option><option value="10">${label("Últimos 10 años", "Last 10 years")}</option><option value="20">${label("Últimos 20 años", "Last 20 years")}</option></select></label>
    </div><div data-series-results></div>`;
  const results = root.querySelector("[data-series-results]");
  const format = new Intl.NumberFormat(en ? "en" : "es-AR", { maximumFractionDigits: 2 });
  function render() {
    const entry = payload.series[Number(root.querySelector("[data-series-indicator]").value)];
    const data = seriesYears(entry.points, Number(root.querySelector("[data-series-range]").value));
    const max = Math.max(...data.map(([, value]) => value ?? 0));
    const unit = descriptions(entry)[en ? 3 : 2];
    const first = data[0][0];
    const last = data.at(-1)[0];
    const missing = data.filter(([, value]) => value === null).length;
    const name = descriptions(entry)[en ? 1 : 0];
    results.innerHTML = `<p class="tool-stat-note" aria-live="polite">${escapeHtml(name)} · ${first}–${last} · ${escapeHtml(unit)} · ${label("Años sin dato", "Years without data")}: ${missing}</p>
      <div class="country-series-chart" aria-hidden="true">${data.map(([year, value]) => `<span title="${year}: ${value === null ? "—" : escapeHtml(format.format(value))}" style="--series-height:${value === null ? 0 : value / max * 100}%"></span>`).join("")}</div>
      <details><summary>${label("Ver tabla de datos", "View data table")}</summary><table><caption>${escapeHtml(descriptions(entry)[en ? 1 : 0])} · ${escapeHtml(unit)}</caption>
      <thead><tr><th scope="col">${label("Año", "Year")}</th><th scope="col">${label("Valor", "Value")}</th></tr></thead><tbody>${data.map(([year, value]) => `<tr><th scope="row">${year}</th><td>${value === null ? label("Sin dato", "No data") : escapeHtml(format.format(value))}</td></tr>`).join("")}</tbody></table></details>
      <p class="tool-source"><a href="https://data.worldbank.org/indicator/${entry.indicator}" target="_blank" rel="noopener noreferrer">${label("Banco Mundial · World Development Indicators", "World Bank · World Development Indicators")}</a> · <time datetime="${entry.updated}">${entry.updated}</time></p>
      ${entry.indicator === "SP.DYN.LE00.IN" ? `<p>${label("World Population Prospects (ONU), oficinas nacionales de estadística y Eurostat. La esperanza de vida al nacer expresa los años esperados si persisten los patrones de mortalidad del período.", "World Population Prospects (UN), national statistical offices and Eurostat. Life expectancy at birth estimates years lived under the period's mortality patterns.")}</p>` : ""}
      <p>${label("La fecha corresponde al archivo fuente. La fuente puede incluir estimaciones y el archivo no las distingue por año. Los huecos quedan sin interpolar.", "The date is the source file update. The source may include estimates, and the file does not identify them by year. Missing years remain gaps.")}</p>`;
  }
  root.querySelector(".country-series-controls").addEventListener("change", render);
  render();
}

if (typeof window !== "undefined") window.GeoRiskCountrySeries = { indicators, isCountrySeries, mountCountrySeries };
