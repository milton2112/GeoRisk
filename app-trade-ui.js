export const tradeIndicators = {
  "TX.VAL.MRCH.CD.WT": ["Exportaciones de mercancías", "Merchandise exports", "US$ corrientes", "current US$"],
  "TM.VAL.MRCH.CD.WT": ["Importaciones de mercancías", "Merchandise imports", "US$ corrientes", "current US$"],
  "MERCH.BALANCE": ["Saldo de mercancías", "Merchandise balance", "US$ corrientes", "current US$"]
};
export const balanceIndicator = "MERCH.BALANCE";
const ids = Object.keys(tradeIndicators);
const isFlow = value => value === null || (Number.isFinite(value) && value >= 0);
const balance = (outbound, inbound) => outbound === null || inbound === null ? null : outbound - inbound;
const isSourceDate = date => date === null || (typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date));

export function isMerchandiseTrade(payload, code) {
  return payload?.code === code && payload.currency === "USD" && payload.unit === "current USD" &&
    Array.isArray(payload.updated) && payload.updated.length === 2 && payload.updated.every(isSourceDate) &&
    Array.isArray(payload.rows) && payload.rows.length === 11 && payload.rows.every((row, index) =>
      Array.isArray(row) && row.length === 3 && row[0] === 2015 + index && row.slice(1).every(isFlow));
}

export function tradeAsSeries(payload) {
  const dates = [...new Set(payload.updated.filter(Boolean))].join(" / ");
  const rows = payload.rows.map(([year, outbound, inbound]) => [year, outbound, inbound, balance(outbound, inbound)]);
  return ids.flatMap((indicator, i) => {
    const points = rows.filter(row => row[i + 1] !== null).map(row => [row[0], row[i + 1]]);
    return points.length ? [{ indicator, points, updated: i < 2 ? payload.updated[i] : dates }] : [];
  });
}

export function mountTrade(root, payload, language, text, lineSeriesPaths) {
  const l = (es, en) => language === "en" ? en : es;
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const show = value => value === null ? l("Sin dato", "No data") : text(format.format(value));
  const labels = ids.map(id => tradeIndicators[id][language === "en" ? 1 : 0]);
  const rows = payload.rows.map(([year, outbound, inbound]) => ({
    year, comparison: [outbound, inbound, balance(outbound, inbound)]
  }));
  const chart = lineSeriesPaths(rows, 3);
  const colors = ["#1686a5", "#b46214", "#8c65ad"];
  const chartMarkup = chart ? `<figure class="series-comparison-chart"><svg viewBox="0 0 600 180" aria-hidden="true">${chart.paths.flatMap((segments, index) => segments.map(segment => {
    const [x, y] = segment[0].split(" ");
    return segment.length === 1 ? `<circle cx="${x}" cy="${y}" r="3" fill="${colors[index]}"/>` :
      `<polyline points="${segment.join(" ")}" stroke="${colors[index]}" stroke-width="3" stroke-dasharray="${["", "7 4", "2 3"][index]}" fill="none"/>`;
  })).join("")}</svg><figcaption>2015–2025 · ${show(chart.low)} – ${show(chart.high)} ${l("US$ corrientes", "current US$")}</figcaption>
    <ul>${labels.map((label, index) => `<li><svg viewBox="0 0 24 4" aria-hidden="true"><path d="M0 2H24" stroke="${colors[index]}" stroke-width="2" stroke-dasharray="${["", "7 4", "2 3"][index]}"/></svg> ${text(label)}</li>`).join("")}</ul></figure>` : "";
  root.innerHTML = `<h4>${l("Comercio de mercancías", "Merchandise trade")}</h4>
    <label>${l("Año", "Year")} <select data-trade-year>${rows.map(({year}) => `<option value="${year}">${year}</option>`).join("")}</select></label>
    <p role="status" data-trade-selected></p>${chartMarkup}
    <div class="series-comparison-table" role="region" tabindex="0" aria-label="${l("Tabla de comercio", "Trade table")}">
      <table><caption>${l("Mercancías · US$ corrientes", "Merchandise · current US$")}</caption>
      <thead><tr><th scope="col">${l("Año", "Year")}</th>${labels.map(label => `<th scope="col">${text(label)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(({year, comparison}) => `<tr><th scope="row">${year}</th>${comparison.map(value => `<td>${show(value)}</td>`).join("")}</tr>`).join("")}</tbody></table>
    </div>
    <p>${l("Años con exportaciones e importaciones", "Years with both exports and imports")}: ${rows.filter(row => row.comparison[2] !== null).length}/11.
      ${l("El saldo se calcula solo si existen ambos flujos. Las cifras son nominales. La fuente puede incluir estimaciones.", "Balance is calculated only when both flows exist. Figures are nominal. Source data may include estimates.")}</p>
    <p><a href="https://data.worldbank.org/indicator/TX.VAL.MRCH.CD.WT" target="_blank" rel="noopener noreferrer">${l("Exportaciones", "Exports")}</a> ·
      <a href="https://data.worldbank.org/indicator/TM.VAL.MRCH.CD.WT" target="_blank" rel="noopener noreferrer">${l("Importaciones", "Imports")}</a> ·
      ${l("OMC vía WDI, Banco Mundial", "WTO via WDI, World Bank")} · ${text(payload.updated.filter(Boolean).join(" / ") || "—")} · CC BY 4.0.</p>`;
  const select = root.querySelector("[data-trade-year]");
  const summary = root.querySelector("[data-trade-selected]");
  select.value = rows.findLast(row => row.comparison.some(value => value !== null))?.year ?? 2025;
  const displayYear = () => {
    const row = rows.find(row => row.year === Number(select.value));
    summary.textContent = `${row.year} · ${l("US$ corrientes", "current US$")} · ${labels.map((label, i) => `${label}: ${show(row.comparison[i])}`).join(" · ")}`;
  };
  select.addEventListener("change", displayYear);
  displayYear();
  select.focus({ preventScroll: true });
}

export function isBilateralTrade(payload) {
  return payload?.reporter === "ARG" && payload.partner === "BRA" && Array.isArray(payload.rows) &&
    payload.rows.length === 2 && payload.rows.every((row, index) => row.year === 2024 + index &&
      [row.exports, row.imports, row.balance].every(Number.isSafeInteger) && row.exports >= 0 && row.imports >= 0 &&
      [row.exportShare, row.importShare].every(value => value === null || (Number.isFinite(value) && value >= 0 && value <= 100)) &&
      Array.isArray(row.states) && row.states.length === 2 && row.states.every(state => ["estimated", "provisional"].includes(state)));
}

export function mountBilateralTrade(root, payload, language, text) {
  const l = (es, en) => language === "en" ? en : es;
  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 2 });
  const state = value => value === "estimated" ? l("estimado", "estimated") : l("provisional", "provisional");
  const share = value => value === null ? l("Sin dato", "No data") : `${format.format(value)} %`;
  const headers = [l("Año", "Year"), l("Exportaciones FOB", "FOB exports"), l("Importaciones CIF", "CIF imports"),
    l("Saldo publicado", "Reported balance"), l("Participación en exportaciones", "Share of exports"), l("Participación en importaciones", "Share of imports")];
  root.innerHTML = `<h4>${l("Mercancías Argentina–Brasil · informante Argentina", "Argentina–Brazil merchandise · reporter Argentina")}</h4>
    <div class="series-comparison-table" role="region" tabindex="0" aria-label="${l("Comercio bilateral", "Bilateral trade")}">
    <table><caption>${l("Miles de US$ corrientes · excluye zonas francas", "Thousands of current US$ · excludes free zones")}</caption>
    <thead><tr>${headers.map(label => `<th scope="col">${text(label)}</th>`).join("")}</tr></thead>
    <tbody>${payload.rows.map(row => `<tr><th scope="row">${row.year}</th>
      <td>${format.format(row.exports)} · ${state(row.states[0])}</td><td>${format.format(row.imports)} · ${state(row.states[1])}</td>
      <td>${format.format(row.balance)}</td><td>${share(row.exportShare)}</td><td>${share(row.importShare)}</td></tr>`).join("")}</tbody></table></div>
    <p>${l("Las participaciones usan los totales argentinos del mismo cuadro y año. El redondeo puede afectar el saldo publicado. La perspectiva del informante brasileño está pendiente.", "Shares use Argentine totals for the same table and year. Rounding may affect the reported balance. The Brazilian reporter perspective is pending.")}</p>
    <p><a href="https://biblioteca.indec.gob.ar/bases/minde/indec_informa_02_26.pdf#page=39" target="_blank" rel="noopener noreferrer">INDEC Informa · ${l("febrero de 2026, cuadro", "February 2026, table")} 3.1.6</a></p>`;
}

if (typeof window !== "undefined") window.GeoRiskTradeUi = {
  tradeIndicators, balanceIndicator, isMerchandiseTrade, tradeAsSeries, mountTrade, isBilateralTrade, mountBilateralTrade
};
