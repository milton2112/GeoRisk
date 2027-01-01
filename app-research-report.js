import { MAX_BYTES, INDICATORS, REPORT_SECTIONS, createResearchStore, decodeReport, validReport } from "./app-research-store.js";

const headers = ["Sección", "País o entidad", "Indicador", "Año", "Valor", "Unidad", "Fuente", "Fecha de fuente", "Calidad", "Estimación", "Metodología"];
const englishHeaders = ["Section", "Country or entity", "Indicator", "Year", "Value", "Unit", "Source", "Source date", "Quality", "Estimate", "Method"];

export function formatReportCell(value, formatter, missing, calendarYear = false) {
  if (value == null) return missing;
  return calendarYear ? String(value) : typeof value === "number" ? formatter.format(value) : value;
}
const labels = {
  profile: ["Información general", "Country profiles"], statistics: ["Análisis estadístico", "Statistical analysis"],
  trade: ["Comercio internacional", "International trade"], history: ["Contexto histórico", "Historical context"],
  relations: ["Relaciones internacionales", "International relations"], radar: ["Observatorio geopolítico", "Geopolitical observatory"],
  references: ["Referencias y limitaciones", "Sources and limitations"]
};
const method = {
  level: ["Valor original", "Original value"], gap: ["Valor menos el del primer país", "Value minus the first country's value"],
  annual: ["(Valor / año anterior − 1) × 100", "(Value / previous year − 1) × 100"],
  cumulative: ["(Valor / año base − 1) × 100", "(Value / base year − 1) × 100"], index: ["Valor / año base × 100", "Value / base year × 100"]
};
const chartColors = ["#08738d", "#a65317", "#774787", "#23734c", "#943b61"];
const isTrade = id => /^(?:T[XM]\.VAL|MERCH\.)/.test(id);
const el = (tag, text) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
};

export async function loadReportData(config, contexts, signal, { project, countries, language, ensure, getArea, getRadar, getBenchmark, fetch }) {
  const en = language === "en";
  const l = (es, english) => en ? english : es;
  const has = section => config.sections.includes(section);
  const ids = [...new Set([...config.indicators, ...contexts.map(item => item.context.indicator).filter(Boolean)])];
  const wantsSeries = has("statistics") && ids.some(id => !isTrade(id));
  const bilateralContexts = contexts.filter(({ context }) => context.kind === "bilateral" && context.codes.every(code => config.codes.includes(code)));
  const bilateral = bilateralContexts.some(({ context }) => ["ARG", "BRA"].every(code => context.codes.includes(code)));
  const wantsTrade = has("trade") && ids.some(isTrade);
  const historical = project.collections.flatMap(group => group.references).filter(ref => ["event", "conflict", "entity"].includes(ref.kind));
  const wantsHistory = has("history") && (historical.length > 0 || contexts.some(item => item.context.kind === "atlas"));
  const wantsRadar = has("radar");
  const profiles = has("profile") || has("relations") || wantsRadar;
  const modules = ["compare", ...(wantsSeries ? ["countrySeries"] : []), ...(wantsTrade || has("trade") && bilateral ? ["trade"] : []),
    ...(wantsSeries || wantsTrade ? ["seriesCompare"] : []), ...(wantsHistory ? ["historyAtlas"] : []), ...(wantsRadar ? ["riskRadar"] : [])];
  let missing = (await Promise.all(modules.map(ensure))).some(result => !result);
  signal.throwIfAborted();
  const seriesUi = window.GeoRiskCountrySeries;
  const compareSeriesUi = window.GeoRiskSeriesCompare;
  const trade = window.GeoRiskTradeUi;
  const atlas = window.GeoRiskHistoryAtlas;
  const radar = window.GeoRiskRiskRadarUi;
  const compare = window.GeoRiskCompareUI;
  if (!compare) throw Error("CSV unavailable");
  const get = async (file, validate) => {
    try { return await fetch(file, validate, signal); }
    catch { signal.throwIfAborted(); missing = true; return null; }
  };
  const known = config.codes.filter(code => Object.hasOwn(countries, code));
  missing ||= known.length !== config.codes.length || config.contextIds.some(id => !project.comparisons.some(item => item.id === id));
  const rows = [];
  const series = new Map();
  const details = new Map();
  const validCountry = (data, code) => typeof data?.name === "string" && data.metadata?.provenance?.code === code;
  const tasks = known.map(async code => {
    const escaped = encodeURIComponent(code);
    const [historical, commerce, detail] = await Promise.all([
      wantsSeries && seriesUi ? get(`countries/series/${escaped}.json`, data => seriesUi.isCountrySeries(data, code)) : null,
      wantsTrade && trade ? get(`countries/trade/${escaped}.json`, data => trade.isMerchandiseTrade(data, code)) : null,
      profiles ? countries[code].metadata?.isIndex ? get(`countries/${escaped}.json`, data => validCountry(data, code)) : countries[code] : null
    ]);
    series.set(code, [...(historical?.series || []), ...(commerce ? trade.tradeAsSeries(commerce) : [])]);
    details.set(code, detail || countries[code]);
  });
  const manifestPromise = get("data_manifest.json", data => typeof data?.generatedAt === "string" && Number.isFinite(Date.parse(data.generatedAt)));
  const historyPromise = wantsHistory && atlas ? Promise.all([get("timeline_index.json", Array.isArray), get("history/catalog.json", atlas.validHistoryCatalogue)]) : [];
  const bilateralPromise = has("trade") && bilateral && trade ? get("countries/trade/ARG-BRA.json", trade.isBilateralTrade) : null;
  const [manifest, [timeline, catalogue], bilateralData] = await Promise.all([manifestPromise, historyPromise, bilateralPromise, ...tasks]);
  signal.throwIfAborted();
  const unknown = l("Sin dato", "Missing");
  for (const code of known) {
    const item = details.get(code);
    const { general, economy, politics, metadata } = item;
    const profile = (section, name, value, unit, field) => {
      const q = metadata?.quality;
      rows.push(["profile", code, name, null, value, unit, metadata?.sources?.[section]?.join(" | "), null,
        value == null ? unknown : q?.sectionStatus?.[section], q?.estimatedFields?.includes(field) ? l("Estimado", "Estimated") : l("Sin clasificación", "Unclassified"),
        l("Valor de ficha. Año de observación sin ficha específica.", "Profile value. Observation year unavailable for this field.")]);
    };
    if (has("profile")) {
      profile("general", l("Población", "Population"), general?.population, l("personas", "people"), "general.population");
      profile("general", l("Capital", "Capital"), general?.capital?.name || (typeof general?.capital === "string" ? general.capital : null), "", "general.capital");
      const area = getArea(code);
      rows.push(["profile", code, l("Superficie cartografiada", "Mapped area"), null, Number.isFinite(area) && area > 0 ? Math.round(area) : null,
        "km²", "GeoRisk · geometría simplificada", null, l("Estimación geométrica", "Geometric estimate"), l("Estimado", "Estimated"),
        l("Redondeada al km²", "Rounded to the nearest km²")]);
      profile("economy", l("PBI nominal", "Nominal GDP"), economy?.gdp, "USD", "economy.gdp");
      profile("economy", l("PBI per cápita", "GDP per capita"), economy?.gdpPerCapita, "USD", "economy.gdpPerCapita");
      profile("economy", l("Inflación", "Inflation"), economy?.inflation, "%", "economy.inflation");
      profile("politics", l("Sistema político", "Political system"), politics?.system, "", "politics.system");
    }
    if (has("relations")) {
      const organizations = politics?.organizations || [];
      missing ||= organizations.length > 18;
      for (const entry of organizations.slice(0, 18)) {
        const recorded = entry?.status || "";
        rows.push(["relations", code, l("Organización", "Organization"), entry?.startYear ?? null, entry?.name || entry, "",
          entry?.source || metadata?.sources?.relations?.join(" | "), entry?.verifiedOn, recorded || l("Vigencia sin verificar", "Validity unverified"), "",
          [entry?.startOn, entry?.endOn, entry?.endYear].filter(Boolean).join(" – ")]);
      }
    }
    if (wantsRadar && radar) {
      const values = getRadar(item);
      for (const [key, esName, enName, max, weight, esFormula, enFormula] of radar.components) {
        rows.push(["radar", code, l(esName, enName), null, values[key], `0–${max}`, "GeoRisk · radar", null,
          values[key] == null ? unknown : l("Calculado", "Calculated"), "", `${l(esFormula, enFormula)} · ${weight}`]);
      }
      rows.push(["radar", code, l("Índice de referencia", "Reference index"), null, values.risk, "0–100", "GeoRisk · radar", null, `${values.coverage}/5`, "",
        l("Suma ponderada con resta del componente diplomático y acotación a 0–100", "Weighted sum with diplomatic subtraction, clamped to 0–100")]);
      for (const { context } of contexts.filter(item => item.context.kind === "radar" && item.context.codes[0] === code)) {
        const result = radar.evaluateRadarScenario(context.weights, values);
        rows.push(["radar", code, l("Escenario experimental", "Experimental scenario"), null, result?.result, "0–100", "GeoRisk · radar", null,
          `${values.coverage}/5`, l("Experimental", "Experimental"), `${context.weights.join(" / ")} · 1.19`]);
      }
    }
  }
  const statistical = contexts.filter(item => item.context.kind === "statistical");
  missing ||= has("statistics") && statistical.length > 3;
  if (has("statistics")) for (const { context } of statistical.slice(0, 3)) {
    for (const [country, name, value, unit, , source, quality, estimated, benchmark, mean, gap, pct] of compare.buildComparisonRows(
      context.codes.filter(code => known.includes(code)), countries, country => getBenchmark(country, context.benchmark), language).slice(1)) {
      const args = ["statistics", country];
      rows.push([...args, name, null, value, unit, source, null, quality, estimated, benchmark],
        [...args, `${name} · ${benchmark}`, null, mean, unit, source, null, quality, estimated, l("Media de valores positivos", "Mean of positive values")],
        [...args, `${name} · ${l("Brecha", "Gap")}`, null, gap, unit, source, null, quality, estimated, l("Valor menos media", "Value minus mean")],
        [...args, `${name} · ${l("Brecha relativa", "Relative gap")}`, null, pct, "%", source, null, quality, estimated, l("Brecha / media × 100", "Gap / mean × 100")]);
    }
  }
  if (bilateralData) for (const row of bilateralData.rows.filter(item => item.year >= config.first && item.year <= config.last)) {
    for (const [key, label, state] of [["exports", l("Exportaciones FOB", "FOB exports"), row.states[0]], ["imports", l("Importaciones CIF", "CIF imports"), row.states[1]], ["balance", l("Saldo", "Balance"), row.states.join(" / ")]]) {
      rows.push(["trade", "ARG → BRA", label, row.year, row[key], bilateralData.unit, bilateralData.url, null, state, state,
        l("Perspectiva argentina de INDEC. Mercancías sin zonas francas.", "INDEC reporting perspective. Merchandise excluding free zones.")]);
    }
  }
  if (has("relations") || has("history") || has("trade")) for (const { context } of bilateralContexts) {
    const pair = context.codes.join(" · ");
    for (const [kind, date, titleEs, titleEn, detailEs, detailEn, sourceName, url] of compare.getBilateralEvidence(context.codes)) {
      const section = kind === "history" ? "history" : kind === "trade" ? "trade" : "relations";
      if (has(section)) rows.push([section, pair, l(titleEs, titleEn), Number(date.slice(0, 4)), l(detailEs, detailEn), "", url,
        date, l("Documentado", "Documented"), "", sourceName]);
    }
  }
  if (timeline || catalogue) {
    const taxonomy = catalogue?.sources || {};
    const source = ids => ids?.map(id => taxonomy[id]?.url).filter(Boolean).join(" | ");
    const localized = field => field?.[language] || field?.es || "";
    const moment = value => value ? `${value.approximate ? "c. " : ""}${value.year}${value.month ? `-${String(value.month).padStart(2, "0")}` : ""}${value.day ? `-${String(value.day).padStart(2, "0")}` : ""}` : unknown;
    const dates = value => [moment(value.start), value.end && moment(value.end), value.kind === "disputed" && l("Disputada", "Disputed")].filter(Boolean).join(" / ");
    const events = atlas.buildAtlasEvents(timeline || [], catalogue?.events || [], language);
    const ids = new Set(historical.filter(ref => ref.kind !== "entity").map(ref => `${ref.kind}:${ref.id}`));
    const chosen = new Map(events.filter(event => { const ref = atlas.atlasResearchReference(event); return ids.has(`${ref.kind}:${ref.id}`); })
      .map(event => [atlas.atlasResearchReference(event).id, event]));
    missing ||= chosen.size < ids.size;
    for (const { context, title } of contexts.filter(item => item.context.kind === "atlas").slice(0, 6)) {
      const bounds = period => period && atlas.periodBounds(period.unit, period.start, period.end);
      const primary = bounds(context.first);
      const secondary = bounds(context.second);
      const route = catalogue?.routes.find(item => item.id === context.route);
      const base = context.route === "independence" ? atlas.atlanticIndependenceEvents(events) : route ? events.filter(event => route.events.includes(event.id)) : events;
      if (context.route && !route && context.route !== "independence") { missing = true; continue; }
      const candidates = atlas.filterAtlasEvents(base, countries, { ...context, bounds: secondary ? null : primary });
      const result = secondary && primary ? atlas.compareAtlasPeriods(candidates, primary, secondary)[context.group] : candidates;
      rows.push(["history", context.country, title, null, result.length, l("acontecimientos", "events"), source(route?.sources) || "GeoRisk · Atlas", null,
        l("Cobertura del catálogo", "Catalogue coverage"), "", [primary, secondary].filter(Boolean).map(period => period.join("–")).join(" / ")]);
      missing ||= result.length > 12;
      for (const event of result.slice(0, 12)) chosen.set(atlas.atlasResearchReference(event).id, event);
    }
    missing ||= chosen.size > 36;
    for (const event of [...chosen.values()].slice(0, 36)) rows.push(["history", event.countries.join(" / "), event.title, event.year,
      event.date ? dates(event.date) : event.endYear && event.endYear !== event.year ? `${event.year}–${event.endYear}` : event.year,
      "", source(event.sources) || "GeoRisk · Atlas", null, event.date?.kind ?? l("Precisión anual", "Year precision"), "", localized(event.context)]);
    const entities = [...new Set(historical.filter(ref => ref.kind === "entity").map(ref => ref.id))];
    missing ||= entities.length > 6;
    for (const id of entities.slice(0, 6)) {
      const entry = catalogue?.entities.find(item => item.id === id);
      if (!entry) { missing = true; continue; }
      const entity = await get(`history/${encodeURIComponent(id)}.json`, data => atlas.validHistoryEntity(data, id, catalogue));
      if (entity) rows.push(["history", localized(entry.name), l("Entidad histórica", "Historical entity"), entity.period.start.year, dates(entity.period), "",
        source(entity.sources), null, entity.period.kind, "", [localized(entity.summary), localized(entity.limits)].join(" ")]);
    }
  }
  return { revision: manifest?.generatedAt, rows, series, missing, indicators: { ...seriesUi?.indicators, ...trade?.tradeIndicators },
    compareSeries: compareSeriesUi?.compareSeries, lineSeriesPaths: compareSeriesUi?.lineSeriesPaths, serializeCsv: compare.serializeComparisonCsv };
}

export function reportSeries(config, contexts, data, language) {
  const en = language === "en";
  const l = (es, english) => en ? english : es;
  const selected = contexts.filter(({ context }) => context.kind === "historical" || context.kind === "trade");
  const manual = config.indicators.filter(id => !selected.some(item => item.context.indicator === id));
  const views = [...manual.map(id => ({ id })), ...selected.map(item => ({ id: item.context.indicator, saved: item.context, title: item.title }))];
  return views.flatMap(({ id, saved, title }) => {
    const section = isTrade(id) ? "trade" : "statistics";
    const indicator = data.indicators[id];
    if (!indicator || !config.sections.includes(section)) return [];
    const codes = (saved?.codes || config.codes).filter(code => config.codes.includes(code));
    if (!codes.length) return [];
    const mode = saved?.mode || "level";
    const first = Math.max(config.first, saved?.first ?? config.first);
    const last = Math.min(config.last, saved?.last ?? config.last);
    if (first > last) return [];
    const entries = codes.map(code => data.series.get(code)?.find(item => item.indicator === id));
    const { rows, baseYear } = data.compareSeries(entries, { first, last, base: saved?.base, mode });
    const unit = mode === "annual" || mode === "cumulative" ? "%" : mode === "index" ? "100" : indicator[en ? 3 : 2];
    const sourceIds = id === "MERCH.BALANCE" ? ["TX.VAL.MRCH.CD.WT", "TM.VAL.MRCH.CD.WT"] : [id];
    const sources = sourceIds.map(code => "https://data.worldbank.org/indicator/" + code);
    const formula = (id === "MERCH.BALANCE" ? l("Exportaciones − importaciones. ", "Exports − imports. ") : "") +
      method[mode][en ? 1 : 0] + (baseYear !== null && ["index", "cumulative"].includes(mode) ? ` · ${baseYear}` : "") +
      (mode === "gap" ? ` · ${codes[0]}` : "") + (title ? ` · ${title}` : "");
    return [{ section, title: `${indicator[en ? 1 : 0]} · ${unit}${title ? ` · ${title}` : ""}`, codes, rows, sources,
      values: rows.flatMap(({ year, comparison }) => comparison.map((value, index) => [section, codes[index], id, year, value, unit,
        sources.join(" | "), entries[index]?.updated, value === null ? l("Sin dato", "Missing") : (mode === "level" && id !== "MERCH.BALANCE" ? l("Serie publicada", "Published series") : l("Calculado", "Calculated")),
        l("La fuente no lo distingue por año", "Not identified per year in source"), formula])) }];
  });
}

export function graphFor(group, chart, countryName) {
  if (!chart) return null;
  const svgNode = tag => document.createElementNS("http://www.w3.org/2000/svg", tag);
  const figure = el("figure");
  const plot = svgNode("svg");
  plot.setAttribute("viewBox", "0 0 600 180");
  plot.setAttribute("aria-hidden", "true");
  chart.paths.forEach((segments, index) => segments.forEach(segment => {
    const line = svgNode(segment.length === 1 ? "circle" : "polyline");
    if (segment.length === 1) {
      const [x, y] = segment[0].split(" ");
      line.setAttribute("cx", x); line.setAttribute("cy", y); line.setAttribute("r", "3"); line.setAttribute("fill", chartColors[index]);
    } else {
      line.setAttribute("points", segment.join(" ")); line.setAttribute("fill", "none");
      line.setAttribute("stroke", chartColors[index]); line.setAttribute("stroke-width", "3");
      line.setAttribute("stroke-dasharray", ["", "7 4", "2 3", "10 3 2 3", "4 3 1 3"][index]);
    }
    plot.append(line);
  }));
  figure.append(plot, el("figcaption", `${group.title} · ${group.rows[0].year}–${group.rows.at(-1).year}`));
  const legend = el("ul"); legend.className = "research-chart-legend";
  group.codes.forEach((code, index) => {
    const item = el("li");
    const marker = svgNode("svg"); marker.setAttribute("viewBox", "0 0 24 4"); marker.setAttribute("aria-hidden", "true");
    const line = svgNode("path"); line.setAttribute("d", "M0 2H24"); line.setAttribute("stroke", chartColors[index]);
    line.setAttribute("stroke-width", "2"); line.setAttribute("stroke-dasharray", ["", "7 4", "2 3", "10 3 2 3", "4 3 1 3"][index]);
    marker.append(line); item.append(marker, document.createTextNode(countryName(code))); legend.append(item);
  });
  figure.append(legend);
  return figure;
}

export function mountReport(root, { project, saved, language, countries, appVersion, load, save, download, back }) {
  const en = language === "en";
  const l = (es, english) => en ? english : es;
  const sectionName = id => labels[id]?.[en ? 1 : 0] || id;
  const countryName = code => countries[code]?.name || code;
  const button = (label, action) => {
    const node = el("button", label);
    node.type = "button";
    node.className = "panel-action-button";
    node.addEventListener("click", action);
    return node;
  };
  const chooser = (choices, multiple = false) => {
    const select = el("select");
    select.multiple = multiple;
    if (multiple) select.size = Math.min(7, choices.length);
    for (const [value, name] of choices) {
      const option = el("option", name); option.value = value; select.append(option);
    }
    return select;
  };
  const editor = el("form");
  editor.className = "research-report-editor";
  let fields;
  const group = (es, en) => {
    fields = el("fieldset"); fields.append(el("legend", l(es, en))); editor.append(fields);
  };
  const field = (label, control) => {
    const wrapper = el("label", label + " "); wrapper.append(control); fields.append(wrapper); return control;
  };
  const textField = (label, tag, max) => {
    const input = field(label, el(tag)); input.maxLength = max; return input;
  };
  const check = label => {
    const input = field(label, el("input")); input.type = "checkbox"; return input;
  };
  const yearField = label => {
    const input = field(label, el("input")); input.type = "number"; input.min = 1900; input.max = 2100; input.required = true; return input;
  };
  const list = select => Array.from(select.selectedOptions, item => item.value);
  const pick = (select, values) => { for (const option of select.options) option.selected = values.includes(option.value); };
  group("Identificación", "Identification");
  const title = textField(l("Título del informe", "Report title"), "input", 100); title.required = true;
  const description = textField(l("Descripción", "Description"), "textarea", 1400);
  group("Países, indicadores y período", "Countries, indicators and period");
  const refCodes = refs => [...new Set(refs.filter(ref => ["country", "territory"].includes(ref.kind)).map(ref => ref.id))].slice(0, 5);
  const collection = field(l("Selección de países", "Country selection"), chooser([["", l("Selección manual o de toda la investigación", "Manual or whole project")],
    ...project.collections.map(group => [group.id, group.title])]));
  const knownCodes = [...new Set([...Object.keys(countries), ...(saved?.config.codes || []), ...refCodes(project.collections.flatMap(group => group.references))])];
  const codes = field(l("Países o territorios (hasta cinco)", "Countries or territories (up to five)"), chooser(knownCodes.map(code => [code, countryName(code)]), true));
  const contexts = field(l("Comparaciones y contextos guardados", "Saved comparisons and contexts"), chooser(project.comparisons.map(item => [item.id, item.title]), true));
  const indicators = field(l("Indicadores", "Indicators"), chooser(INDICATORS.map(id => [id, id]), true));
  const first = yearField(l("Año inicial", "First year"));
  const last = yearField(l("Año final", "Last year"));
  group("Contenido y privacidad", "Contents and privacy");
  const sections = field(l("Secciones en orden", "Sections in order"), chooser(REPORT_SECTIONS.map(id => [id, sectionName(id)]), true));
  for (const [delta, name] of [[-1, l("Subir sección", "Move section up")], [1, l("Bajar sección", "Move section down")]]) {
    fields.append(button(name, () => {
      const selected = sections.selectedOptions[0];
      const other = selected && sections.options[selected.index + delta];
      if (other) sections.insertBefore(delta < 0 ? selected : other, delta < 0 ? other : selected);
      sections.dispatchEvent(new Event("change"));
    }));
  }
  const table = check(l("Incluir tablas", "Include tables"));
  const chart = check(l("Incluir gráficos", "Include charts"));
  const privateNotes = check(l("Incluir notas privadas en esta generación", "Include private notes in this generation"));
  const experimental = check(l("Incluir escenarios experimentales seleccionados", "Include selected experimental scenarios"));
  const importField = field(l("Importar configuración JSON", "Import JSON configuration"), el("input"));
  importField.type = "file"; importField.accept = ".json,application/json";
  const status = el("p"); status.setAttribute("role", "status");
  const preview = el("article"); preview.className = "research-report-preview"; preview.hidden = true;
  const actions = el("div"); actions.hidden = true;
  actions.className = "research-report-actions";
  let reportId = saved?.id;
  let generation;
  let controller;
  const fail = () => { status.textContent = l("Revisá el máximo de cinco países, doce contextos, 25 años consecutivos y al menos una sección.", "Check the limits of five countries, twelve contexts, 25 contiguous years and at least one section."); };
  const invalidate = () => {
    controller?.abort(); generation = null; preview.hidden = actions.hidden = true; preview.replaceChildren();
  };
  const config = () => ({ title: title.value.trim(), description: description.value.trim(), codes: list(codes), sections: list(sections), indicators: list(indicators),
    first: first.valueAsNumber, last: last.valueAsNumber, contextIds: list(contexts), table: table.checked, chart: chart.checked });
  function fill(value) {
    title.value = value.title; description.value = value.description;
    pick(codes, value.codes); pick(contexts, value.contextIds); pick(indicators, value.indicators);
    first.value = value.first; last.value = value.last;
    for (const id of [...value.sections, ...REPORT_SECTIONS.filter(id => !value.sections.includes(id))]) {
      sections.append(Array.from(sections.options).find(option => option.value === id));
    }
    pick(sections, value.sections); table.checked = value.table; chart.checked = value.chart;
    privateNotes.checked = false;
    experimental.checked = false;
  }
  const selection = refCodes(project.collections.flatMap(group => group.references));
  fill(saved?.config || { title: project.title, description: project.description, codes: selection,
    sections: REPORT_SECTIONS, indicators: INDICATORS, first: 2015, last: 2025,
    contextIds: project.comparisons.slice(0, 12).map(item => item.id), table: true, chart: true });
  collection.addEventListener("change", () => pick(codes, refCodes(project.collections.find(item => item.id === collection.value)?.references || [])));
  contexts.addEventListener("change", () => {
    if (codes.selectedOptions.length) return;
    pick(codes, project.comparisons.filter(item => list(contexts).includes(item.id)).flatMap(item => item.context.codes || []).slice(0, 5));
  });
  editor.addEventListener("input", invalidate);
  editor.addEventListener("change", invalidate);
  importField.addEventListener("change", async () => {
    const file = importField.files[0];
    if (!file) return;
    try {
      if (file.size > MAX_BYTES) throw Error("size");
      const imported = decodeReport(await file.text());
      if (!root.isConnected || importField.files[0] !== file) return;
      for (const code of imported.codes) if (!knownCodes.includes(code)) {
        knownCodes.push(code); const option = el("option", code); option.value = code; codes.append(option);
      }
      fill(imported); reportId = undefined; invalidate();
      status.textContent = l("Configuración importada al editor. Guardá para crear una copia local.", "Configuration loaded in the editor. Save to create a local copy.");
    } catch {
      if (root.isConnected && importField.files[0] === file) status.textContent = l("Archivo de configuración inválido o incompatible.", "Invalid or incompatible configuration file.");
    }
  });

  const number = new Intl.NumberFormat(language, { maximumFractionDigits: 8 });
  const rendered = (value, year = false) => formatReportCell(value, number, l("Sin dato", "Missing"), year);
  const renderTable = (rows, columns, yearColumn) => reportTable(rows, columns, yearColumn, rendered);
  async function generate() {
    const selected = config();
    if (!validReport(selected)) { fail(); return; }
    invalidate();
    const owner = new AbortController(); controller = owner;
    const includeNotes = privateNotes.checked;
    privateNotes.checked = false;
    status.textContent = l("Preparando vista previa…", "Preparing preview…");
    try {
      const chosen = project.comparisons.filter(item => selected.contextIds.includes(item.id) && (item.context.kind !== "radar" || experimental.checked));
      const data = await load(selected, chosen, owner.signal);
      if (owner.signal.aborted || !root.isConnected) return;
      const graphs = reportSeries(selected, chosen, data, language);
      const rows = [...data.rows, ...graphs.flatMap(group => group.values)];
      if (rows.length + (includeNotes ? project.notes.length : 0) > 1800) {
        status.textContent = l("La vista supera 1.800 filas. Reducí el período, los indicadores o los contextos.",
          "The view exceeds 1,800 rows. Reduce the range, indicators or contexts.");
        return;
      }
      const sources = [...new Set(rows.flatMap(row => (row[6] || "").split(" | ")).filter(Boolean))];
      const cover = el("header"); cover.className = "research-report-cover";
      cover.append(el("h2", selected.title));
      if (selected.description) cover.append(el("p", selected.description));
      cover.append(el("p",
        `${new Date().toLocaleString(language)} · GeoRisk ${appVersion} · ${l("Datos", "Data")} ${data.revision || l("sin revisión disponible", "revision unavailable")}`),
        el("p", `${selected.codes.map(countryName).join(" · ")} · ${selected.first}–${selected.last}`));
      preview.append(cover);
      for (const section of selected.sections) {
        const area = el("section"); area.append(el("h3", sectionName(section)));
        const sourceRows = data.rows.filter(row => row[0] === section);
        for (const group of graphs.filter(group => group.section === section)) {
          area.append(el("h4", group.title));
          const graph = selected.chart ? graphFor(group, data.lineSeriesPaths(group.rows, group.codes.length), countryName) : null;
          if (graph) area.append(graph);
          if (selected.table || !graph) area.append(renderTable(group.rows.map(row => [row.year, ...row.comparison]), [l("Año", "Year"), ...group.codes.map(countryName)], 0));
          const dates = [...new Set(group.values.map(row => row[7]).filter(Boolean))];
          area.append(el("p", group.values[0]?.[10]), ...group.sources.map(url => el("p", url)),
            el("p", `${l("Actualización de las fuentes", "Source updates")} · ${dates.join(" / ") || "—"}`));
        }
        if (sourceRows.length) {
          const columns = [1, 2, 3, 4, 5, 8, 10];
          if (selected.table) area.append(renderTable(sourceRows.map(row => columns.map(index => row[index])), columns.map(i => (en ? englishHeaders : headers)[i]), columns.indexOf(3)));
          else for (const row of sourceRows) area.append(el("p", columns.map(i => rendered(row[i], i === 3)).join(" · ")));
          const sectionSources = [...new Set(sourceRows.flatMap(row => (row[6] || "").split(" | ")).filter(Boolean))];
          if (sectionSources.length) {
            const paragraph = el("p", `${l("Fuentes de la sección", "Section sources")} · ${sectionSources.join(" · ")}`);
            paragraph.className = "research-section-sources"; area.append(paragraph);
          }
        }
        if (section === "references") {
          for (const source of sources) area.append(el("p", source));
          area.append(el("p", l("Los huecos se conservan. Los valores se recalculan con los datos disponibles al generar la vista previa.", "Gaps are retained. Values are recalculated using available data when the preview is generated.")));
        } else if (!sourceRows.length && !graphs.some(group => group.section === section)) area.append(el("p", l("Sin datos para esta selección.", "No data for this selection.")));
        preview.append(area);
      }
      if (includeNotes && project.notes.length) {
        const notes = el("section"); notes.append(el("h3", l("Notas privadas del investigador", "Private researcher notes")));
        for (const note of project.notes) notes.append(el("p", note.body));
        preview.append(notes);
        for (const note of project.notes) rows.push([l("Nota privada", "Private note"), "", "", null, note.body]);
      }
      generation = { title: selected.title, rows: [en ? englishHeaders : headers, ...rows], serializeCsv: data.serializeCsv };
      preview.hidden = actions.hidden = false;
      status.textContent = l("Vista previa lista.", "Preview ready.") + (data.missing ? " " + l("Algunas fuentes o referencias no están disponibles.", "Some sources or references are unavailable.") : "");
      preview.tabIndex = -1; preview.focus();
    } catch {
      if (!owner.signal.aborted && root.isConnected) status.textContent = l("No se pudo generar. Revisá las fuentes disponibles y reintentá.", "Could not generate. Check source availability and retry.");
    }
  }
  editor.addEventListener("submit", event => { event.preventDefault(); void generate(); });
  const submit = button(l("Previsualizar informe", "Preview report"), () => {}); submit.type = "submit"; editor.append(submit);
  editor.append(button(l("Guardar configuración del informe", "Save report configuration"), () => {
    const value = config(); if (!validReport(value)) { fail(); return; }
    try { reportId = save(value, reportId); status.textContent = l("Configuración guardada. Los resultados se recalculan al reabrir.", "Configuration saved. Results are recalculated when reopened."); }
    catch { status.textContent = l("No se pudo guardar. Revisá la cuota o si cambió la investigación.", "Could not save. Check storage or whether the project changed."); }
  }), button(l("Exportar configuración JSON", "Export JSON configuration"), () => {
    const value = config(); if (!validReport(value)) { fail(); return; }
    void download("json", JSON.stringify({ format: "georisk-report", version: 1, config: value }), value.title);
  }));
  actions.append(button(l("Imprimir o guardar PDF", "Print or save PDF"), () => { if (generation) window.print(); }),
    button(l("Exportar datos CSV", "Export CSV data"), () => { if (generation) void download("csv", generation.serializeCsv(generation.rows), generation.title); }));
  root.append(button(l("Volver a la investigación", "Back to project"), back), el("p", `${l("Investigación", "Project")} · ${project.title}`),
    el("p", l("El PDF imprime la vista previa y el CSV exporta sus filas. El JSON guarda la configuración. Las notas requieren permiso para cada generación.",
      "PDF prints the preview and CSV exports its rows. JSON saves the configuration. Notes require permission for each generation.")), editor, status, actions, preview);
  title.focus();
  return () => invalidate();
}

if (typeof window !== "undefined") window.GeoRiskResearchReport = { mountReport, loadReportData, createResearchStore };

export function reportTable(rows, columns, yearColumn, rendered) {
    const wrapper = el("div"); wrapper.className = "series-comparison-table"; wrapper.tabIndex = 0;
    const tableNode = el("table");
    const head = tableNode.createTHead().insertRow();
    for (const name of columns) { const cell = el("th", name); cell.scope = "col"; head.append(cell); }
    const body = tableNode.createTBody();
    for (const values of rows) {
      const row = body.insertRow();
      values.forEach((value, index) => { row.insertCell().textContent = rendered(value, index === yearColumn); });
    }
    wrapper.append(tableNode); return wrapper;
  }
