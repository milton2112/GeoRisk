import { MAX_BYTES, INDICATORS, createResearchStore, decodeProject, encodeProject, newProject,
  projectNameAvailable, sameReference, validReference, validContext } from "./app-research-store.js";

function element(tag, content, attributes = {}) {
  const node = document.createElement(tag);
  if (content !== undefined) node.textContent = content;
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
}

function appendField(parent, label, control) {
  const wrapper = element("label", label + " ");
  wrapper.append(control);
  parent.append(wrapper);
  return control;
}

function makeSelect(entries, name) {
  const select = element("select", undefined, { name });
  for (const [value, label] of entries) select.append(element("option", label, { value }));
  return select;
}

export function mountResearch(root, api, pending) {
  const { language, countries, read, write, download, openReference, openContext, legacyNote, openReport, initialProject } = api;
  const l = (es, en) => language === "en" ? en : es;
  if (!validReference(pending?.reference) && !validContext(pending?.context)) pending = null;
  let store = createResearchStore(read, write);
  let library;
  let projectId = "";
  let collectionId = "";
  let importDraft = null;
  let importRequest = 0;
  let dashboardOpen = false;
  const status = element("p", "", { role: "status", "data-research-status": "" });
  const content = element("div");
  const textInput = (name, value, maxLength, rows) => {
    const field = rows ? element("textarea", undefined, { name, rows }) : element("input", undefined, { name });
    field.maxLength = maxLength;
    field.value = value;
    return field;
  };
  const button = (label, click, name) => {
    const control = element("button", label, { type: "button", class: "panel-action-button" });
    if (name) control.dataset.researchAction = name;
    control.addEventListener("click", click);
    return control;
  };
  const form = (caption, submit) => {
    const node = element("form", undefined, { class: "country-series-controls", "aria-label": caption });
    node.addEventListener("submit", event => {
      event.preventDefault();
      attempt(() => submit(new FormData(node)));
    });
    return node;
  };
  const submitButton = label => element("button", label, { type: "submit", class: "panel-action-button" });
  const messages = {
    name: l("Ya existe una investigación con ese título.", "A project already has that name."),
    storage: l("No se pudo guardar. Revisá la cuota o los permisos. La edición sigue en el formulario.", "Could not save. Check storage space or permissions. Your edit remains in the form."),
    changed: l("Otra pestaña cambió la biblioteca. Exportá lo que necesites y recargá la biblioteca.", "Another tab changed the library. Export anything you need and reload the library."),
    size: l("Se alcanzó el límite de 384 KiB.", "The 384 KiB limit was reached."),
    version: l("La versión de datos es incompatible o el almacenamiento está bloqueado.", "The data version is incompatible or storage is blocked."),
    json: l("El archivo no contiene JSON válido.", "The file does not contain valid JSON."),
    structure: l("La estructura o un identificador es inválido, o se alcanzó un límite de elementos.", "The structure or an identifier is invalid, or an item limit was reached."),
    missing: l("La referencia ya no está disponible o necesita una consulta previa con conexión.", "This reference is unavailable or needs a prior online visit.")
  };
  function attempt(work) {
    try { work(); } catch (error) { status.textContent = messages[error.message] || messages.structure; }
  }
  function navigate(action) {
    Promise.resolve().then(action).then(ok => {
      if (ok === false && root.isConnected) status.textContent = messages.missing;
    }).catch(() => { if (root.isConnected) status.textContent = messages.missing; });
  }
  function saveFile(data, title) {
    navigate(() => download(data, title));
  }
  function resetSelection() {
    projectId = library.projects.find(project => project.id === initialProject)?.id || library.projects[0]?.id || "";
    collectionId = "";
  }
  function commit(projects, select = projectId, saved) {
    library = store.save(projects);
    projectId = select;
    saved?.();
    render();
    status.textContent = l("Cambios guardados en este dispositivo.", "Changes saved on this device.");
  }
  function edit(project, change, saved) {
    const next = structuredClone(project);
    change(next);
    next.updated = new Date().toISOString();
    commit(library.projects.map(p => p.id === project.id ? next : p), projectId, saved);
  }
  const confirm = message => window.confirm(message);
  function load() {
    attempt(() => {
      library = store.open();
      resetSelection();
      render();
    });
    if (!library) {
      content.replaceChildren();
      if (store.backup() !== null) {
        content.append(button(l("Descargar respaldo original", "Download original backup"),
          () => saveFile(store.backup(), "georisk-respaldo")));
        content.append(button(l("Restablecer biblioteca", "Reset library"), () => {
          if (confirm(l("¿Eliminar la biblioteca local incompatible? Guardá un respaldo si querés conservarla.",
            "Delete the incompatible local library? Save a backup if you want to keep it."))) attempt(() => commit([], ""));
        }));
      }
    }
  }
  const countryRef = code => Object.hasOwn(countries, code) ? countries[code] : null;
  function refName(ref) {
    return (ref.kind === "country" || ref.kind === "territory") ? countryRef(ref.id)?.label || ref.label : ref.label;
  }
  const kindNames = {
    country: l("País", "Country"), territory: l("Territorio", "Territory"), entity: l("Entidad histórica", "Historical entity"),
    event: l("Acontecimiento", "Event"), conflict: l("Conflicto", "Conflict"), organization: l("Organización", "Organization"),
    indicator: l("Indicador", "Indicator"), statistical: l("Comparación estadística", "Statistical comparison"),
    historical: l("Series históricas", "Historical series"), trade: l("Comercio", "Trade"),
    bilateral: l("Comparación bilateral", "Bilateral comparison"), radar: l("Escenario del radar", "Radar scenario"),
    analytics: l("Análisis multidimensional","Multidimensional analysis"),
    network: l("Red de vínculos", "Relationship network"), atlas: l("Contexto del Atlas", "Atlas context")
  };
  function contextLabel(context) {
    if(context.kind==="cartography")return [l("Cartografía","Cartography"),context.a.map||context.a.entity+" "+context.a.year,context.b.map||context.b.entity+" "+context.b.year].join(" · ");
    if(context.kind==="evolution")return [l("Evolución histórica","Historical change"),context.target||context.ids.join(" / ")||context.query,context.start].filter(Boolean).join(" · ").slice(0,90);
    if(context.kind==="regional")return [l("Estudio regional","Regional study"),context.groups.map(g=>g.name||g.id).join(" / ").slice(0,60),context.year].join(" · ");
    if(context.kind==="analytics")return [kindNames.analytics,context.codes.join(" + "),context.year,context.mode].join(" · ");
    if(context.kind==="network") return [kindNames.network,context.codes.join(" + "),context.type,context.status,context.year].filter(Boolean).join(" · ").slice(0,100);
    if (context.kind === "atlas") return [kindNames.atlas, context.country, context.first?.start, context.route].filter(Boolean).join(" · ");
    return [kindNames[context.kind], context.indicator, context.codes.map(code => countryRef(code)?.label || code).join(" · ")]
      .filter(Boolean).join(" · ").slice(0, 100);
  }
  function projectForm(project) {
    const title = project ? l("Editar investigación", "Edit project") : l("Crear investigación", "Create project");
    const area = form(title, data => {
      const name = data.get("title").trim();
      const description = data.get("description").trim();
      if (!projectNameAvailable(library.projects, name, project?.id)) throw new Error("name");
      if (project) edit(project, next => { next.title = name; next.description = description; });
      else {
        const newItem = newProject(library.projects, name, description);
        commit([...library.projects, newItem], newItem.id);
      }
    });
    const titleInput = appendField(area, l("Título", "Title"), textInput("title", project?.title || "", 100));
    titleInput.required = true;
    appendField(area, l("Descripción", "Description"), textInput("description", project?.description || "", 1400, 2));
    area.append(submitButton(project ? l("Guardar cambios", "Save changes") : title));
    return area;
  }
  function addReference(project, selected, ref, saved) {
    if (!validReference(ref)) throw new Error("missing");
    if (selected.references.some(item => sameReference(item, ref))) {
      saved?.();
      render();
      status.textContent = l("La referencia ya está en la colección.", "This reference is already in the collection.");
      return;
    }
    edit(project, next => next.collections.find(group => group.id === selected.id).references.push(ref), saved);
  }
  function renderCollections(project, section) {
    const create = form(l("Nueva colección", "New collection"), data => {
      const id = crypto.randomUUID();
      const previous = collectionId;
      collectionId = id;
      try { edit(project, next => next.collections.push({ id, title: data.get("title").trim(), references: [] })); }
      catch (error) { collectionId = previous; throw error; }
    });
    appendField(create, l("Nombre de colección", "Collection name"), textInput("title", "", 100)).required = true;
    create.append(submitButton(l("Crear colección", "Create collection")));
    section.append(create);
    const selected = project.collections.find(group => group.id === collectionId) || project.collections[0];
    if (!selected) return;
    collectionId = selected.id;
    const picker = appendField(section, l("Colección", "Collection"), makeSelect(project.collections.map(group => [group.id, group.title]), "collection"));
    picker.value = selected.id;
    picker.addEventListener("change", () => { collectionId = picker.value; render("collection"); });
    const add = form(l("Agregar referencia", "Add reference"), data => {
      const value = data.get("reference");
      if (!value) throw new Error("missing");
      addReference(project, selected, countryRef(value) || { kind: "indicator", id: value, label: value });
    });
    const choices = [["", l("Elegí una referencia", "Choose a reference")],
      ...Object.values(countries).map(r => [r.id, r.label]), ...INDICATORS.map(id => [id, id])];
    appendField(add, l("País, territorio o indicador", "Country, territory or indicator"), makeSelect(choices, "reference")).required = true;
    add.append(submitButton(l("Agregar", "Add")));
    section.append(add);
    if (pending?.reference) section.append(button(l("Agregar referencia de la vista", "Add reference from view"),
      () => attempt(() => addReference(project, selected, pending.reference, () => { pending = null; })), "add-pending"));
    const codes = [...new Set(selected.references.filter(item => ["country", "territory"].includes(item.kind) && countryRef(item.id)).map(item => item.id))];
    const list = element("ul");
    for (const item of selected.references) {
      const row = element("li");
      row.append(button(refName(item), () => navigate(() => openReference(item, codes.slice(0, 5)))),
        document.createTextNode(" · " + kindNames[item.kind] + " "),
        button(l("Quitar", "Remove"), () => attempt(() => edit(project, next => {
          const group = next.collections.find(value => value.id === selected.id);
          group.references = group.references.filter(value => !sameReference(value, item));
        }))));
      row.lastElementChild.setAttribute("aria-label", l("Quitar ", "Remove ") + refName(item));
      list.append(row);
    }
    section.append(list);
    if (codes.length >= 2) {
      const compare = form(l("Comparar selección", "Compare selection"), data => {
        const selectedCodes = data.getAll("code");
        if (selectedCodes.length < 2 || selectedCodes.length > 5) {
          status.textContent = l("Elegí entre dos y cinco países.", "Choose between two and five countries.");
          return;
        }
        navigate(() => openContext({ kind: "statistical", codes: selectedCodes, benchmark: "world" }));
      });
      for (const code of codes) {
        const check = element("input", undefined, { type: "checkbox", name: "code", value: code });
        check.checked = codes.length <= 5;
        appendField(compare, countryRef(code).label, check);
      }
      compare.append(submitButton(l("Comparar países elegidos", "Compare selected countries")));
      section.append(compare);
    }
    section.append(button(l("Eliminar colección", "Delete collection"), () => {
      if (confirm(l("¿Eliminar esta colección?", "Delete this collection?"))) attempt(() =>
        edit(project, next => { next.collections = next.collections.filter(group => group.id !== selected.id); }));
    }));
  }
  function renderComparisons(project, section) {
    if (pending?.context && validContext(pending.context)) {
      const save = form(l("Guardar configuración", "Save configuration"), data => {
        const item = { id: crypto.randomUUID(), title: data.get("title").trim(), context: pending.context };
        edit(project, next => next.comparisons.push(item), () => { pending = null; });
      });
      appendField(save, l("Título de configuración", "Configuration title"), textInput("title", contextLabel(pending.context), 100)).required = true;
      save.append(submitButton(l("Guardar configuración", "Save configuration")));
      section.append(save);
    }
    const list = element("ul");
    for (const item of project.comparisons) {
      const row = element("li");
      row.append(button(item.title, () => navigate(() => openContext(item.context)), "restore"),
        document.createTextNode(" · " + contextLabel(item.context) + " "),
        button(l("Quitar", "Remove"), () => {
          if (confirm(l("¿Quitar la comparación? Las notas vinculadas quedarán como notas generales.",
            "Remove the comparison? Linked notes will become general notes."))) attempt(() => edit(project, next => {
            next.comparisons = next.comparisons.filter(value => value.id !== item.id);
            for (const note of next.notes) if (note.target?.kind === "comparison" && note.target.id === item.id) note.target = null;
          }));
        }));
      list.append(row);
    }
    section.append(list);
  }
  function renderReports(project, section) {
    if (!openReport) return;
    section.append(button(l("Crear informe", "Create report"), () => openReport(project)));
    for (const report of project.reports) {
      const row = element("p");
      row.append(button(report.config.title, () => openReport(project, report)),
        button(l("Eliminar informe", "Delete report"), () => {
          if (confirm(l("¿Eliminar esta configuración de informe?", "Delete this report configuration?"))) attempt(() =>
            edit(project, next => { next.reports = next.reports.filter(item => item.id !== report.id); }));
        }));
      section.append(row);
    }
  }
  function renderDashboard(project) {
    const dashboard = element("details", undefined, { class: "help-section" });
    const controls = element("div");
    dashboard.open = dashboardOpen;
    dashboard.append(element("summary", l("Panel personalizado", "Personal dashboard")), controls);
    content.append(dashboard);
    dashboard.addEventListener("toggle", () => {
      dashboardOpen = dashboard.open;
      controls.replaceChildren();
      if (!dashboard.open) return;
      const refs = new Map(project.collections.flatMap(group => group.references).map(ref => [JSON.stringify([ref.kind, ref.id]), ref]));
      const codes = [...refs.values()].filter(ref => ["country", "territory"].includes(ref.kind)).slice(0, 5).map(ref => ref.id);
      const items = new Map([
        ...[...library.projects].sort((a, b) => b.updated.localeCompare(a.updated)).map(p => ["project:" + p.id, [p.title, () => { projectId = p.id; collectionId = ""; render("project"); }]]),
        ...[...refs].map(([key, ref]) => ["ref:" + key, [refName(ref), () => navigate(() => openReference(ref, codes))]]),
        ...project.comparisons.map(item => ["comparison:" + item.id, [item.title, () => navigate(() => openContext(item.context))]]),
        ...project.reports.map(item => ["report:" + item.id, [item.config.title, () => openReport(project, item)]])
      ]);
      const picker = form(l("Agregar acceso", "Add shortcut"), data => attempt(() => edit(project,
        next => next.pins.push(data.get("pin")))));
      appendField(picker, l("Atajo", "Shortcut"), makeSelect([...items].filter(([key]) => !project.pins.includes(key))
        .map(([key, [title]]) => [key, title]), "pin")).required = true;
      picker.append(submitButton(l("Fijar", "Pin")));
      if (!project.pins.length) controls.append(element("p", l("Fijá un proyecto, una referencia, una comparación o un informe.",
        "Pin a project, reference, comparison or report.")));
      controls.append(picker);
      for (const [index, key] of project.pins.entries()) {
        const item = items.get(key);
        const row = element("div", undefined, { class: "research-shortcut" });
        row.append(item ? button(...item) : element("span", l("Acceso retirado", "Unavailable shortcut")),
          button(l("Desfijar", "Unpin"), () => attempt(() => edit(project, next => { next.pins = next.pins.filter(id => id !== key); }))));
        if (index > 0) row.append(button(l("Subir acceso", "Move shortcut up"), () => attempt(() => edit(project, next => {
          [next.pins[index - 1], next.pins[index]] = [next.pins[index], next.pins[index - 1]];
        }))));
        controls.append(row);
      }
    });
  }
  function renderNotes(project, section) {
    section.append(element("p", l("Contenido propio, guardado en este dispositivo.", "Your own content, stored on this device.")));
    const refs = [...new Map(project.collections.flatMap(group => group.references)
      .map(ref => [JSON.stringify([ref.kind, ref.id]), ref])).values()];
    if (pending?.reference && !refs.some(ref => sameReference(ref, pending.reference))) refs.unshift(pending.reference);
    const targets = [
      ...refs.map(ref => [{ kind: ref.kind, id: ref.id }, refName(ref)]),
      ...project.comparisons.map(item => [{ kind: "comparison", id: item.id }, item.title])
    ];
    const targetKey = value => JSON.stringify(value);
    const noteForm = item => {
      const label = item ? l("Editar nota", "Edit note") : l("Nueva nota", "New note");
      const area = form(label, data => {
        const selectedOption = data.get("target");
        const target = selectedOption ? targets[Number(selectedOption)]?.[0] : null;
        const note = { id: item?.id || crypto.randomUUID(), body: data.get("body").trim(), target };
        edit(project, next => {
          if (item) next.notes.splice(next.notes.findIndex(value => value.id === item.id), 1, note);
          else next.notes.push(note);
        });
      });
      appendField(area, l("Texto de la nota", "Note text"), textInput("body", item?.body || "", 2800, 3)).required = true;
      const target = appendField(area, l("Vincular con", "Link to"), makeSelect(
        [["", l("La investigación", "The project")], ...targets.map(([, name], index) => [index, name])], "target"));
      if (item?.target) {
        const chosen = targets.findIndex(([value]) => targetKey(value) === targetKey(item.target));
        if (chosen === -1) {
          const fallbackIndex = targets.length;
          targets.push([item.target, item.target.id]);
          target.append(element("option", item.target.id, { value: fallbackIndex }));
          target.value = String(fallbackIndex);
        } else target.value = String(chosen);
      } else if (!item && pending?.reference) {
        target.value = String(targets.findIndex(([value]) => sameReference(value, pending.reference)));
      }
      area.append(submitButton(item ? l("Guardar nota", "Save note") : l("Agregar nota", "Add note")));
      if (pending?.reference && ["country", "territory"].includes(pending.reference.kind) && !item) {
        area.append(button(l("Usar mi nota existente de la ficha", "Use my existing profile note"), () => {
          const original = legacyNote(pending.reference.id);
          if (!original || original.length > 2800 || area.elements.body.value) {
            status.textContent = l("La nota de ficha no está disponible, supera el límite o ya hay texto en este formulario.",
              "The profile note is unavailable, exceeds the limit, or this form already has text.");
            return;
          }
          area.elements.body.value = original;
          target.value = String(targets.findIndex(([value]) => sameReference(value, pending.reference)));
        }));
      }
      return area;
    };
    section.append(noteForm());
    for (const note of project.notes) {
      const detail = element("details");
      const editor = element("div");
      detail.addEventListener("toggle", () => {
        if (!detail.open) editor.replaceChildren();
        else if (!editor.firstChild) editor.append(noteForm(note));
      });
      detail.append(element("summary", note.body.slice(0, 90)), editor,
        button(l("Eliminar nota", "Delete note"), () => {
          if (confirm(l("¿Eliminar esta nota?", "Delete this note?"))) attempt(() =>
            edit(project, next => { next.notes = next.notes.filter(item => item.id !== note.id); }));
        }));
      section.append(detail);
    }
  }
  function renderTransfer(project, section) {
    if (project) {
      const include = appendField(section, l("Incluir notas privadas en el archivo", "Include private notes in the file"),
        element("input", undefined, { type: "checkbox" }));
      section.append(button(l("Exportar JSON", "Export JSON"), () => saveFile(encodeProject(project, include.checked), project.title), "export"));
      section.append(element("p", l("Si incluís notas privadas, quienes reciban el archivo podrán leerlas.", "If you include private notes, file recipients can read them.")));
    }
    const input = appendField(section, l("Archivo de investigación JSON", "Research JSON file"),
      element("input", undefined, { type: "file", accept: ".json,application/json" }));
    input.addEventListener("change", async () => {
      const request = ++importRequest;
      const file = input.files[0];
      importDraft = null;
      try {
        if (!file) return;
        if (file.size > MAX_BYTES) throw new Error("size");
        const imported = decodeProject(await file.text());
        if (!root.isConnected || request !== importRequest) return;
        importDraft = imported;
        render();
      } catch (error) {
        if (!root.isConnected || request !== importRequest) return;
        render();
        status.textContent = messages[error.message] || messages.structure;
      }
    });
    if (!importDraft) return;
    const candidate = importDraft;
    const title = projectNameAvailable(library.projects, candidate.title) ? candidate.title :
      candidate.title.slice(0, 85) + l(" (importada)", " (imported)");
    const preview = form(l("Crear desde JSON", "Create from JSON"), data => {
      const next = newProject(library.projects, data.get("title").trim(), candidate.description, candidate);
      commit([...library.projects, next], next.id, () => { importDraft = null; });
    });
    section.append(element("p", l("Archivo validado. Notas incluidas: ", "File validated. Notes included: ") + candidate.notes.length));
    appendField(preview, l("Título para la copia", "Title for the copy"), textInput("title", title, 100)).required = true;
    preview.append(submitButton(l("Crear investigación desde archivo", "Create project from file")));
    section.append(preview, button(l("Descartar importación", "Discard import"), () => { importDraft = null; render(); }));
    if (project) section.append(button(l("Reemplazar investigación seleccionada", "Replace selected project"), () => {
      if (!confirm(l(`¿Reemplazar el contenido de «${project.title}» con el archivo elegido?`,
        `Replace the contents of “${project.title}” with the chosen file?`))) return;
      attempt(() => {
        edit(project, next => {
          next.description = candidate.description;
          next.collections = candidate.collections;
          next.comparisons = candidate.comparisons;
          next.notes = candidate.notes;
          next.reports = candidate.reports;
          next.pins = candidate.pins;
        }, () => { importDraft = null; });
      });
    }));
  }
  function section(title) {
    const area = element("section", undefined, { class: "help-section" });
    area.append(element("h3", title));
    content.append(area);
    return area;
  }
  function render(focus) {
    const restoreFocus = content.contains(document.activeElement);
    content.replaceChildren();
    const header = element("header", undefined, { class: "research-library-header" });
    header.append(element("h3", l("Biblioteca local", "Local library")));
    content.append(header);
    const selector = appendField(header, l("Investigación", "Project"), makeSelect(
      [["", l("Nueva investigación", "New project")], ...library.projects.map(p => [p.id, p.title])], "project"));
    selector.value = projectId;
    selector.addEventListener("change", () => { projectId = selector.value; collectionId = ""; render("project"); });
    const project = library.projects.find(p => p.id === projectId);
    if (project) {
      header.append(element("h4", project.title), element("p", [
        `${project.collections.length} ${l("colecciones", "collections")}`,
        `${project.comparisons.length} ${l("comparaciones", "comparisons")}`,
        `${project.notes.length} ${l("notas", "notes")}`,
        `${project.reports.length} ${l("informes", "reports")}`
      ].join(" · ")));
    } else if (!library.projects.length) header.append(element("p", l("Creá una investigación para guardar fuentes y preparar informes desde este dispositivo.",
      "Create a project to save sources and prepare reports on this device.")));
    if (pending) content.append(element("p", pending.reference ? refName(pending.reference) : contextLabel(pending.context), { "data-research-pending": "" }));
    content.append(projectForm(project));
    if (project) {
      const duplicate = form(l("Duplicar investigación", "Duplicate project"), data => {
        const copy = newProject(library.projects, data.get("title").trim(), project.description, project);
        commit([...library.projects, copy], copy.id);
      });
      appendField(duplicate, l("Título de la copia", "Copy title"), textInput("title", project.title.slice(0, 88) + l(" (copia)", " (copy)"), 100)).required = true;
      duplicate.append(submitButton(l("Duplicar", "Duplicate")));
      const management = element("details");
      management.append(element("summary", l("Duplicar o eliminar", "Duplicate or delete")), duplicate,
        button(l("Eliminar investigación", "Delete project"), () => {
          if (confirm(l(`¿Eliminar «${project.title}» y su contenido?`, `Delete “${project.title}” and its contents?`))) {
            attempt(() => commit(library.projects.filter(p => p.id !== project.id), ""));
          }
        }, "delete"));
      content.append(management);
      renderDashboard(project);
      renderReports(project, section(l("Informes", "Reports")));
      renderCollections(project, section(l("Colecciones", "Collections")));
      renderComparisons(project, section(l("Comparaciones", "Comparisons")));
      renderNotes(project, section(l("Notas", "Notes")));
    }
    renderTransfer(project, section(l("Importar y exportar", "Import and export")));
    const local = element("details");
    local.append(element("summary", l("Almacenamiento local", "Local storage")),
      button(l("Recargar biblioteca", "Reload library"), () => { library = null; store = createResearchStore(read, write); load(); }));
    if (library.projects.length) local.append(button(l("Eliminar todas las investigaciones", "Delete all projects"), () => {
      if (confirm(l("¿Eliminar todas las investigaciones de este dispositivo?", "Delete all research projects on this device?"))) attempt(() => commit([], ""));
    }));
    content.append(local);
    if (focus === "collection") content.querySelector('select[name="collection"]')?.focus();
    else if (focus === "project" || restoreFocus) selector.focus();
  }
  root.append(status, content);
  load();
  root.querySelector("select")?.focus();
}

if (typeof window !== "undefined") window.GeoRiskResearch = { mountResearch };
