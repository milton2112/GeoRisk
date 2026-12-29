(() => {
  function buildCompareChips(compareSelection, countriesData, getFlagEmoji, escapeHtml) {
    return compareSelection
      .map(code => `<span class="compare-chip">${getFlagEmoji(code)} ${escapeHtml(countriesData[code]?.name || code)} <button type="button" data-remove-compare="${escapeHtml(code)}">x</button></span>`)
      .join("");
  }

  function buildLightCards(compareSelection, countriesData, getFlagEmoji, escapeHtml) {
    return `
      <div class="compare-insight-grid">
        ${compareSelection.map(code => {
          const country = countriesData[code];
          return `
            <div class="compare-insight-card">
              <strong>${getFlagEmoji(code)} ${escapeHtml(country.name)}</strong>
              <span>${escapeHtml(country.general?.officialName || country.name)}</span>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function benchmarkMean(peers, getValue) {
    let sum = 0;
    let count = 0;
    for (const peer of peers) {
      const value = getValue(peer);
      if (Number.isFinite(value) && value > 0) {
        sum += value;
        count++;
      }
    }
    return count ? sum / count : null;
  }

  function buildCountryCards(compareSelection, countriesData, escapeHtml, renderFlagVisual, translateContinentName, t, getCountryBlocLabel, getComparisonBenchmark, formatPercentage, formatNumber) {
    const renderGap = (value, reference, unit) => {
      if (!Number.isFinite(value) || value <= 0 || !Number.isFinite(reference) || reference <= 0) return escapeHtml(t("noData"));
      const delta = value - reference;
      const sign = delta > 0 ? "+" : "";
      return escapeHtml(`${sign}${formatNumber(Math.round(delta))} ${unit} (${sign}${formatPercentage(delta / reference * 100)})`);
    };
    return compareSelection.map(code => {
      const country = countriesData[code];
      const benchmark = getComparisonBenchmark(country);
      return `
        <div class="compare-country-card">
          <div class="compare-country-flag">${renderFlagVisual(code, country.name, "compare-country-flag-badge")}</div>
          <div class="compare-country-name">${escapeHtml(country.name)}</div>
          <div class="compare-country-meta compare-country-official">${escapeHtml(country.general?.officialName || country.name)}</div>
          <div class="compare-country-meta">${escapeHtml(translateContinentName(country.continent))}</div>
          <div class="compare-country-meta">${escapeHtml(country.politics?.system || t("noData"))}</div>
          <div class="compare-country-meta">${escapeHtml(getCountryBlocLabel(country))}</div>
          <div class="compare-country-meta">${escapeHtml(benchmark.label)}</div>
          <div class="compare-benchmark-grid">
            <div class="compare-benchmark-card">
              <strong>${t("comparePopulation")}</strong>
              <span>${renderGap(country.general?.population, benchmark.populationAvg, benchmark.populationUnit)}</span>
            </div>
            <div class="compare-benchmark-card">
              <strong>${t("compareGdpPerCapita")}</strong>
              <span>${renderGap(country.economy?.gdpPerCapita, benchmark.gdpPcAvg, "US$")}</span>
            </div>
          </div>
        </div>
      `;
    }).join("");
  }

  function normalizeText(value = "") {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function getMetricValue(country, metric) {
    const values = {
      population: country.general?.population || 0,
      gdp: country.economy?.gdp || 0,
      gdpPerCapita: country.economy?.gdpPerCapita || 0,
      inflation: country.economy?.inflation || 0,
      military: country.military?.active || country.military?.activePersonnel || 0,
      reserve: country.military?.reserve || 0,
      conflicts: (country.military?.conflicts || country.conflicts || []).length,
      organizations: (country.politics?.organizations || []).length,
      rivals: (country.politics?.rivals || []).length,
      languages: (country.general?.languages || []).length
    };
    return values[metric] || 0;
  }

  function buildComparisonModel(codes, countriesData) {
    const countries = codes.map(code => ({ code, country: countriesData[code] })).filter(item => item.country);
    const metrics = ["population", "gdp", "gdpPerCapita", "inflation", "military", "conflicts", "organizations", "rivals", "languages"];
    const metricRows = metrics.map(metric => {
      const values = countries.map(item => ({ ...item, value: getMetricValue(item.country, metric) }));
      const max = Math.max(...values.map(item => item.value), 0);
      const min = Math.min(...values.map(item => item.value), 0);
      const leader = values.find(item => item.value === max);
      return { metric, values, max, min, leader, spread: max - min };
    });
    const similarities = [
      ["continent", item => item.country.continent],
      ["system", item => item.country.politics?.system],
      ["religion", item => item.country.religion?.summary]
    ]
      .map(([key, getter]) => ({ key, values: countries.map(getter).filter(Boolean) }))
      .filter(item => item.values.length > 1 && new Set(item.values.map(normalizeText)).size === 1)
      .map(item => ({ key: item.key, value: item.values[0] }));
    const differences = metricRows
      .filter(row => row.spread > 0)
      .sort((a, b) => b.spread - a.spread)
      .slice(0, 5);
    return { countries, metricRows, similarities, differences };
  }

  function formatMetric(metric, value, helpers) {
    const { formatNumber, compactNumber, formatInflation } = helpers;
    if (metric === "gdp") return `US$ ${compactNumber(value)}`;
    if (metric === "gdpPerCapita") return `US$ ${formatNumber(Math.round(value))}`;
    if (metric === "inflation") return formatInflation(value);
    return formatNumber(Math.round(value));
  }

  function metricLabel(metric, language = "es") {
    const labels = {
      population: language === "en" ? "Population" : "Poblacion",
      gdp: "PBI",
      gdpPerCapita: language === "en" ? "GDP pc" : "PBI pc",
      inflation: language === "en" ? "Inflation" : "Inflacion",
      military: language === "en" ? "Military" : "Militar",
      reserve: language === "en" ? "Reserve" : "Reserva",
      conflicts: language === "en" ? "Conflicts" : "Conflictos",
      organizations: language === "en" ? "Organizations" : "Organizaciones",
      rivals: language === "en" ? "Rivals" : "Rivales",
      languages: language === "en" ? "Languages" : "Idiomas"
    };
    return labels[metric] || metric;
  }

  function buildProfessionalSections(model, helpers) {
    const { language, escapeHtml, getFlagEmoji, formatNumber } = helpers;
    const diffMarkup = model.differences.map(row => `
      <div class="compare-mini-chart">
        <strong>${escapeHtml(metricLabel(row.metric, language))}</strong>
        ${row.values.map(item => {
          const width = row.max ? (item.value / row.max) * 100 : 0;
          return `<span><b>${getFlagEmoji(item.code)} ${escapeHtml(item.country.name)}</b><i style="width:${width}%"></i><em>${escapeHtml(formatMetric(row.metric, item.value, helpers))}</em></span>`;
        }).join("")}
      </div>
    `).join("");
    const similarityMarkup = model.similarities.length
      ? model.similarities.map(item => `<span class="country-meta-pill"><b>${escapeHtml(item.key)}:</b> ${escapeHtml(item.value)}</span>`).join("")
      : `<span class="country-meta-pill">${language === "en" ? "No strong similarities in the selected fields" : "Sin similitudes fuertes en los campos seleccionados"}</span>`;
    const explanationMarkup = model.metricRows.slice(0, 7).map(row => `
      <div><b>${escapeHtml(metricLabel(row.metric, language))}:</b> ${row.leader ? `${getFlagEmoji(row.leader.code)} ${escapeHtml(row.leader.country.name)}` : "s/d"} · ${language === "en" ? "gap" : "brecha"} ${formatNumber(Math.round(row.spread || 0))}</div>
    `).join("");
    return `
      <div class="compare-row compare-summary-row">
        <strong>${language === "en" ? "Highlighted differences" : "Diferencias destacadas"}</strong>
        <div class="compare-values">${diffMarkup}</div>
      </div>
      <div class="compare-row compare-summary-row">
        <strong>${language === "en" ? "Similarities" : "Similitudes"}</strong>
        <div class="compare-values compare-pill-row">${similarityMarkup}</div>
      </div>
      <div class="compare-row compare-summary-row">
        <strong>${language === "en" ? "Metric explanation" : "Explicacion por metrica"}</strong>
        <div class="compare-values">${explanationMarkup}</div>
      </div>
    `;
  }

  function buildComparisonRows(codes, countries, getBenchmark, language) {
    const en = language === "en";
    const label = (es, english) => en ? english : es;
    const rows = [en
      ? ["Country", "Indicator", "Value", "Unit", "Observation date", "Section sources", "Section quality", "Estimate status", "Reference", "Reference value", "Absolute gap", "Percentage gap"]
      : ["País", "Indicador", "Valor", "Unidad", "Fecha de observación", "Fuentes de la sección", "Calidad de la sección", "Estado de estimación", "Referencia", "Valor de referencia", "Diferencia absoluta", "Diferencia porcentual"]];
    const positive = value => typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;
    const unknown = label("Desconocido", "Unknown");
    for (const code of codes) {
      const country = countries[code];
      if (!country) continue;
      const reference = getBenchmark(country);
      const quality = country.metadata?.quality;
      for (const [section, field, name, unit, mean] of [
        ["general", "population", label("Población", "Population"), label("personas", "people"), reference.populationAvg],
        ["economy", "gdpPerCapita", label("PBI per cápita", "GDP per capita"), label("US$ corrientes por persona", "current US$ per person"), reference.gdpPcAvg]
      ]) {
        const value = positive(country[section]?.[field]);
        const average = positive(mean);
        const gap = value !== null && average !== null ? value - average : null;
        const key = `${section}.${field}`;
        const status = value === null ? unknown : quality?.estimatedFields?.includes(key) ? label("Estimado", "Estimated")
          : quality?.confirmedFields?.includes(key) ? label("Confirmado en la ficha", "Confirmed in profile") : unknown;
        rows.push([country.name, name, value, unit, null, country.metadata?.sources?.[section]?.join(" | ") || unknown,
          quality?.sectionStatus?.[section] || unknown, status, reference.label, average, gap, gap === null ? null : gap / average * 100]);
      }
    }
    return rows;
  }

  function buildComparisonCsv(codes, countries, getBenchmark, language) {
    return serializeComparisonCsv(buildComparisonRows(codes, countries, getBenchmark, language));
  }

  function serializeComparisonCsv(rows) {
    function cell(value) {
      if (value === null || value === undefined) return "";
      if (typeof value === "number" && Number.isFinite(value)) return String(value);
      let text = String(value);
      if (/^[\s\u200b\ufeff]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    }
    return rows.map(row => row.map(cell).join(",")).join("\r\n") + "\r\n";
  }

  function getPresetCountries(preset, countriesData) {
    const presets = {
      south_america: ["ARG", "BRA", "CHL", "URY", "PRY"],
      powers: ["USA", "CHN", "RUS", "IND", "DEU"],
      conflicts: ["UKR", "RUS", "ISR", "IRN", "YEM"],
      teachers: ["ARG", "BRA", "USA"]
    };
    return (presets[preset] || []).filter(code => countriesData[code]);
  }

  const bilateralEvidence = {
    "ARG:BRA": [
      ["history", "1985-11-30", "Declaración de Iguazú", "Iguaçu Declaration",
        "Declaración conjunta sobre cooperación e integración", "Joint declaration on cooperation and integration",
        "Itamaraty", "https://concordia.itamaraty.gov.br/acordo/3329?IdEnvolvido=19&page=22&tipoPesquisa=2"],
      ["agreements", "1988-11-29", "Tratado de Integración, Cooperación y Desarrollo", "Treaty on Integration, Cooperation and Development",
        "Tratado firmado en Buenos Aires y aprobado por la Ley 23.695", "Treaty signed in Buenos Aires and approved by Law 23.695",
        "Argentina · Ley 23.695", "https://www.argentina.gob.ar/normativa/nacional/ley-23695-97/texto"],
      ["trade", "2024", "Intercambio de bienes Argentina–Brasil", "Argentina–Brazil goods trade",
        "Informe anual de exportaciones e importaciones de bienes. Fuente estadística: INDEC.", "Annual report on goods exports and imports. Statistical source: INDEC.",
        "Cancillería argentina · CEI", "https://cancilleria.gob.ar/userfiles/ut/analisis_del_comercio_de_bienes_de_la_argentina_en_2024-engl-bilingue_0.pdf#page=19"]
    ]
  };

  function buildBilateralMetrics(left, right) {
    return [
      ["general", "population", "Población", "Population", "personas", "people"],
      ["economy", "gdp", "PBI nominal", "Nominal GDP", "US$ corrientes", "current US$"],
      ["economy", "gdpPerCapita", "PBI per cápita", "GDP per capita", "US$ corrientes por persona", "current US$ per person"]
    ].map(([section, field, es, en, unitEs, unitEn]) => {
      const positive = value => Number.isFinite(value) && value > 0 ? value : null;
      const a = positive(left?.[section]?.[field]);
      const b = positive(right?.[section]?.[field]);
      return { field, es, en, unitEs, unitEn, a, b, gap: a === null || b === null ? null : a - b };
    });
  }

  function mountBilateral(root, options) {
    const { countries, initial, language, loadCountry, compareOrganizations, escapeHtml: text, safeUrl,
      formatNumber, openProfile, openAtlas, openStats, isCurrent, loadTrade, signal, save } = options;
    const en = language === "en";
    const say = (es, english) => en ? english : es;
    const entries = Object.entries(countries).filter(([, profile]) => profile?.name)
      .sort((a, b) => a[1].name.localeCompare(b[1].name, language));
    const names = new Map(entries.map(([code, profile]) => [code, profile.name]));
    const select = (field, position) => `<label>${position}<select name="${field}">
      <option value="">${say("Elegí un país", "Choose a country")}</option>
      ${entries.map(([code, profile]) => `<option value="${text(code)}">${text(profile.name)}</option>`).join("")}</select></label>`;
    root.innerHTML = `<form class="bilateral-controls">
      ${select("left", say("Primer país", "First country"))}${select("right", say("Segundo país", "Second country"))}
      <button class="panel-action-button" type="submit">${say("Consultar vínculos", "Review links")}</button>
    </form><p data-bilateral-status role="status"></p><div data-bilateral-results></div>`;
    const form = root.querySelector("form");
    const status = root.querySelector("[data-bilateral-status]");
    const output = root.querySelector("[data-bilateral-results]");
    const noData = say("Sin dato", "Unknown");
    const emptyRecord = say("Sin registros en la cobertura disponible.", "No records in the available coverage.");
    const action = (type, code, title) => `<button type="button" class="panel-action-button" data-bilateral-action="${type}" data-code="${text(code)}">${text(title)}</button>`;
    const list = records => records.length ? `<ul>${records.map(record => `<li>${text(record)}</li>`).join("")}</ul>` : `<p>${emptyRecord}</p>`;
    let request = 0;
    let displayed = null;
    let tradeRequest;
    form.elements.left.value = names.has(initial[0]) ? initial[0] : "";
    form.elements.right.value = names.has(initial[1]) ? initial[1] : "";
    form.addEventListener("change", () => {
      tradeRequest?.abort();
      request++;
      displayed = null;
      status.textContent = "";
      output.textContent = "";
    });
    form.addEventListener("submit", async event => {
      event.preventDefault();
      tradeRequest?.abort();
      const codes = [form.elements.left.value, form.elements.right.value];
      if (!codes.every(code => names.has(code)) || codes[0] === codes[1]) {
        status.textContent = say("Elegí dos países distintos.", "Choose two different countries.");
        return;
      }
      const ticket = ++request;
      displayed = null;
      output.textContent = "";
      status.textContent = say("Cargando fichas…", "Loading profiles…");
      const profiles = await Promise.all(codes.map(code => loadCountry(code).catch(() => null)));
      if (ticket !== request || !isCurrent()) return;
      displayed = codes;
      const [left, right] = profiles;
      const [a, b] = codes.map(code => names.get(code));
      const organizations = compareOrganizations(left, right);
      const records = getBilateralEvidence(codes);
      const categories = [
        ["history", say("Vínculos históricos documentados", "Documented historical links")],
        ["agreements", say("Acuerdos bilaterales", "Bilateral agreements")],
        ["trade", say("Comercio documentado", "Documented trade")],
        ["alliances", say("Alianzas formales", "Formal alliances")],
        ["disputes", say("Disputas documentadas", "Documented disputes")]
      ];
      const metricValue = value => value === null ? noData : text(formatNumber(Math.round(value)));
      status.textContent = organizations ? say("Comparación lista.", "Comparison ready.") :
        say("Faltan fichas completas o registros de organizaciones. Podés reintentar.", "Full profiles or organization records are missing. You can retry.");
      output.innerHTML = `<h3 tabindex="-1">${text(a)} · ${text(b)}</h3>
        <p>${codes.map(code => action("profile", code, names.get(code))).join(" ")}
        ${codes.map(code => action("relations", code, `${say("Relaciones", "Relations")} · ${names.get(code)}`)).join(" ")}
        ${codes.map(code => action("atlas", code, `Atlas · ${names.get(code)}`)).join(" ")}
        ${save ? action("save", "", say("Guardar en investigación", "Save to research")) : ""}
        ${options.network ? action("network", "", say("Red de vínculos", "Relationship network")) : ""}
        ${action("statistics", "", say("Comparador estadístico", "Statistical comparison"))}</p>
        <h4>${say("Indicadores de las fichas", "Profile indicators")}</h4>
        <p>${say("La diferencia resta el segundo país al primero. Las fechas pueden diferir o faltar.", "The gap subtracts the second country from the first. Observation dates can differ or be missing.")}</p>
        <ul>${buildBilateralMetrics(left, right).map(row => `<li><strong>${say(row.es, row.en)}</strong> · ${say(row.unitEs, row.unitEn)}
          <ul><li>${text(a)} · ${metricValue(row.a)}</li><li>${text(b)} · ${metricValue(row.b)}</li>
          <li>${say("Diferencia", "Gap")} · ${metricValue(row.gap)}</li></ul></li>`).join("")}</ul>
        <h4>${say("Organizaciones registradas", "Recorded organizations")}</h4>
        <p>${say("Las membresías verificadas se cruzan por identificador y vigencia. Los demás registros usan el nombre de la ficha.",
          "Verified memberships are matched by identifier and current status. Other records use the name in the profile.")}</p>
        ${organizations ? [[say("Compartidas", "Shared"), organizations.shared],
          [`${say("Solo", "Only")} ${a}`, organizations.leftOnly], [`${say("Solo", "Only")} ${b}`, organizations.rightOnly]]
          .map(([title, rows]) => `<details><summary>${text(title)} · ${rows.length}</summary>${list(rows)}</details>`).join("") :
          `<p>${emptyRecord}</p>`}
        <h4>${say("Relaciones directas y fuentes", "Direct links and sources")}</h4>
        ${categories.map(([category, title]) => {
          const found = records.filter(row => row[0] === category);
          return `<details${found.length ? " open" : ""}><summary>${text(title)} · ${found.length}</summary>
            ${found.length ? `<ul>${found.map(([, date, es, english, contextEs, contextEn, source, url]) =>
              `<li>${text(date)} · <strong>${text(say(es, english))}</strong><p>${text(say(contextEs, contextEn))}
                <a href="${text(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${text(source)}</a></p></li>`).join("")}</ul>` :
              `<p>${emptyRecord}</p>`}</details>`;
        }).join("")}
        ${loadTrade && codes.includes("ARG") && codes.includes("BRA") ? `<div data-bilateral-trade><button type="button" class="panel-action-button" data-load-bilateral-trade>${say("Ver comercio de mercancías de INDEC", "View INDEC merchandise trade")}</button><p role="status"></p></div>` : ""}
        <p>${say("La cobertura bilateral curada es inicial. Consultá los enlaces para revisar el alcance y la vigencia de cada documento.",
          "The curated bilateral coverage is preliminary. Follow the sources for each document’s scope and current status.")}</p>`;
      output.querySelector("h3").focus();
    });
    output.addEventListener("click", async event => {
      const button = event.target.closest("[data-load-bilateral-trade]");
      if (!button || signal?.aborted) return;
      const host = button.closest("[data-bilateral-trade]");
      const status = host.querySelector("[role=status]");
      tradeRequest?.abort();
      tradeRequest = new AbortController();
      const owner = signal ? AbortSignal.any([signal, tradeRequest.signal]) : tradeRequest.signal;
      button.disabled = true;
      status.textContent = say("Cargando datos de INDEC…", "Loading INDEC data…");
      try {
        if (!await loadTrade(host, owner) && !owner.aborted) throw new Error("INDEC data unavailable");
      } catch {
        if (!owner.aborted) status.textContent = say("No se pudo cargar INDEC. Volvé a intentar.", "Could not load INDEC data. Try again.");
      } finally {
        button.disabled = false;
      }
    });
    output.addEventListener("click", event => {
      const button = event.target.closest("[data-bilateral-action]");
      if (!button || !displayed) return;
      const { bilateralAction, code } = button.dataset;
      if (bilateralAction === "statistics") openStats(displayed);
      else if (bilateralAction === "network") options.network([...displayed]);
      else if (bilateralAction === "save") save?.([...displayed]);
      else if (!displayed.includes(code)) return;
      else if (bilateralAction === "atlas") openAtlas(code);
      else if (bilateralAction === "profile" || bilateralAction === "relations") openProfile(code, bilateralAction === "relations");
    });
    if (form.elements.left.value && form.elements.right.value && form.elements.left.value !== form.elements.right.value) form.requestSubmit();
  }

  function getBilateralEvidence(codes) {
    const key = [...codes].sort().join(":");
    return Object.hasOwn(bilateralEvidence, key) ? bilateralEvidence[key] : [];
  }

  window.GeoRiskCompareUI = {
    buildCompareChips,
    buildLightCards,
    buildCountryCards,
    benchmarkMean,
    buildComparisonCsv,
    serializeComparisonCsv,
    buildComparisonRows,
    buildComparisonModel,
    buildProfessionalSections,
    getPresetCountries,
    buildBilateralMetrics,
    getBilateralEvidence,
    mountBilateral
  };
})();
