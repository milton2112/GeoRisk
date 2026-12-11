const COUNTRY_PANEL_PROVENANCE_LABELS = {
  es: {
    general: "General", history: "Historia", economy: "Economia", military: "Militar",
    politics: "Politica", religion: "Religion", symbols: "Simbolos", relations: "Relaciones",
    sections: "Secciones", code: "Codigo", updatedAt: "Actualizado", flags: "Indicadores",
    base: "Revision pendiente", curated: "Revisado internamente", confirmed: "Declarado confirmado",
    mixed: "Mixto: incluye estimaciones", fallback: "Dato de respaldo"
  },
  en: {
    general: "General", history: "History", economy: "Economy", military: "Military",
    politics: "Politics", religion: "Religion", symbols: "Symbols", relations: "Relations",
    sections: "Sections", code: "Code", updatedAt: "Updated", flags: "Flags",
    base: "Review pending", curated: "Internally reviewed", confirmed: "Reported as confirmed",
    mixed: "Mixed: includes estimates", fallback: "Fallback data"
  }
};

const COUNTRY_FAVORITES_STORAGE_KEY = "geo-risk-country-favorites";

function escapeCountryLoadingText(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function getProvenanceLabel(value, language) {
  const labels = COUNTRY_PANEL_PROVENANCE_LABELS[language] || COUNTRY_PANEL_PROVENANCE_LABELS.es;
  return Object.hasOwn(labels, value) ? labels[value] : String(value);
}

function getCountryPanelQualityScore(country) {
  const score = country?.metadata?.quality?.score;
  return Number.isFinite(score) ? Math.min(100, Math.max(0, Math.round(score))) : null;
}

function formatProvenanceValue(value, language = "es", depth = 0) {
  if (value === null || value === undefined || value === "") {
    return language === "en" ? "No data" : "Sin datos";
  }
  if (typeof value !== "object") {
    return getProvenanceLabel(value, language);
  }
  if (Array.isArray(value)) {
    return value.slice(0, 8).map(item => formatProvenanceValue(item, language, depth + 1)).join(", ");
  }
  if (value.status && typeof value.status !== "object") {
    return getProvenanceLabel(value.status, language);
  }
  if (depth >= 2) {
    return Object.keys(value).slice(0, 8).map(key => getProvenanceLabel(key, language)).join(", ");
  }
  return Object.entries(value)
    .slice(0, 8)
    .map(([key, nested]) => `${getProvenanceLabel(key, language)}: ${formatProvenanceValue(nested, language, depth + 1)}`)
    .join(" | ");
}

function getInteractionTrigger(event, selector) {
  return typeof event?.target?.closest === "function"
    ? event.target.closest(selector)
    : null;
}

function replaceProfileContent(panel, html, { preserveNavigationFocus = false, preserveSeries = false } = {}) {
  const focused = panel.ownerDocument.activeElement;
  const section = preserveNavigationFocus && panel.contains(focused) ? focused?.dataset.countryNav : null;
  const existingSeries = preserveSeries ? panel.querySelector("[data-country-series]") : null;
  const seriesButton = existingSeries?.querySelector("[data-load-country-series]");
  const keepSeries = existingSeries && (!seriesButton || seriesButton.disabled);
  const focusInSeries = keepSeries && focused && existingSeries.contains(focused);
  const existingTrade = preserveSeries ? panel.querySelector("[data-country-trade]") : null;
  const tradeButton = existingTrade?.querySelector("[data-load-country-trade]");
  const keepTrade = existingTrade && (!tradeButton || tradeButton.disabled);
  panel.innerHTML = html;
  const placeholder = keepSeries ? panel.querySelector("[data-country-series]") : null;
  if (placeholder) {
    placeholder.replaceWith(existingSeries);
    if (focusInSeries) focused.focus({ preventScroll: true });
  }
  const tradePlaceholder = keepTrade ? panel.querySelector("[data-country-trade]") : null;
  if (tradePlaceholder) {
    tradePlaceholder.replaceWith(existingTrade);
    if (focused && existingTrade.contains(focused)) focused.focus({ preventScroll: true });
  }
  if (section) {
    const replacement = [...panel.querySelectorAll("[data-country-nav]")]
      .find(button => button.dataset.countryNav === section && !button.disabled);
    replacement?.focus({ preventScroll: true });
  }
  return Boolean(placeholder);
}

function readFavoriteCodes(storage) {
  try {
    const value = JSON.parse(storage?.getItem(COUNTRY_FAVORITES_STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.filter(code => typeof code === "string") : [];
  } catch {
    return [];
  }
}

async function handleInteraction(event, options = {}) {
  const state = options.getState?.() || {};
  const language = options.getLanguage?.() || "es";
  const getTrigger = selector => getInteractionTrigger(event, selector);

  const retryTrigger = getTrigger("[data-country-retry]");
  if (retryTrigger) {
    if (state.type === "country" && !retryTrigger.disabled) {
      retryTrigger.disabled = true;
      try {
        await options.openCountryByCode?.(state.code, state.fallbackName, { focusMap: false });
      } finally {
        retryTrigger.disabled = false;
      }
    }
    return true;
  }

  const openCountryTrigger = getTrigger("[data-open-country]");
  if (openCountryTrigger) {
    await options.openCountryByCode?.(
      openCountryTrigger.dataset.openCountry,
      openCountryTrigger.textContent?.trim() || ""
    );
    return true;
  }

  const deferredSectionTrigger = getTrigger("[data-country-load-section]");
  if (deferredSectionTrigger) {
    if (deferredSectionTrigger.disabled) return true;
    deferredSectionTrigger.disabled = true;
    try {
      await options.activateCountrySection?.(deferredSectionTrigger.dataset.countryLoadSection);
    } finally {
      deferredSectionTrigger.disabled = false;
    }
    return true;
  }

  const countryNavTrigger = getTrigger("[data-country-nav]");
  if (countryNavTrigger) {
    await options.activateCountrySection?.(countryNavTrigger.dataset.countryNav);
    return true;
  }

  const countryViewModeButton = getTrigger("[data-country-view-mode]");
  if (countryViewModeButton) {
    state.countryViewMode = countryViewModeButton.dataset.countryViewMode || "full";
    state.timelineMode = state.countryViewMode === "teaching" ? "teaching" : "full";
    options.rerenderCurrentPanel?.();
    return true;
  }

  const countryFavoriteButton = getTrigger("[data-country-favorite]");
  if (countryFavoriteButton) {
    const code = countryFavoriteButton.dataset.countryFavorite;
    const country = options.getCountriesData?.()?.[code];
    if (country) {
      const favorites = readFavoriteCodes(options.storage);
      const nextFavorites = [code, ...favorites.filter(item => item !== code)].slice(0, 24);
      let saved = false;
      try {
        saved = typeof options.storage?.setItem === "function"
          && options.storage.setItem(COUNTRY_FAVORITES_STORAGE_KEY, JSON.stringify(nextFavorites)) !== false;
      } catch {
        // Private browsing or a full quota must not block the country profile.
      }
      options.showToast?.(saved
        ? (language === "en" ? "Country saved as favorite." : "Pais guardado como favorito.")
        : (language === "en" ? "Could not save this favorite on this device." : "No se pudo guardar este favorito en el dispositivo."));
    }
    return true;
  }

  const quickCompareButton = getTrigger("[data-quick-compare]");
  if (quickCompareButton) {
    options.addCountryToCompare?.(quickCompareButton.dataset.quickCompare);
    if ((options.getCompareSelection?.() || []).length >= 2) {
      options.openCompareModal?.();
    } else {
      options.renderComparePanel?.();
      options.showToast?.(language === "en" ? "Add one more country to compare." : "Agrega otro pais para comparar.");
    }
    return true;
  }

  const stateActions = [
    ["[data-timeline-filter]", "timelineFilter", "timelineFilter", "all"],
    ["[data-timeline-century]", "timelineCentury", "timelineCentury", "all"],
    ["[data-timeline-intensity]", "timelineIntensity", "timelineIntensity", "all"],
    ["[data-timeline-relevance]", "timelineRelevance", "timelineRelevance", "all"],
    ["[data-timeline-mode]", "timelineMode", "timelineMode", "full"]
  ];
  for (const [selector, stateKey, dataKey, fallback] of stateActions) {
    const trigger = getTrigger(selector);
    if (trigger) {
      state[stateKey] = trigger.dataset[dataKey] || fallback;
      options.rerenderCurrentPanel?.();
      return true;
    }
  }

  const timelineTrigger = getTrigger("[data-timeline-key]");
  if (timelineTrigger) {
    options.openTimelineModal?.(timelineTrigger.dataset.timelineKey);
    return true;
  }

  const conflictStateActions = [
    ["[data-conflict-filter]", "conflictFilter", "conflictFilter"],
    ["[data-conflict-region]", "conflictRegion", "conflictRegion"],
    ["[data-conflict-outcome]", "conflictOutcome", "conflictOutcome"],
    ["[data-conflict-side]", "conflictSide", "conflictSide"]
  ];
  for (const [selector, stateKey, dataKey] of conflictStateActions) {
    const trigger = getTrigger(selector);
    if (trigger) {
      state[stateKey] = trigger.dataset[dataKey] || "all";
      state.conflictVisibleLimit = 0;
      options.rerenderCurrentPanel?.();
      return true;
    }
  }

  if (getTrigger("[data-conflict-load-more]")) {
    const step = options.isMobileLayout?.() ? 8 : 16;
    state.conflictVisibleLimit = (Number(state.conflictVisibleLimit) || step) + step;
    options.rerenderCurrentPanel?.();
    return true;
  }

  const conflictChildMoreButton = getTrigger("[data-conflict-expand-children]");
  if (conflictChildMoreButton) {
    const groupKey = conflictChildMoreButton.dataset.conflictExpandChildren;
    const step = options.isMobileLayout?.() ? 3 : 5;
    state.conflictChildLimits = {
      ...(state.conflictChildLimits || {}),
      [groupKey]: (Number(state.conflictChildLimits?.[groupKey]) || step) + step
    };
    options.rerenderCurrentPanel?.();
    return true;
  }

  const conflictTrigger = getTrigger("[data-conflict-key]");
  if (conflictTrigger) {
    options.openConflictModal?.(conflictTrigger.dataset.conflictKey);
    return true;
  }

  const exportTrigger = getTrigger("[data-export-target]");
  if (exportTrigger) {
    const target = options.document?.getElementById(exportTrigger.dataset.exportTarget);
    if (target) {
      if (exportTrigger.dataset.exportFormat === "pdf") {
        await options.exportNodeAsPdf?.(target, `${exportTrigger.dataset.exportTarget}.pdf`);
      } else {
        await options.exportNodeAsImage?.(target, `${exportTrigger.dataset.exportTarget}.png`);
      }
    }
    return true;
  }

  const shareCountryTrigger = getTrigger("[data-share-country]");
  if (shareCountryTrigger) {
    const country = options.getCountriesData?.()?.[shareCountryTrigger.dataset.shareCountry];
    if (country) {
      const noData = options.getNoDataLabel?.() || (language === "en" ? "No data" : "Sin datos");
      await options.shareText?.(
        country.name,
        `${country.name}\n${language === "en" ? "Official name" : "Nombre oficial"}: ${country.general?.officialName || country.name}\n${language === "en" ? "Population" : "Poblacion"}: ${options.formatNumber?.(country.general?.population || 0) || country.general?.population || 0}\n${language === "en" ? "Political system" : "Sistema politico"}: ${country.politics?.system || noData}`
      );
    }
    return true;
  }

  const shareTrigger = getTrigger("[data-share-target]");
  if (shareTrigger) {
    const target = options.document?.getElementById(shareTrigger.dataset.shareTarget);
    if (target) {
      await options.shareText?.(
        language === "en" ? "GeoRisk comparison" : "Comparacion GeoRisk",
        target.innerText?.trim() || ""
      );
    }
    return true;
  }

  const searchTrigger = getTrigger("[data-search-query]");
  if (searchTrigger) {
    await options.searchByQuery?.(searchTrigger.dataset.searchQuery);
    return true;
  }

  return false;
}

function renderPanelSection(title, content, isOpen, sectionId, escapeHtml) {
  const safeId = sectionId ? ` id="${escapeHtml(sectionId)}"` : "";
  return `
    <details class="panel-section"${safeId}${isOpen ? " open" : ""}>
      <summary>${escapeHtml(title)}</summary>
      <div class="panel-content">${content}</div>
    </details>
  `;
}

function renderQuickNav(items, activeSection, escapeHtml) {
  const validItems = (items || []).filter(item => item?.id && item?.label);
  if (!validItems.length) {
    return "";
  }
  const activeId = activeSection || validItems[0].id;
  return `
    <div class="country-quick-nav">
      ${validItems.map(item => `<button type="button" class="country-nav-chip${item.id === activeId ? " is-active" : ""}" data-country-nav="${escapeHtml(item.id)}" aria-pressed="${item.id === activeId ? "true" : "false"}">${escapeHtml(item.label)}</button>`).join("")}
    </div>
  `;
}

function renderProfileIdentity({ country, countryCode, escapeHtml, translateContinentName, language }) {
  const en = language === "en";
  const primary = country.general?.capital;
  const capital = (typeof primary === "string" ? primary : primary?.name) || country.general?.capitals?.[0]?.name;
  return `
    <div class="country-meta-strip">
      <span class="country-code-badge">${escapeHtml(countryCode || "---")}</span>
      <span class="country-meta-pill">${escapeHtml(translateContinentName(country.continent || "Unknown"))}</span>
      ${country.metadata?.isTerritory === true ? `<span class="country-meta-pill">${en ? "Territory" : "Territorio"}</span>` : ""}
      ${typeof capital === "string" && capital.trim() ? `<span class="country-meta-pill" data-profile-capital><b>Capital</b> · ${escapeHtml(capital)}</span>` : ""}
    </div>
  `;
}

function renderProfileOverview(overviewStats, language, escapeHtml) {
  const en = language === "en";
  return `
    <dl class="country-overview-grid">
      ${(overviewStats || []).map(item => `
        <div class="overview-card">
          <dt class="overview-label">${escapeHtml(item.label)}</dt>
          <dd class="overview-value">${escapeHtml(item.value)}</dd>
        </div>
      `).join("")}
    </dl>
    <p class="country-overview-note">${en ? "Profile indicators · observation years vary or are unavailable. See Economy for dated series." : "Indicadores de ficha · los años varían o no están informados. Consultá las series fechadas en Economía."}</p>
  `;
}

function renderProfileMetaRibbon(country, conflictCount, options) {
  const { language, formatNumber, escapeHtml, noData } = options;
  const chips = [
    { label: language === "en" ? "Population" : "Poblacion", value: formatNumber(country.general?.population || 0) },
    { label: language === "en" ? "System" : "Sistema", value: country.politics?.system || noData },
    { label: language === "en" ? "Main religion" : "Religion principal", value: country.religion?.summary || noData },
    { label: language === "en" ? "Conflicts" : "Conflictos", value: formatNumber(conflictCount || 0) },
    { label: language === "en" ? "Updated" : "Actualizado", value: country.metadata?.lastUpdated || country.metadata?.updatedAt || noData }
  ].filter(item => item.value && item.value !== noData);

  return `<div class="country-meta-ribbon">${chips.map(item => `<span class="country-meta-pill"><b>${escapeHtml(item.label)}:</b> ${escapeHtml(String(item.value))}</span>`).join("")}</div>`;
}

function renderCurationTodo(country, items, actions, options) {
  const { language, escapeHtml } = options;
  const qualityScore = getCountryPanelQualityScore(country);
  const healthLabel = qualityScore === null
    ? (language === "en" ? "pending score" : "puntaje pendiente")
    : `${qualityScore}/100`;

  return `
    <aside class="curation-todo-card" aria-label="${language === "en" ? "Curation checklist" : "Checklist de curaduria"}">
      <div>
        <span class="curation-todo-kicker">${language === "en" ? "Curation status" : "Estado de curaduria"}</span>
        <h3>${language === "en" ? "What still needs curation" : "Que falta curar"}</h3>
      </div>
      <span class="curation-score-pill" title="${language === "en" ? "Curation indicator, not certified accuracy" : "Indicador de curaduria, no exactitud certificada"}">${escapeHtml(healthLabel)}</span>
      ${(items || []).length
        ? `<ul class="curation-todo-list">${items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
        : `<p class="curation-todo-complete">${language === "en" ? "This profile is comparatively complete; keep validating sources and symbols." : "Esta ficha esta comparativamente completa; conviene seguir validando fuentes y simbolos."}</p>`}
      ${(actions || []).length ? `
        <div class="curation-action-grid">
          ${actions.map(item => `
            <div class="curation-action-card">
              <strong>${escapeHtml(item.section)}</strong>
              <span>${escapeHtml(item.action)}</span>
            </div>
          `).join("")}
        </div>
      ` : ""}
    </aside>
  `;
}

function renderDeferredSectionPrompt(sectionId, options) {
  const { language, escapeHtml } = options;
  return `
    <div class="deferred-country-section">
      <p>${language === "en" ? "This section loads only when opened." : "Esta seccion se carga solo cuando la abris."}</p>
      <button type="button" class="panel-action-button" data-country-load-section="${escapeHtml(sectionId)}">${language === "en" ? "Load section" : "Cargar seccion"}</button>
    </div>
  `;
}

function renderQualityHighlights(country, options) {
  const { language, formatNumber, escapeHtml, noData } = options;
  const quality = country?.metadata?.quality || {};
  const provenance = country?.metadata?.provenance || {};
  const qualityScore = getCountryPanelQualityScore(country);
  const statusEntries = Object.entries(quality.sectionStatus || {});
  const curatedSections = quality.sectionStatus && typeof quality.sectionStatus === "object" && !Array.isArray(quality.sectionStatus)
    ? statusEntries.filter(([, value]) => value === "curated" || value === "confirmed").length : null;
  const estimatedFields = Array.isArray(quality.estimatedFields) ? quality.estimatedFields.length : null;
  const missingFields = Array.isArray(quality.missingFields) ? quality.missingFields.length : null;
  const countText = value => value === null ? noData : formatNumber(value);

  return `
    <div class="source-audit-grid">
      <div class="overview-card"><span class="overview-label">${language === "en" ? "Curation indicator" : "Indicador de curaduria"}</span><strong class="overview-value">${qualityScore !== null ? `${qualityScore}/100` : escapeHtml(noData)}</strong></div>
      <div class="overview-card"><span class="overview-label">${language === "en" ? "Updated" : "Actualizado"}</span><strong class="overview-value">${escapeHtml(country?.metadata?.updatedAt || country?.metadata?.lastUpdated || noData)}</strong></div>
      <div class="overview-card"><span class="overview-label">${language === "en" ? "Curated sections" : "Secciones curadas"}</span><strong class="overview-value">${escapeHtml(countText(curatedSections))}</strong></div>
      <div class="overview-card"><span class="overview-label">${language === "en" ? "Estimated fields" : "Campos estimados"}</span><strong class="overview-value">${escapeHtml(countText(estimatedFields))}</strong></div>
      <div class="overview-card"><span class="overview-label">${language === "en" ? "Missing fields" : "Campos faltantes"}</span><strong class="overview-value">${escapeHtml(countText(missingFields))}</strong></div>
    </div>
    ${Object.keys(provenance).length ? `
      <div class="provenance-grid">
        ${Object.entries(provenance).map(([key, value]) => `
          <div class="provenance-card">
            <span class="overview-label">${escapeHtml(getProvenanceLabel(key, language))}</span>
            <strong class="overview-value">${escapeHtml(formatProvenanceValue(value, language) || noData)}</strong>
          </div>
        `).join("")}
      </div>
    ` : ""}
  `;
}

function renderLocalTools(countryCode, savedNotes, qualityItems, options) {
  if (!countryCode) {
    return "";
  }
  const { language, escapeHtml } = options;
  const qualityMarkup = (qualityItems || []).length
    ? `<div class="country-local-quality">${qualityItems.map(item => `
        <span class="country-meta-pill"><b>${escapeHtml(item.label)}:</b> ${escapeHtml(String(item.value || item.source || ""))}</span>
      `).join("")}</div>`
    : "";

  return `
    <div class="country-local-tools">
      <h4>${language === "en" ? "Local notes and provenance" : "Notas locales y procedencia"}</h4>
      ${qualityMarkup}
      <textarea class="country-notes-input" data-country-notes="${escapeHtml(countryCode)}" rows="4" placeholder="${language === "en" ? "Private notes saved on this device" : "Notas privadas guardadas en este dispositivo"}">${escapeHtml(savedNotes)}</textarea>
      <small class="country-notes-status" data-country-notes-status aria-live="polite">${savedNotes
        ? (language === "en" ? "Notes saved on this device." : "Notas guardadas en este dispositivo.")
        : (language === "en" ? "Saved automatically on this device." : "Se guardan automaticamente en este dispositivo.")}</small>
      <div class="panel-actions-row">
        <button class="panel-action-button" type="button" data-quick-compare="${escapeHtml(countryCode)}">${language === "en" ? "Quick compare" : "Comparacion rapida"}</button>
        <button class="panel-action-button" type="button" data-share-country="${escapeHtml(countryCode)}">${language === "en" ? "Share profile" : "Compartir ficha"}</button>
      </div>
    </div>
  `;
}

function renderProfile(options = {}) {
  const country = options.country || {};
  const countryCode = options.countryCode || "";
  const fallbackName = options.fallbackName || (options.language === "en" ? "Country" : "Pais");
  const language = options.language || "es";
  const escapeHtml = options.escapeHtml || escapeCountryLoadingText;
  const formatNumber = options.formatNumber || (value => String(value || 0));
  const translate = options.translate || (key => key);
  const noData = options.noData || translate("noData");
  const renderers = options.renderers || {};
  const call = (name, ...args) => typeof renderers[name] === "function" ? renderers[name](...args) : "";
  const translateContinentName = typeof renderers.translateContinentName === "function"
    ? renderers.translateContinentName
    : value => value;
  const general = country.general || {};
  const economy = country.economy || {};
  const military = country.military || {};
  const history = country.history || {};
  const politics = country.politics || {};
  const viewMode = options.viewMode || "full";
  const activeSection = options.activeSection || "country-section-general";
  const loadedSections = new Set(options.loadedSections || ["country-section-general"]);
  const compactMode = viewMode === "compact";
  const teachingMode = viewMode === "teaching";
  const profileName = country.name || fallbackName;
  const sharedOptions = { language, formatNumber, escapeHtml, noData };
  const deferredPrompt = sectionId => renderDeferredSectionPrompt(sectionId, sharedOptions);
  const section = (title, content, isOpen, sectionId) => renderPanelSection(title, content, isOpen, sectionId, escapeHtml);
  const conflictGroups = options.conflictGroups || [];
  const conflicts = options.conflicts || [];
  const conflictLabel = history.year
    ? (language === "en" ? "Conflicts since the formation year:" : "Conflictos desde su ano de formacion:")
    : (language === "en" ? "Recorded conflicts:" : "Conflictos registrados:");
  const dataQualityHtml = loadedSections.has("country-section-sources")
    ? window.GeoRiskCountryPanel?.renderDataQuality?.(country, {
        currentLanguage: language,
        organizationCount: options.organizationCount,
        conflictCount: options.qualityConflictCount,
        formatNumber,
        escapeHtml,
        noData
      }) || ""
    : "";

  return `
    <div class="country-profile country-profile-mode-${escapeHtml(viewMode)}">
      <header class="country-profile-header">
      <div class="country-title">
        ${call("renderFlagVisual", countryCode, profileName, "country-flag", options.symbolAssets?.flagSrc)}
        <div class="country-heading">
          <h2 id="country-panel-title">${escapeHtml(profileName)}</h2>
          <p class="country-official-name">${escapeHtml(general.officialName || profileName)}</p>
        </div>
        ${call("renderCoatVisual", countryCode, language === "en" ? `${profileName} coat of arms` : `${profileName} escudo`, options.symbolAssets?.coatSrc)}
      </div>
      ${renderProfileIdentity({ country, countryCode, escapeHtml, translateContinentName, language })}
      <div class="panel-actions-row country-primary-actions">
        <button id="add-to-compare-button" class="panel-action-button" type="button" ${countryCode ? "" : "disabled"}>${escapeHtml(translate("addToCompare"))}</button>
        <button class="panel-action-button" type="button" data-country-favorite="${escapeHtml(countryCode)}">${language === "en" ? "Favorite" : "Favorito"}</button>
        <button class="panel-action-button" type="button" data-country-load-section="country-section-sources">${language === "en" ? "Sources" : "Fuentes"}</button>
      </div>
      </header>
      ${renderQuickNav(options.sectionDescriptors, activeSection, escapeHtml)}
      ${renderProfileOverview(options.overviewStats, language, escapeHtml)}
      <div class="panel-actions-row country-secondary-actions">
        <button class="panel-action-button" type="button" data-export-target="country-panel" data-export-format="png">${language === "en" ? "Export image" : "Exportar imagen"}</button>
        <button class="panel-action-button" type="button" data-export-target="country-panel" data-export-format="pdf">${language === "en" ? "Export PDF" : "Exportar PDF"}</button>
        <button class="panel-action-button" type="button" data-share-country="${escapeHtml(countryCode)}">${language === "en" ? "Share" : "Compartir"}</button>
      </div>
      <div class="country-mode-switch" role="group" aria-label="${language === "en" ? "Country profile mode" : "Modo de ficha"}">
        ${(options.viewModes || []).map(mode => `<button type="button" class="timeline-filter${mode.key === viewMode ? " is-active" : ""}" aria-pressed="${mode.key === viewMode}" data-country-view-mode="${escapeHtml(mode.key)}">${escapeHtml(mode.label)}</button>`).join("")}
      </div>
      <div class="country-executive-summary">
        <span>${language === "en" ? "Executive summary" : "Resumen ejecutivo"}</span>
        <p>${escapeHtml(options.executiveSummary || "")}</p>
      </div>
      ${renderProfileMetaRibbon(country, options.conflictCount, sharedOptions)}
      ${renderCurationTodo(country, options.curationItems, options.curationActions, sharedOptions)}
      ${section(
        translate("general"),
        `
          <p><b>${escapeHtml(translate("population"))}:</b> ${escapeHtml(formatNumber(general.population))}</p>
          <p><b>${escapeHtml(translate("continent"))}:</b> ${escapeHtml(translateContinentName(country.continent))}</p>
          <p><b>${language === "en" ? "Capitals" : "Capitales"}:</b></p>
          ${call("renderCapitalProfiles", general)}
          <p><b>${language === "en" ? "Official name" : "Nombre oficial"}:</b> ${escapeHtml(general.officialName || profileName || noData)}</p>
          <p><b>${language === "en" ? "Official and main languages" : "Idiomas oficiales y principales"}:</b></p>
          ${call("renderLanguages", general)}
          <p><b>${language === "en" ? "State structure" : "Estructura del Estado"}:</b> ${escapeHtml(general.stateStructure || noData)}</p>
          <p><b>${language === "en" ? "Primary subdivisions" : "Subdivisiones principales"}:</b> ${call("renderSubdivisionSummary", general)}</p>
          <p><b>${language === "en" ? "Historical names" : "Nombres historicos"}:</b></p>
          ${call("renderRelationChips", general.historicalNames)}
          <p><b>${language === "en" ? "Symbols" : "Simbolos"}:</b></p>
          ${call("renderSymbolShowcase", country, countryCode)}
          <p><b>${escapeHtml(translate("cities"))}:</b></p>
          ${call("renderCities", general)}
        `,
        true,
        "country-section-general"
      )}
      ${section(
        translate("history"),
        loadedSections.has("country-section-history") ? `
          <p><b>${escapeHtml(translate("origin"))}:</b> ${escapeHtml(call("translateHistoryText", history.origin))}</p>
          <p><b>${escapeHtml(translate("type"))}:</b> ${escapeHtml(call("translateHistoryText", history.type))}</p>
          <p><b>${escapeHtml(translate("formationYear"))}:</b> ${escapeHtml(history.year || noData)}</p>
          <p><b>${escapeHtml(translate("timeline"))}:</b></p>
          ${call("renderTimeline", country)}
        ` : deferredPrompt("country-section-history"),
        activeSection === "country-section-history",
        "country-section-history"
      )}
      ${section(
        translate("economy"),
        loadedSections.has("country-section-economy") ? `
          <p><b>${escapeHtml(translate("gdp"))}:</b> ${escapeHtml(economy.gdp ? `US$ ${formatNumber(Math.round(economy.gdp))}` : noData)}</p>
          <p><b>${escapeHtml(translate("gdpPerCapita"))}:</b> ${escapeHtml(economy.gdpPerCapita ? `US$ ${formatNumber(Math.round(economy.gdpPerCapita))}` : noData)}</p>
          <p><b>${escapeHtml(translate("inflation"))}:</b> ${escapeHtml(call("formatInflation", economy.inflation))}</p>
          <div data-country-series><button type="button" class="panel-action-button" data-load-country-series>${language === "en" ? "Load indicator history" : "Ver series históricas"}</button><p role="status" data-country-series-status></p></div>
          <div data-country-trade><button type="button" class="panel-action-button" data-load-country-trade>${language === "en" ? "Merchandise trade" : "Comercio de mercancías"}</button><p role="status" data-trade-status></p></div>
          <p><b>${language === "en" ? "Economic snapshot" : "Pulso economico"}:</b></p>
          ${call("renderEconomyMiniMetrics", country)}
          <p><b>${language === "en" ? "Exports" : "Exportaciones"}:</b></p>
          ${call("renderList", economy.exports)}
          <p><b>${language === "en" ? "Industries" : "Industrias"}:</b></p>
          ${call("renderList", economy.industries)}
        ` : deferredPrompt("country-section-economy"),
        activeSection === "country-section-economy",
        "country-section-economy"
      )}
      ${compactMode ? "" : section(
        translate("military"),
        options.shouldRenderMilitaryDetail ? `
          <p><b>${escapeHtml(translate("activePersonnel"))}:</b> ${escapeHtml(formatNumber(military.active))}</p>
          <p><b>${escapeHtml(translate("reserve"))}:</b> ${escapeHtml(formatNumber(military.reserve))}</p>
          ${military.conflictsComplete === false ? `<div class="country-load-error" role="status">
            <p>${language === "en" ? "The full conflict list could not be loaded. Showing the available preview." : "No se pudo cargar la lista completa de conflictos. Se conserva la vista previa disponible."}</p>
            <button type="button" class="panel-action-button" data-country-load-section="country-section-military">${language === "en" ? "Retry conflicts" : "Reintentar conflictos"}</button>
          </div>` : ""}
          ${call("renderConflictOverview", conflictGroups, country)}
          ${call("renderRelatedConflictSummary", conflictGroups)}
          <p><b>${conflictLabel}</b></p>
          ${call("renderConflicts", conflicts, conflictGroups)}
        ` : `
          <div class="deferred-country-section">
            <p>${language === "en" ? "Conflict hierarchy and detailed filters load when this section is opened." : "La jerarquia y los filtros de conflictos se cargan al abrir esta seccion."}</p>
            <button type="button" class="panel-action-button" data-country-load-section="country-section-military">${language === "en" ? "Load military detail" : "Cargar detalle militar"}</button>
          </div>
        `,
        activeSection === "country-section-military",
        "country-section-military"
      )}
      ${compactMode ? "" : section(
        translate("politics"),
        loadedSections.has("country-section-politics") ? `
          <p><b>${escapeHtml(translate("politicalSystem"))}:</b> ${escapeHtml(politics.system || noData)}</p>
          <p><b>${escapeHtml(translate("organizations"))}:</b></p>
          ${call("renderOrganizations", politics.organizations)}
          <p><b>${language === "en" ? "Historical and current rivals" : "Rivales historicos y actuales"}:</b></p>
          ${call("renderRivals", politics.rivals)}
        ` : deferredPrompt("country-section-politics"),
        activeSection === "country-section-politics",
        "country-section-politics"
      )}
      ${compactMode || teachingMode ? "" : section(
        translate("relations"),
        loadedSections.has("country-section-relations") ? `
          ${call("renderRelationNetwork", country, countryCode)}
        ` : deferredPrompt("country-section-relations"),
        activeSection === "country-section-relations",
        "country-section-relations"
      )}
      ${section(
        translate("religion"),
        loadedSections.has("country-section-religion")
          ? `${call("renderReligionMiniMetrics", country.religion)}${call("renderReligion", country.religion)}`
          : deferredPrompt("country-section-religion"),
        activeSection === "country-section-religion",
        "country-section-religion"
      )}
      ${section(
        language === "en" ? "Sources and quality" : "Fuentes y calidad",
        loadedSections.has("country-section-sources")
          ? `${renderQualityHighlights(country, sharedOptions)}${dataQualityHtml}${renderLocalTools(countryCode, options.savedNotes || "", options.sectionQualityItems, sharedOptions)}`
          : deferredPrompt("country-section-sources"),
        activeSection === "country-section-sources",
        "country-section-sources"
      )}
    </div>
  `;
}

const RELATION_LABELS = {
  organizations: ["Organizaciones registradas", "Recorded organizations"],
  militaryBlocs: ["Bloques militares registrados", "Recorded military blocs"],
  economicBlocs: ["Bloques económicos", "Economic blocs"],
  diplomaticBlocs: ["Bloques diplomáticos", "Diplomatic blocs"],
  otherBlocs: ["Bloques sin clasificación", "Unclassified blocs"],
  militaryAllies: ["Vínculos militares por verificar", "Military ties to verify"],
  economicPartners: ["Socios económicos registrados", "Recorded economic partners"],
  diplomaticPartners: ["Socios diplomáticos registrados", "Recorded diplomatic partners"],
  currentRivals: ["Rivalidades catalogadas como actuales", "Rivalries catalogued as current"],
  historicalRivals: ["Rivalidades históricas", "Historical rivalries"],
  linkedTerritories: ["Territorios asociados", "Associated territories"],
  dependencies: ["Dependencias", "Dependencies"],
  disputes: ["Espacios en disputa", "Disputed areas"],
  exMetropole: ["Antiguas metrópolis", "Former metropoles"],
  exColonies: ["Antiguas colonias", "Former colonies"]
};

function relationOrganizations(country, normalizeText) {
  const rows = [];
  const seen = new Set();
  for (const entry of country?.politics?.organizations || []) {
    const name = typeof entry === "string" ? entry : entry?.name;
    const key = entry?.id ? `organization:${entry.id}` : normalizeText(name);
    const start = Number.isInteger(entry?.startYear) && entry.startYear > 0 ? entry.startYear : null;
    const end = Number.isInteger(entry?.endYear) && entry.endYear > 0 ? entry.endYear : null;
    const recordKey = JSON.stringify([key, start, end]);
    if (!key || seen.has(recordKey)) continue;
    seen.add(recordKey);
    rows.push({ name, key, id: entry?.id, start, end, status: entry?.status, startOn: entry?.startOn,
      endOn: entry?.endOn, predecessorSince: entry?.predecessorSince, verifiedOn: entry?.verifiedOn, source: entry?.source });
  }
  return rows;
}

function compareRecordedOrganizations(country, peer, normalizeText) {
  if (!country || country.metadata?.isIndex || !peer || peer.metadata?.isIndex ||
    !Array.isArray(country.politics?.organizations) || !Array.isArray(peer.politics?.organizations)) return null;
  const unique = profile => {
    const records = new Map();
    for (const { key, name, status } of relationOrganizations(profile, normalizeText)) {
      if (status !== "historical" && !records.has(key)) records.set(key, name);
    }
    return records;
  };
  const left = unique(country);
  const right = unique(peer);
  const shared = [];
  const leftOnly = [];
  const rightOnly = [];
  for (const [key, name] of left) (right.has(key) ? shared : leftOnly).push(name);
  for (const [key, name] of right) if (!left.has(key)) rightOnly.push(name);
  return { shared, leftOnly, rightOnly };
}

function getSharedOrganizations(country, peer, normalizeText) {
  if (!peer || peer.metadata?.isIndex) return null;
  return compareRecordedOrganizations(country, peer, normalizeText)?.shared ?? [];
}

function renderRelationExplorer({ country, countryCode, groups, countries, preferredPeer, language, normalizeText, escapeHtml }) {
  const en = language === "en";
  const say = (es, english) => en ? english : es;
  const entries = Object.entries(countries)
    .filter(([code, item]) => code !== countryCode && item.name)
    .sort((a, b) => a[1].name.localeCompare(b[1].name, language));
  const countryKeys = new Map();
  for (const [code, item] of entries) {
    const key = normalizeText(item.name);
    countryKeys.set(key, countryKeys.has(key) ? null : code);
  }
  const option = ([code, item], selected = false) =>
    `<option value="${escapeHtml(code)}"${selected ? " selected" : ""}>${escapeHtml(item.name)}</option>`;
  const organizations = relationOrganizations(country, normalizeText);
  const categories = Object.entries(RELATION_LABELS).flatMap(([key, labels]) => {
    const rows = key === "organizations" ? organizations : (groups[key] || []).map(name => ({ name }));
    if (!rows.length) return [];
    return [{ key, rows, title: labels[Number(en)] }];
  });
  const noDate = say("sin dato", "unknown");
  return `
    <div class="relation-network" data-relation-explorer>
      <h3>${say("Explorador de relaciones internacionales", "International relations explorer")}</h3>
      <p class="data-source-note">${say(
        "Registros de GeoRisk por categoría. La evidencia por vínculo, la vigencia y las fechas pueden faltar. Una organización compartida indica coincidencia en las fichas.",
        "GeoRisk records by category. Link-level evidence, dates and current status may be missing. Shared organizations indicate overlap in the profiles."
      )}</p>
      <label>${say("País en el mapa", "Country on the map")}
        <select data-relation-country>${[[countryCode, country], ...entries].map(entry => option(entry)).join("")}</select>
      </label>
      <button type="button" class="panel-action-button" data-relation-open>${say("Abrir ficha en el mapa", "Open profile on the map")}</button>
      <label>${say("Tipo de relación", "Relationship type")}
        <select data-relation-filter>
          <option value="">${say("Todas las categorías", "All categories")}</option>
          ${categories.map(({ key, title, rows }) => `<option value="${key}">${title} (${rows.length})</option>`).join("")}
        </select>
      </label>
      <div class="relation-network-groups">
        ${categories.map(({ key, rows, title }) => `
          <details class="relation-network-group" data-relation-group="${key}">
            <summary>${title} (${rows.length})</summary>
            <ul>${rows.map(({ name, id, start, end, status, startOn, endOn, predecessorSince, verifiedOn, source }) => {
              const target = ["organizations", "militaryBlocs", "economicBlocs", "diplomaticBlocs", "otherBlocs", "disputes"].includes(key)
                ? null : countryKeys.get(normalizeText(name));
              return `<li>${target
                ? `<button type="button" class="network-link" data-relation-target="${escapeHtml(target)}">${escapeHtml(name)}</button>`
                : escapeHtml(name)}${key === "organizations"
                ? ` <small>(${say("Ingreso", "Joined")}: ${escapeHtml(startOn || start || noDate)} · ${say("Salida", "Left")}: ${escapeHtml(endOn || end || (status === "current" ? say("vigente", "current") : noDate))})${status === "historical" ? ` · ${say("Membresía histórica", "Historical membership")}` : ""}
                  ${predecessorSince ? ` · ${say("Integración previa", "Predecessor membership")}: ${escapeHtml(predecessorSince)}` : ""}
                  ${typeof source === "string" && source.startsWith("https://") ? ` · <a href="${escapeHtml(source)}" rel="noopener noreferrer" target="_blank">${say("Fuente", "Source")}</a> · ${say("Verificado", "Verified")}: ${escapeHtml(verifiedOn)}</small>` : "</small>"}
                  <button type="button" class="network-link" data-research-organization="${escapeHtml(`${countryCode}|${id || name}`)}" data-organization-label="${escapeHtml(name)}" aria-label="${escapeHtml(say("Guardar ", "Save ") + name)}">${say("Guardar", "Save")}</button>`
                : ""}</li>`;
            }).join("")}</ul>
          </details>
        `).join("") || `<p>${say("Sin vínculos catalogados para este perfil.", "No links catalogued for this profile.")}</p>`}
      </div>
      <div class="relation-group">
        <h4>${say("Coincidencias institucionales", "Institutional overlap")}</h4>
        <label>${say("Organizaciones en común con", "Organizations shared with")}
          <select data-relation-peer>
            <option value="">${say("Elegí otro país", "Choose another country")}</option>
            ${entries.map(entry => option(entry, entry[0] === preferredPeer)).join("")}
          </select>
        </label>
        <button type="button" class="panel-action-button" data-relation-compare>${say("Consultar coincidencias", "Check overlap")}</button>
        <button type="button" class="panel-action-button" data-relation-bilateral>${say("Abrir comparación bilateral", "Open bilateral comparison")}</button>
        <p data-relation-result role="status"></p>
      </div>
      <button type="button" class="panel-action-button" data-country-nav="country-section-sources">
        ${say("Ver procedencia de la ficha", "See profile sources")}
      </button>
    </div>`;
}

function bindRelationExplorer(panel, { language, country, loadPeer, openCountry, openBilateral, normalizeText }) {
  const explorer = panel.querySelector("[data-relation-explorer]");
  if (!explorer) return;
  const countrySelect = explorer.querySelector("[data-relation-country]");
  const filterSelect = explorer.querySelector("[data-relation-filter]");
  const peerSelect = explorer.querySelector("[data-relation-peer]");
  const output = explorer.querySelector("[data-relation-result]");
  const groups = [...explorer.querySelectorAll("[data-relation-group]")];
  const en = language === "en";
  let request = 0;
  peerSelect.addEventListener("change", () => {
    request++;
    output.textContent = "";
  });
  filterSelect.addEventListener("change", () => {
    for (const group of groups) {
      group.hidden = Boolean(filterSelect.value && group.dataset.relationGroup !== filterSelect.value);
      if (filterSelect.value && !group.hidden) group.open = true;
    }
  });
  explorer.addEventListener("click", async event => {
    if (event.target.closest("[data-relation-bilateral]")) {
      openBilateral?.(peerSelect.value);
      return;
    }
    const target = event.target.closest("[data-relation-open], [data-relation-target]");
    if (target) {
      await openCountry(target.dataset.relationTarget || countrySelect.value);
      return;
    }
    if (!event.target.closest("[data-relation-compare]")) return;
    const code = peerSelect.value;
    const token = ++request;
    if (!code) {
      output.textContent = en ? "Choose a second country." : "Elegí un segundo país.";
      return;
    }
    output.textContent = en ? "Loading profile…" : "Cargando ficha…";
    const peer = await loadPeer(code);
    if (request !== token || !explorer.isConnected) return;
    const shared = getSharedOrganizations(country, peer, normalizeText);
    output.textContent = !shared
      ? (en ? "Profile unavailable. You can retry." : "Ficha no disponible. Podés reintentar.")
      : shared.join(" · ") || (en ? "No overlap in the available records." : "Sin coincidencias en los registros disponibles.");
  });
}

window.GeoRiskCountryPanel = {
  renderRelationExplorer,
  bindRelationExplorer,
  getSharedOrganizations,
  compareRecordedOrganizations,
  replaceProfileContent,
  formatProvenanceValue,
  handleInteraction,
  renderProfile,
  getSectionDescriptors(language = "es") {
    return [
      { id: "country-section-general", label: language === "en" ? "General" : "General" },
      { id: "country-section-history", label: language === "en" ? "History" : "Historia" },
      { id: "country-section-economy", label: language === "en" ? "Economy" : "Economia" },
      { id: "country-section-military", label: language === "en" ? "Military" : "Militar" },
      { id: "country-section-politics", label: language === "en" ? "Politics" : "Politica" },
      { id: "country-section-relations", label: language === "en" ? "Relations" : "Relaciones" },
      { id: "country-section-religion", label: language === "en" ? "Religion" : "Religion" },
      { id: "country-section-sources", label: language === "en" ? "Sources" : "Fuentes" }
    ];
  },
  getViewModes(language = "es") {
    return [
      { key: "full", label: language === "en" ? "Full" : "Completa" },
      { key: "teaching", label: language === "en" ? "Class" : "Docente" },
      { key: "compact", label: language === "en" ? "Compact" : "Compacta" }
    ];
  },
  buildExecutiveSummary(country = {}, options = {}) {
    const language = options.language || "es";
    const population = country.general?.population
      ? options.formatNumber?.(country.general.population) || String(country.general.population)
      : null;
    const economy = country.economy?.gdpPerCapita
      ? `${language === "en" ? "GDP pc" : "PBI pc"} US$ ${options.formatNumber?.(Math.round(country.economy.gdpPerCapita)) || Math.round(country.economy.gdpPerCapita)}`
      : null;
    const system = country.politics?.system || null;
    const bloc = country.politics?.relations?.economicBlocs?.[0]
      || country.politics?.relations?.diplomaticBlocs?.[0]
      || country.politics?.organizations?.[0]?.name
      || country.politics?.organizations?.[0]
      || "";
    const name = country.name || (language === "en" ? "This country" : "Este pais");
    const parts = [
      population ? `${name}: ${population} ${language === "en" ? "inhabitants" : "habitantes"}` : name,
      system,
      economy
    ].filter(Boolean);
    if (bloc) parts.push(`${language === "en" ? "Primary international anchor" : "Principal anclaje internacional"}: ${bloc}`);
    return `${parts.join(". ")}.`;
  },
  buildSectionQuality(country = {}, language = "es") {
    const metadata = country.metadata || {};
    const sections = metadata.sections || metadata.qualityBySection || {};
    return Object.entries(sections).slice(0, 8).map(([key, value]) => ({
      key,
      label: key.replace(/[-_]/g, " "),
      value: typeof value === "object" ? (value.quality || value.status || value.source || "") : value,
      source: typeof value === "object" ? (value.source || value.provenance || "") : "",
      language
    })).filter(item => item.value || item.source);
  },
  buildCurationChecklist(country = {}, conflictGroups = [], language = "es") {
    const items = [];
    const population = Number(country.general?.population || 0);
    const expectedPlaces = population >= 20000000 ? 5 : population >= 1000000 ? 4 : 3;
    const placeNames = new Set([
      ...(country.general?.cities || []).map(city => city?.name || city),
      ...(country.general?.capitals || []).map(city => city?.name || city),
      country.general?.capital?.name
    ].filter(Boolean).map(value => String(value).toLocaleLowerCase("es")));
    if (placeNames.size < expectedPlaces) items.push(language === "en" ? "Complete the main cities and capital." : "Completar ciudades principales y capital.");
    if (!country.history?.events?.length) items.push(language === "en" ? "Add a stronger political timeline." : "Agregar una cronologia politica mas fuerte.");
    if (!country.economy?.exports?.length) items.push(language === "en" ? "Complete exports and productive sectors." : "Completar exportaciones y sectores productivos.");
    if (!country.military?.active) items.push(language === "en" ? "Review military personnel figures." : "Revisar cifras de personal militar.");
    if (!country.politics?.relations || Object.keys(country.politics.relations).length < 3) items.push(language === "en" ? "Deepen international relations." : "Profundizar relaciones internacionales.");
    if (!conflictGroups.length) items.push(language === "en" ? "Connect related conflicts." : "Conectar conflictos relacionados.");
    return items.slice(0, 6);
  },
  getNotesStorageKey(countryCode) {
    return `geo-risk-country-notes:${countryCode || "unknown"}`;
  },
  getFavoriteStorageKey() {
    return COUNTRY_FAVORITES_STORAGE_KEY;
  },
  renderLoadError(country = {}, language = "es", escapeHtml = escapeCountryLoadingText) {
    const name = country.name || (language === "en" ? "Country profile" : "Ficha pais");
    return `<div class="country-load-error" aria-busy="false" role="alert">
      <h2 id="country-panel-title">${escapeHtml(name)}</h2>
      <p>${language === "en" ? "The profile could not be loaded. Check your connection and try again." : "No se pudo cargar la ficha. Revisa tu conexion y vuelve a intentar."}</p>
      <button type="button" class="panel-action-button" data-country-retry>${language === "en" ? "Retry" : "Reintentar"}</button>
    </div>`;
  },
  renderSkeleton(country = {}, language = "es", escapeHtml = escapeCountryLoadingText) {
    const name = country.name || (language === "en" ? "Country profile" : "Ficha pais");
    return `
      <div class="country-skeleton" aria-busy="true">
        <div class="country-skeleton-title">${escapeHtml(name)}</div>
        <div class="country-skeleton-line"></div>
        <div class="country-skeleton-grid">
          <span></span><span></span><span></span><span></span>
        </div>
        <p>${language === "en" ? "Loading detailed sections..." : "Cargando secciones detalladas..."}</p>
      </div>
    `;
  },
  renderDataQuality(country = {}, options = {}) {
    const currentLanguage = options.currentLanguage || "es";
    const escapeHtml = options.escapeHtml || escapeCountryLoadingText;
    const formatNumber = options.formatNumber || (value => String(value || 0));
    const noData = options.noData || (currentLanguage === "en" ? "No data" : "Sin datos");
    const organizationCount = options.organizationCount;
    const conflictCount = options.conflictCount;
    const religionCount = Array.isArray(country.religion?.composition) ? country.religion.composition.length : null;
    const cityCount = Array.isArray(country.general?.cities) ? country.general.cities.length : null;
    const sources = country.metadata?.sources || {};
    const estimatedFields = country.metadata?.quality?.estimatedFields;
    const curatedFields = country.metadata?.quality?.curatedFields;
    const confirmedFields = country.metadata?.quality?.confirmedFields;
    const missingFields = country.metadata?.quality?.missingFields;
    const fieldCount = value => Array.isArray(value) ? value.length : null;
    const fieldText = value => !Array.isArray(value)
      ? (currentLanguage === "en" ? "No assessment recorded" : "Sin evaluacion registrada")
      : value.length ? escapeHtml(value.join(", ")) : (currentLanguage === "en" ? "None recorded" : "Ninguno registrado");
    const sectionStatus = country.metadata?.quality?.sectionStatus || {};
    const provenance = country.metadata?.provenance || {};
    const qualityScore = getCountryPanelQualityScore(country);
    const sourceSections = ["general", "history", "economy", "military", "politics", "religion", "symbols", "relations"];

    return `
      <div class="data-quality-grid">
        ${[
          [currentLanguage === "en" ? "Organizations" : "Organizaciones", organizationCount],
          [currentLanguage === "en" ? "Conflicts" : "Conflictos", conflictCount],
          [currentLanguage === "en" ? "Religious branches" : "Ramas religiosas", religionCount],
          [currentLanguage === "en" ? "Cities loaded" : "Ciudades cargadas", cityCount],
          [currentLanguage === "en" ? "Estimated fields" : "Campos estimados", fieldCount(estimatedFields)],
          [currentLanguage === "en" ? "Curated fields" : "Campos curados", fieldCount(curatedFields)],
          [currentLanguage === "en" ? "Confirmed fields" : "Campos confirmados", fieldCount(confirmedFields)]
        ].map(([label, value]) => `
          <div class="data-quality-card">
            <span class="data-quality-label">${label}</span>
            <strong class="data-quality-value">${escapeHtml(Number.isFinite(value) && value >= 0 ? formatNumber(value) : noData)}</strong>
          </div>
        `).join("")}
        <div class="data-quality-card">
          <span class="data-quality-label">${currentLanguage === "en" ? "Curation indicator" : "Indicador de curaduria"}</span>
          <strong class="data-quality-value">${qualityScore !== null ? `${qualityScore}/100` : escapeHtml(noData)}</strong>
        </div>
      </div>
      <p class="data-source-note">${currentLanguage === "en" ? "The indicator summarizes coverage, estimates and internal review; it does not certify accuracy or freshness." : "El indicador resume cobertura, estimaciones y revision interna; no certifica exactitud ni vigencia."}</p>
      <p class="data-source-note"><b>${currentLanguage === "en" ? "Dataset updated" : "Dataset actualizado"}:</b> ${escapeHtml(country.metadata?.updatedAt || country.metadata?.lastUpdated || noData)}</p>
      ${Object.keys(provenance).length ? `<p class="data-source-note"><b>${currentLanguage === "en" ? "Provenance" : "Procedencia"}:</b> ${escapeHtml(Object.entries(provenance).map(([key, value]) => `${getProvenanceLabel(key, currentLanguage)}: ${formatProvenanceValue(value, currentLanguage)}`).join(" | "))}</p>` : ""}
      <p><b>${currentLanguage === "en" ? "Section sources and lineage" : "Fuentes y trazabilidad por seccion"}:</b></p>
      <p class="data-source-note">${currentLanguage === "en" ? "File names and paths identify internal lineage, not external verification." : "Los nombres de archivo y rutas indican trazabilidad interna, no verificacion externa."}</p>
      <ul class="data-source-list">
        ${sourceSections.map(key => {
          const items = Array.isArray(sources[key])
            ? [...new Set(sources[key].filter(item => typeof item === "string" && item.trim()).map(item => item.trim()))] : [];
          const status = sectionStatus[key] || provenance.sections?.[key]?.status;
          const statusLabel = typeof status === "string" && status.trim() ? getProvenanceLabel(status, currentLanguage)
            : (currentLanguage === "en" ? "Review not recorded" : "Sin revision registrada");
          const sourceText = items.length ? items.map(item => escapeHtml(item)).join(", ")
            : (currentLanguage === "en" ? "No section sources recorded" : "Sin fuentes de seccion registradas");
          return `<li data-source-section="${key}"><b>${escapeHtml(getProvenanceLabel(key, currentLanguage))}</b> - ${escapeHtml(statusLabel)}: <span data-section-sources>${sourceText}</span></li>`;
        }).join("")}
      </ul>
      <p><b>${currentLanguage === "en" ? "Missing fields" : "Campos faltantes"}:</b> ${fieldText(missingFields)}</p>
      <p><b>${currentLanguage === "en" ? "Estimated fields" : "Campos estimados"}:</b> ${fieldText(estimatedFields)}</p>
      <p><b>${currentLanguage === "en" ? "Confirmed fields" : "Campos confirmados"}:</b> ${fieldText(confirmedFields)}</p>
      <p><b>${currentLanguage === "en" ? "Curated fields" : "Campos curados"}:</b> ${fieldText(curatedFields)}</p>
    `;
  },
  buildFallbackSummary(country) {
    const population = country?.general?.population || 0;
    const organizations = Array.isArray(country?.politics?.organizations) ? country.politics.organizations.length : 0;
    const conflicts = Array.isArray(country?.military?.conflicts) ? country.military.conflicts.length : 0;
    return {
      population,
      organizations,
      conflicts
    };
  }
};
