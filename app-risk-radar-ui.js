(() => {
  const components = [
    ["conflictExposure", "Exposición histórica", "Recorded conflict exposure", 100, "0.28",
      "min(100, 14 × registros de conflictos)", "min(100, 14 × conflict records)"],
    ["militaryPressure", "Personal activo", "Active personnel", 100, "0.18",
      "min(100, 13 × log10(personal activo + 1))", "min(100, 13 × log10(active personnel + 1))"],
    ["rivalryPressure", "Rivalidades y disputas", "Rivalries and disputes", 100, "0.20",
      "min(100, 18 × (rivalidades actuales únicas + disputas))", "min(100, 18 × (unique current rivalries + disputes))"],
    ["economicStress", "Estrés económico", "Economic stress", 100, "0.18",
      "min(100, 2.2 × max(0, inflación %) + max(0, 28000 − PBI per cápita en US$ corrientes) / 700)",
      "min(100, 2.2 × max(0, inflation %) + max(0, 28000 − GDP per capita in current US$) / 700)"],
    ["diplomaticBuffer", "Vínculos diplomáticos", "Diplomatic ties", 35, "−0.35",
      "min(35, 0.7 × registros de organizaciones + 0.35 × alcance diplomático)",
      "min(35, 0.7 × organization records + 0.35 × diplomatic reach)"]
  ];
  const referenceWeights = [28, 18, 20, 18, 35];
  const referenceMagnitude = referenceWeights.reduce((sum, weight) => sum + weight, 0) / 100;

  function evaluateRadarScenario(weights, values) {
    if (!Array.isArray(weights) || weights.length !== components.length ||
      weights.some(weight => !Number.isFinite(weight) || weight < 0)) return null;
    const sum = weights.reduce((total, weight) => total + weight, 0);
    if (!Number.isFinite(sum) || sum <= 0) return null;
    const shares = weights.map(weight => weight / sum);
    const inputs = components.map(([key, , , max]) => {
      const value = values?.[key];
      return Number.isFinite(value) && value >= 0 && value <= max ? value : null;
    });
    const result = inputs.includes(null) ? null :
      Math.min(100, Math.max(0, inputs.reduce((total, value, i) =>
        total + value * shares[i] * (i === 4 ? -1 : 1), 0) * referenceMagnitude));
    return { sum, shares, result };
  }

  function renderScenario(say) {
    return `<details class="help-section" data-radar-scenario>
      <summary>${say("Ponderaciones experimentales", "Experimental weights")}</summary>
      <p>${say("Elegí magnitudes relativas. El aporte diplomático se resta. El cálculo exige los cinco componentes incluso con un peso cero. El experimento conserva el factor total 1,19 y se limita a 0–100.",
        "Choose relative magnitudes. The diplomatic contribution is subtracted. Calculation requires all five components even with a zero weight. The experiment retains the total factor 1.19 and is clipped to 0–100.")}</p>
      <form class="radar-scenario-controls" novalidate>
        ${components.map(([, es, en], index) => `<label>${say(es, en)} · ${say("original", "original")} ${referenceWeights[index]}
          <input type="number" min="0" step="any" required value="${referenceWeights[index]}"></label>`).join("")}
        <button type="submit" class="panel-action-button">${say("Calcular escenario", "Calculate scenario")}</button>
        <button type="button" class="panel-action-button" data-normalize-weights>${say("Normalizar a 100", "Normalize to 100")}</button>
        <button type="reset" class="panel-action-button">${say("Restablecer pesos", "Restore weights")}</button>
      </form><p data-radar-scenario-result role="status"></p>
    </details>`;
  }

  function bindRadarScenario(root, values, language, { weights, save } = {}) {
    const section = root.querySelector("[data-radar-scenario]");
    if (!section) return;
    const form = section.querySelector("form");
    const inputs = [...form.querySelectorAll("input")];
    const status = section.querySelector("[role=status]");
    const say = (es, en) => language === "en" ? en : es;
    const display = value => value === null ? say("sin total por cobertura insuficiente", "total unavailable due to coverage") : `${Math.round(value)}/100`;
    const formatSum = new Intl.NumberFormat(language === "en" ? "en" : "es", { maximumFractionDigits: 6 });
    const read = () => evaluateRadarScenario(inputs.map(input => input.valueAsNumber), values);
    const invalid = input => !Number.isFinite(input.valueAsNumber) || input.valueAsNumber < 0;
    const showError = () => {
      for (const input of inputs) {
        if (invalid(input)) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
      }
      status.textContent = say("Ingresá cinco números no negativos con suma positiva y finita.", "Enter five nonnegative numbers with a positive finite sum.");
      inputs.find(invalid)?.focus();
    };
    const show = scenario => {
      if (!scenario) {
        showError();
        return;
      }
      for (const input of inputs) input.removeAttribute("aria-invalid");
      status.textContent = say(
        `Suma ${formatSum.format(scenario.sum)} · Referencia de GeoRisk ${display(values.risk)} · Escenario experimental ${display(scenario.result)}`,
        `Sum ${formatSum.format(scenario.sum)} · GeoRisk reference ${display(values.risk)} · Experimental scenario ${display(scenario.result)}`);
    };
    form.addEventListener("submit", event => { event.preventDefault(); show(read()); });
    form.addEventListener("input", event => {
      if (inputs.includes(event.target) && !invalid(event.target)) event.target.removeAttribute("aria-invalid");
      const scenario = read();
      status.textContent = scenario ? say(`Suma ${formatSum.format(scenario.sum)}`, `Sum ${formatSum.format(scenario.sum)}`) :
        say("Suma no válida", "Invalid sum");
    });
    form.querySelector("[data-normalize-weights]").addEventListener("click", () => {
      const scenario = read();
      if (!scenario) { show(null); return; }
      const normalized = scenario.shares.map(share => Math.round(share * 100000000));
      const largest = normalized.indexOf(Math.max(...normalized));
      normalized[largest] += 100000000 - normalized.reduce((total, part) => total + part, 0);
      inputs.forEach((input, i) => { input.value = String(normalized[i] / 1000000); });
      show(read());
    });
    form.addEventListener("reset", () => show(evaluateRadarScenario(referenceWeights, values)));
    if (evaluateRadarScenario(weights, values)) {
      inputs.forEach((input, index) => { input.value = String(weights[index]); });
      section.open = true;
    }
    if (save) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "panel-action-button";
      button.dataset.saveResearchRadar = "";
      button.textContent = say("Guardar escenario en investigación", "Save scenario to research");
      button.addEventListener("click", () => {
        const scenario = read();
        if (scenario) save(inputs.map(input => input.valueAsNumber));
        else show(null);
      });
      form.append(button);
    }
    show(read());
  }

  const radarInputs = {
    conflictExposure: [["military", "conflictCount", "Registros de conflictos", "Conflict records"]],
    militaryPressure: [["military", "active", "Personal activo", "Active personnel"]],
    rivalryPressure: [
      ["relations", "currentRivals", "Rivalidades actuales", "Current rivalries"],
      ["relations", "disputedTerritories", "Disputas territoriales", "Territorial disputes"]
    ],
    economicStress: [
      ["economy", "inflation", "Inflación", "Inflation"],
      ["economy", "gdpPerCapita", "PBI per cápita", "GDP per capita"]
    ],
    diplomaticBuffer: [
      ["politics", "organizations", "Organizaciones", "Organizations"],
      ["relations", "blocs", "Bloques", "Blocs"]
    ]
  };

  function renderInputEvidence(country, component, say, text, safeUrl) {
    const metadata = country.metadata ?? {};
    const quality = metadata.quality ?? {};
    const labels = {
      curated: say("Curada", "Curated"), confirmed: say("Confirmada", "Confirmed"),
      base: say("Base", "Baseline"), mixed: say("Mixta", "Mixed"), fallback: say("De respaldo", "Fallback")
    };
    const inputs = radarInputs[component];
    const rows = inputs.map(([section, field, es, english]) => {
      const record = section === "relations" ? country.politics?.relations : country[section];
      const fieldPath = section === "relations" ? `politics.relations.${field}` : `${section}.${field}`;
      const value = record?.[field];
      const observed = record?.[`${field}Year`];
      const isArrayInput = section === "relations" || field === "organizations";
      const exists = isArrayInput ? Array.isArray(value) : Number.isFinite(value);
      const estimate = quality.estimatedFields?.includes(fieldPath);
      const indexOnly = metadata.isIndex && isArrayInput;
      const signInvalid = field === "active" && value < 0 || field === "gdpPerCapita" && value <= 0;
      const excludesEstimate = component === "economicStress" || component === "militaryPressure";
      const status = indexOnly ? say("Requiere la ficha completa", "Requires full profile") :
        !exists ? say("Dato ausente", "Missing value") :
        estimate && excludesEstimate ? say("Estimación excluida del cálculo", "Estimate excluded from calculation") :
        signInvalid ? say("Valor fuera del rango del método", "Value outside the method’s range") :
        estimate ? say("Estimado en la ficha", "Estimated in profile") :
        quality.confirmedFields?.includes(fieldPath) ? say("Confirmado en la ficha", "Confirmed in profile") :
        quality.curatedFields?.includes(fieldPath) ? say("Curado en la ficha", "Curated in profile") :
        say("Calidad individual sin declarar", "Field quality not declared");
      const when = !indexOnly && exists && Number.isInteger(observed) && observed > 0 && observed <= 9999 ?
        String(observed) : say("Año de observación sin documentar", "Observation year undocumented");
      return `<li><strong>${say(es, english)}</strong> · ${text(status)} · ${text(when)}</li>`;
    }).join("");
    const sections = new Set(inputs.map(([section]) => section));
    const sectionNames = { military: say("Militar", "Military"), economy: say("Economía", "Economy"),
      politics: say("Política", "Politics"), relations: say("Relaciones", "Relations") };
    const sources = Array.from(sections, section => {
      const refs = metadata.sources?.[section];
      const state = metadata.provenance?.sections?.[section]?.status ?? quality.sectionStatus?.[section];
      const qualityName = Object.hasOwn(labels, state) ? labels[state] : say("Calidad de sección sin declarar", "Section quality not declared");
      const names = Array.isArray(refs) && refs.length ? refs.join(" · ") : say("Sin fuente de sección", "No section source");
      return `<li><strong>${sectionNames[section]}</strong> · ${text(qualityName)} · ${text(names)}</li>`;
    }).join("");
    const observation = component === "militaryPressure" ? country.military?.activeObservation : null;
    const observationUrl = safeUrl?.(observation?.url);
    return `<details><summary>${say("Datos usados y procedencia", "Inputs and provenance")}</summary>
      <ul>${rows}</ul>
      ${observationUrl ? `<p>${text(observation.date)} · ${text(observation.definition)} · ${say("Recuento observado de personas", "Observed headcount")} ·
        <a href="${text(observationUrl)}" target="_blank" rel="noopener noreferrer">${text(observation.source)}</a> · ${text(observation.license)}</p>` : ""}
      <p>${say("Fuentes por sección de la ficha", "Sources by profile section")}</p><ul>${sources}</ul></details>`;
  }

  function buildDimensionCards({ selected, isEnglish, formatNumber, escapeHtml }) {
    if (!selected) return "";
    const rows = isEnglish ? [
      ["Economic", selected.economy?.gdp, "GDP · current US$"],
      ["Demographic", selected.general?.population, "Population · people"],
      ["Diplomatic", selected.metadata?.isIndex ? null : selected.politics?.organizations?.length, "Organization records"],
      ["Institutional", selected.politics?.system, "Recorded political system"],
      ["Defence and security", selected.military?.active, "Active personnel · people"]
    ] : [
      ["Económica", selected.economy?.gdp, "PBI · US$ corrientes"],
      ["Demográfica", selected.general?.population, "Población · personas"],
      ["Diplomática", selected.metadata?.isIndex ? null : selected.politics?.organizations?.length, "Registros de organizaciones"],
      ["Institucional", selected.politics?.system, "Sistema político registrado"],
      ["Defensa y seguridad", selected.military?.active, "Personal activo · personas"]
    ];
    const fields = ["economy.gdp", "general.population", "politics.organizations", "politics.system", "military.active"];
    const estimates = selected.metadata?.quality?.estimatedFields || [];
    return rows.map(([dimension, value, unit], index) => {
      const display = Number.isFinite(value) ? formatNumber(value) : value || (isEnglish ? "Unknown" : "Sin datos");
      const estimated = estimates.includes(fields[index]) ? (isEnglish ? " · estimate" : " · estimación") : "";
      return `<article><strong>${dimension}</strong><span>${unit}</span><span>${escapeHtml(display)}${estimated}</span></article>`;
    }).join("");
  }

  function renderRiskRadarPanelContent({ language, selected, selectedComponents, formatNumber, escapeHtml, safeUrl }) {
    const en = language === "en";
    const say = (es, english) => en ? english : es;
    return `
      <p class="data-source-note">${say(
        "Los indicadores describen registros del perfil. El radar es un cálculo exploratorio para revisar datos y su cobertura. Quedan fuera los pronósticos de guerras y crisis.",
        "Indicators describe profile records. The radar is an exploratory calculation for reviewing data and coverage. War and crisis forecasting is outside its scope."
      )}</p>
      ${selected ? `
        <div class="help-section">
          <h3>${escapeHtml(selected.name)}</h3>
          <div class="risk-dimension-grid">${buildDimensionCards({ selected, isEnglish: en, formatNumber, escapeHtml })}</div>
        </div>
        <div class="help-section">
          <h3>${say("Desglose del radar", "Radar breakdown")}</h3>
          <div class="tool-stat-note">
            <strong>${say("Resultado de referencia", "Reference result")} · ${selectedComponents.risk === null
              ? say("Cobertura insuficiente para el total", "Insufficient coverage for a total") : `${formatNumber(Math.round(selectedComponents.risk))}/100`}</strong>
            <div>${say("Componentes calculables", "Calculable components")} ${selectedComponents.coverage}/5</div>
          </div>
          <ul data-radar-components>${components.map(([key, es, english, max]) => {
            const value = selectedComponents[key];
            return `<li data-radar-component="${key}"><strong>${say(es, english)}</strong> · ${value === null
              ? say("No calculable", "Not calculable")
              : say("Calculable", "Calculable") + ` · ${formatNumber(Math.round(value))}/${max}`}
              ${renderInputEvidence(selected, key, say, escapeHtml, safeUrl)}</li>`;
          }).join("")}</ul>
          <p>${say("Los valores por componente se pueden consultar por separado. Las fuentes corresponden a secciones y la fecha de actualización de la ficha no indica el año de cada dato.",
            "Component values can be reviewed separately. Sources are listed by section, and the profile update date does not indicate the year of each input.")}</p>
          ${renderScenario(say)}
        </div>` : `<p>${say("Seleccioná un país en el mapa para consultar sus indicadores.", "Select a country on the map to inspect its indicators.")}</p>`}
      <details class="help-section">
        <summary>${say("Fórmulas, ponderaciones y fuentes", "Formulas, weights and sources")}</summary>
        <p>${say(
          "El total suma los cinco componentes multiplicados por su coeficiente y acota el resultado al intervalo 0–100. El total requiere datos para los cinco componentes.",
          "The total sums the five components multiplied by their coefficients and clamps the result to 0–100. A total requires all five components."
        )}</p>
        <ul>${components.map(([, es, english, max, weight, formulaEs, formulaEn]) =>
          `<li><strong>${say(es, english)}</strong> (0–${max}, × ${weight}) · ${say(formulaEs, formulaEn)}</li>`).join("")}</ul>
        <p>${say(
          "Alcance diplomático = organizaciones + bloques únicos + vínculos militares, económicos y diplomáticos catalogados + hasta seis rivalidades + disputas únicas.",
          "Diplomatic reach = organizations + unique blocs + recorded military, economic and diplomatic ties + up to six rivalries + unique disputes."
        )}</p>
        <p>${say(
          "Fuentes por sección en la ficha (Economía, Militar, Política y Relaciones). Los períodos pueden diferir y algunas observaciones carecen de año. El contador de conflictos mide cobertura del catálogo histórico, que puede incluir guerras y episodios. La cobertura indica entradas utilizables, no calidad, vigencia ni comparabilidad.",
          "Section sources are in the profile (Economy, Military, Politics and Relations). Reference periods can differ and some records lack a year. The conflict count reflects historical catalogue coverage, which can include wars and episodes. Coverage counts usable inputs and does not certify quality, timeliness or comparability."
        )}</p>
        <p>${say(
          "Las capas militar, económica y territorial muestran su componente. La diplomática muestra 100 − 2.35 × vínculos diplomáticos. El sistema político se presenta como una categoría descriptiva.",
          "Military, economic and territorial layers show their corresponding component. The diplomatic layer shows 100 − 2.35 × diplomatic ties. Political system appears as a descriptive category."
        )}</p>
      </details>
      <details class="help-section">
        <summary>${say("Índice geopolítico de la capa temática", "Geopolitical index map layer")}</summary>
        <p>${say(
          "Combina escala económica, demografía, personal activo y recuentos de catálogo. El índice usa 0 como sustituto cuando faltan las tres variables de escala y los recuentos dependen de los registros disponibles. Compará los insumos y revisá sus fuentes en la ficha antes de interpretar el valor.",
          "The index combines economic scale, demographics, active personnel and catalogue counts. It substitutes 0 for a missing scale input, and counts depend on the available records. Inspect the inputs and their profile sources before interpreting the value."
        )}</p>
        <ul>
          <li>${say("PBI en US$ corrientes", "GDP in current US$")} · min(30, 2.65 × log10(PBI + 1))</li>
          <li>${say("Población", "Population")} · min(20, 2.05 × log10(${say("población", "population")} + 1))</li>
          <li>${say("Personal activo", "Active personnel")} · min(16, 2.6 × log10(${say("personal", "personnel")} + 1))</li>
          <li>${say("Recuentos de ficha", "Profile counts")} · min(12, 0.35 × ${say("organizaciones", "organizations")}) +
            min(8, 0.65 × ${say("agrupaciones históricas o registros de conflicto", "historical groups or conflict records")}) +
            min(6, 0.55 × ${say("rivalidades actuales", "current rivalries")}) + min(8, 1.25 × ${say("bloques únicos", "unique blocs")})</li>
        </ul>
        <p>${say("La suma se acota a 0–100. La capa usa un criterio distinto al radar.", "The sum is clamped to 0–100. This layer uses a separate method from the radar.")}</p>
      </details>`;
  }

  window.GeoRiskRiskRadarUi = { renderRiskRadarPanelContent, bindRadarScenario, evaluateRadarScenario, components };
})();
