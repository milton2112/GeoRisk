import { evaluateAnswer, orderedOptions } from "./app-learning.js";
import { storageKey, blank, lessonStore, importLesson, shareLesson, sequence, templates, candidates,
  formats, types, maxActivities } from "./app-teacher-model.js";
import { MAX_BYTES } from "./app-research-store.js";

let returnToSlide;
let resumeMaterial;

function downloadJson(content,name) {
  const link=document.createElement("a");
  link.download=name+".json";
  link.href=URL.createObjectURL(new Blob([content],{type:"application/json"}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}

export function mount(root, api) {
  const { t, escape:esc, areas, levels, catalog, index, language, signal, select } = api;
  const byId = id => catalog.get(id);
  const find = selector => root.querySelector(selector);
  const button = (action,label,primary=false) =>
    `<button type="button" data-teach="${esc(action)}" class="panel-action-button ${primary?"learn-primary":""}">${esc(label)}</button>`;
  const all = t("Todos","All");
  const typeLabels = Object.fromEntries(types.map((type,i)=>[type,[
    t("Opción múltiple","Multiple choice"),t("Localización","Location"),t("Comparación","Comparison"),
    t("Cronología","Timeline"),t("Verdadero o falso","True or false"),t("Lectura de tabla","Read a table")][i]]));
  const formatLabels = Object.fromEntries(formats.map((format,i)=>[format,[
    t("Temática","Thematic"),t("Mixta","Mixed"),t("Diagnóstico","Diagnostic"),
    t("Repaso","Review"),t("Cierre","Exit quiz")][i]]));
  const materials = {plan:t("Plan de clase","Lesson plan"),questions:t("Cuestionario","Questionnaire"),
    solutions:t("Hoja de soluciones","Answer key"),references:t("Fuentes","Sources")};
  const regionLabels = {America:t("América","Americas"),Europe:t("Europa","Europe"),Asia:"Asia",
    Africa:t("África","Africa"),Oceania:t("Oceanía","Oceania"),Antarctica:t("Antártida","Antarctica")};
  const plans = templates(t);
  const back = button("edit",t("Volver al plan","Back to plan"));
  const library = button("library",t("Mis clases","My lessons"));
  const missing = t("Faltan actividades. Volvé a abrir con conexión o quitá las referencias pendientes.",
    "Some activities are unavailable. Reopen online or remove unavailable references.");
  const storageError = t("No se pudo guardar. Revisá el espacio disponible o los cambios en otra pestaña.",
    "Could not save. Check available space or changes in another tab.");
  let store, lessons, draft, deck, position, restore, batch, answers, order, paper="A4";
  let baseline;
  const endPresentation = () => { restore?.(); restore=undefined; };
  signal.addEventListener("abort",endPresentation,{once:true});

  if (!document.getElementById("teacher-style")) {
    const link=document.createElement("link");
    link.rel="stylesheet";
    link.id="teacher-style";
    link.href=new URL("./app-teacher.css",import.meta.url).href;
    document.head.append(link);
  }
  // The shared print sheet can load before the first service worker takes control.
  const sheet=document.querySelector("link[data-geo-risk-polish]")?.href;
  if (sheet && navigator.serviceWorker?.controller && navigator.onLine && globalThis.caches) {
    caches.match(sheet).then(async cached=>{
      if (cached || signal.aborted) return;
      const cache=navigator.connection?.saveData?"only-if-cached":"force-cache";
      const response=await fetch(sheet,{cache,mode:"same-origin",signal});
      await response.body?.cancel();
    }).catch(()=>{ /* Optional offline copy. */ });
  }
  function openStore() {
    try {
      store=lessonStore(()=>localStorage.getItem(storageKey),raw=>{
        localStorage.setItem(storageKey,raw);
        return true;
      });
      lessons=store.open();
    } catch { lessons=null; }
  }
  function render(title,body,message="",focus="h3") {
    root.innerHTML=`<h3 tabindex="-1">${esc(title)}</h3><p data-notice role="status" tabindex="-1">${esc(message)}</p>${body}`;
    (find(focus)||find("h3")).focus();
  }
  function notice(message) {
    const node=find("[data-notice]");
    node.textContent=message;
    node.focus();
  }
  let closeMaterials;
  async function materialsHub() {
    const trigger=find('[data-teach="materials"]');
    if (trigger) trigger.disabled=true;
    try {
      const module=await import("./app-materials.js");
      if (signal.aborted || (trigger && !trigger.isConnected)) return;
      closeMaterials=module.openMaterials(root,{...api,lessons,home,render,notice,choices,downloadJson,
        solution:item=>solution(item,true),resume:resumeMaterial,
        leave:(state,action,item)=>{resumeMaterial=state; return api.visit(action,item);}});
      resumeMaterial=null;
    } catch { home(t("Materiales no disponibles. Reconectá.","Materials unavailable. Reconnect.")); }
  }
  function home(message="") {
    closeMaterials?.();
    closeMaterials=null;
    endPresentation();
    const saved = lessons?.map((lesson,i)=>`<li><strong>${esc(lesson.title)}</strong>
      <span>${lesson.ids.length} · ${lesson.minutes} min</span>
      ${button("open:"+i,t("Editar","Edit"))}${button("copy:"+i,t("Duplicar","Duplicate"))}
      ${button("delete:"+i,t("Eliminar","Delete"))}</li>`).join("");
    const unavailable=t("Registro incompatible o inaccesible. Podés explorar y exportar sin sobrescribirlo.",
      "Storage incompatible or unavailable. Explore and export without overwriting it.");
    render(t("Espacio docente","Teaching workspace"),`
      <div class="teacher-bar">${button("new",t("Crear clase","New lesson"),true)}
      ${button("materials",t("Materiales educativos","Learning materials"))}
      ${button("exit",t("Aprendizaje individual","Individual learning"))}</div>
      <p>${t("Preparación local. Las evaluaciones no son supervisadas. Evitá incluir datos personales.",
        "Local preparation. Assessments are unsupervised. Avoid entering personal information.")}</p>
      <h4>${t("Empezar desde una plantilla","Start from a template")}</h4>
      <div class="learn-grid">${plans.map((p,i)=>`<button type="button" data-teach="template:${i}">
        <strong>${p.title}</strong><span>${p.goals}</span>
        <small>${p.ids.filter(byId).length} / ${p.ids.length} ${t("disponibles","available")}</small></button>`).join("")}</div>
      <h4>${t("Mis clases","My lessons")} · ${lessons?.length??"—"} / 20</h4>
      ${lessons ? (saved?`<ul class="teacher-library">${saved}</ul>`:t("Todavía no hay clases guardadas.","No saved lessons yet.")):
        `<p>${unavailable}</p>${button("recover",t("Restablecer biblioteca docente","Reset teaching library"))}`}
      <label>${t("Importar como copia · JSON","Import as copy · JSON")}
        <input type="file" accept=".json" data-import-lesson></label>`,message);
  }
  function commit(next) {
    try {
      if (!lessons) throw Error("storage");
      lessons=store.save(next);
      return true;
    } catch {
      notice(next.length>20?t("Límite de 20 clases.","20 lesson limit."):storageError);
      return false;
    }
  }
  function begin(lesson) {
    draft=structuredClone(lesson);
    baseline=JSON.stringify(draft);
    editor(draft.ids.some(id=>!byId(id))?missing:"");
  }
  function editor(message="") {
    const field=(key,label,max)=>`<label>${label}<textarea name="${key}" maxlength="${max}" rows="2">${esc(draft[key])}</textarea></label>`;
    const check=(key,label)=>`<label class="teacher-check"><input type="checkbox" name="${key}" ${draft[key]?"checked":""}>${label}</label>`;
    const countryNames=Object.fromEntries(Object.entries(index).map(([code,c])=>[code,c.name+" · "+code]));
    const tags = (key,label,choices,limit)=>`<div>${select(key,label,{"":t("Agregar…","Add…"),...choices},"")}
      ${draft[key].map((v,i)=>button("remove-"+key+":"+i,"× "+(choices[v]||v))).join("")}
      <small>${draft[key].length} / ${limit}</small></div>`;
    render(t("Planificador de clase","Lesson planner"),`
      <div class="teacher-bar">${library}${button("save",t("Guardar clase","Save lesson"),true)}
        ${button("share",t("Revisar exportación","Review export"))}</div>
      <div class="learn-fields"><label>${t("Título","Title")}<input name="title" maxlength="100" value="${esc(draft.title)}"></label>
      <label>${t("Minutos estimados","Estimated minutes")}<input type="number" name="minutes" min="1" max="480" value="${draft.minutes}"></label></div>
      ${field("goals",t("Objetivos de aprendizaje","Learning objectives"),800)}
      <details><summary>${t("Descripción y notas privadas","Description and private notes")}</summary>
      ${field("description",t("Descripción compartida","Shared description"),800)}
      ${field("notes",t("Notas docentes · solo locales","Teacher notes · local only"),2000)}</details>
      <h4>${t("Selección de actividades","Activity selection")}</h4>
      <p>${t("Los filtros se aplican a nuevas incorporaciones. Las actividades elegidas conservan su orden.",
        "Filters apply to additions. Selected activities keep their order.")}</p>
      <div class="learn-fields">
      ${select("area",t("Área","Area"),{"":all,...areas},draft.area)}
      ${select("level",t("Nivel","Level"),{"":all,...levels},draft.level)}
      ${select("type",t("Tipo","Type"),{"":all,...typeLabels},draft.type)}</div>
      <div class="learn-fields">${tags("codes",t("Países","Countries"),countryNames,12)}
      ${tags("regions",t("Regiones","Regions"),regionLabels,8)}</div>
      <div data-options></div><div data-selected></div>
      <h4>${t("Sesión y evaluación","Session and assessment")}</h4>
      <div class="learn-fields">${select("format",t("Modalidad","Format"),formatLabels,draft.format)}
      ${select("shuffle",t("Orden","Order"),{false:t("Fijo","Fixed"),true:t("Aleatorio con semilla","Seeded shuffle")},draft.shuffle)}
      <label>${t("Semilla","Seed")}<input name="seed" maxlength="64" value="${esc(draft.seed)}"></label>
      ${select("immediate",t("Corrección","Feedback"),{false:t("Al finalizar","At the end"),true:t("Inmediata","Immediate")},draft.immediate)}</div>
      ${check("explain",t("Mostrar explicaciones","Show explanations"))}
      ${check("sources",t("Mostrar fuentes","Show sources"))}
      <div class="teacher-bar">${button("start",t("Iniciar evaluación","Start assessment"),true)}
      ${button("slides",t("Presentar","Present"))}</div>
      <h4>${t("Materiales e impresión","Materials and printing")}</h4>
      <div class="teacher-bar">${Object.entries(materials).map(([key,label])=>button("preview:"+key,label)).join("")}</div>`,message);
    refresh();
  }
  function refresh(focus) {
    const options=candidates(draft,catalog,index);
    const choices=Object.fromEntries(options.map(item=>[item.id,item.prompt]));
    find("[data-options]").innerHTML=options.length?`
      ${select("candidate",t("Disponibles","Available")+" · "+options.length,choices,options[0].id)}
      <div class="teacher-bar">${button("add",t("Añadir selección","Add selection"))}
      <label>${t("Cantidad a añadir","Number to add")}<input name="quantity" type="number" min="1" max="20" value="1"></label>
      ${button("batch",t("Añadir primeras","Add first matches"))}</div>`:
      `<p role="status">${t("Sin más coincidencias. Ampliá los filtros o reconectá para recuperar datos.",
        "No further matches. Broaden filters or reconnect to restore data.")}</p>`;
    find("[data-selected]").innerHTML=`<h4 tabindex="-1">${t("Secuencia","Sequence")} · ${draft.ids.length}/20</h4>
      <ol>${draft.ids.map((id,i)=>`<li>${esc(byId(id)?.prompt||t("Pendiente","Unavailable")+" · "+id)}
      <div class="teacher-bar">${i?button("up:"+i,t("Subir","Move up")+" "+(i+1)):""}
      ${i<draft.ids.length-1?button("down:"+i,t("Bajar","Move down")+" "+(i+1)):""}
      ${button("remove:"+i,t("Quitar","Remove")+" "+(i+1))}</div></li>`).join("")}</ol>`;
    if (focus) (find('[data-teach="'+focus+'"]')||find("[data-selected] h4")).focus();
  }
  function ready() {
    if (!draft.title.trim() || !draft.goals.trim() || !draft.ids.length || (draft.shuffle&&!draft.seed.trim()) ||
        !Number.isInteger(draft.minutes) || draft.minutes<1 || draft.minutes>480) {
      notice(t("Completá título, objetivos, duración de 1 a 480 minutos, al menos una actividad y semilla si usás azar.",
        "Enter a title, objectives, 1–480 minutes, at least one activity and a seed if shuffling."));
      return false;
    }
    if (draft.ids.some(id=>!byId(id))) { notice(missing); return false; }
    if (draft.format==="theme" && new Set(draft.ids.map(id=>byId(id).area)).size>1) {
      notice(t("Elegí una sola área o cambiá a Mixta.","Choose one area or switch to Mixed."));
      return false;
    }
    return true;
  }

  function table(item) {
    if (!item.table) return "";
    return `<table><caption>${esc(item.date)} · USD</caption><tbody>${item.table.map(([key,value])=>
      `<tr><th scope="row">${esc(key)}</th><td>${esc(value)}</td></tr>`).join("")}</tbody></table>`;
  }
  function references(items) {
    const links=new Map();
    for (const item of items) for (const [label,url] of item.sources) links.set(url,label);
    return `<ul>${[...links].map(([url,label])=>`<li><a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)}</a>
      <small>${esc(url)}</small></li>`).join("")}</ul>`;
  }
  function solution(item,explain=draft.explain) {
    return `<strong>${esc(item.answer.map(k=>item.options[k]).join(" → "))}</strong>
      ${explain?`<p>${esc(item.explanation)}</p>`:""}`;
  }
  function choices(item) {
    return table(item)+`<ul>${orderedOptions(item).map(key=>`<li>${esc(item.options[key])}</li>`).join("")}</ul>`;
  }
  function preview(kind) {
    const items=sequence(draft).map(byId);
    let body="";
    if (kind==="references") body=references(items);
    else {
      if (kind==="plan") body=`<p>${esc(draft.description)}</p><h4>${t("Objetivos","Objectives")}</h4>
        <p>${esc(draft.goals)}</p><p>${t("Duración estimada","Estimated duration")} · ${draft.minutes} min · ${formatLabels[draft.format]}</p>
        <p>${esc([...draft.codes,...draft.regions.map(r=>regionLabels[r])].join(" · "))}</p>`;
      body+=items.map((item,i)=>`<section><h4>${i+1}. ${esc(item.prompt)}</h4>
        ${kind==="questions"?choices(item):kind==="solutions"?solution(item):esc(api.topics[item.topic])}</section>`).join("");
      if (kind==="plan" && draft.sources) body+=references(items);
    }
    render(materials[kind],`<div class="teacher-bar">${back}
      ${select("paper",t("Papel","Paper"),{A4:"A4",Letter:t("Carta","Letter")},paper)}
      ${button("print",t("Imprimir o guardar PDF","Print or save PDF"),true)}</div>
      <article class="research-report-preview" data-paper="${paper}" data-sheet="${kind}">
      <header class="research-report-cover"><h2>${esc(draft.title)}</h2><p>${materials[kind]}</p></header>${body}</article>`);
  }
  function slides(start=0) {
    deck=[{title:draft.title,body:`<p>${esc(draft.description)}</p><h4>${t("Objetivos","Objectives")}</h4><p>${esc(draft.goals)}</p>`}];
    const items=sequence(draft).map(byId);
    for (const code of draft.codes) {
      const country=index[code];
      if (!country) continue;
      const info=[code,regionLabels[country.continent],country.general?.capital?.name].filter(Boolean);
      deck.push({code,title:country.name,body:`<p>${t("Código · Continente · Capital","Code · Continent · Capital")}</p>
        <p>${esc(info.join(" · "))}</p>${button("visit:country",t("Ficha nacional","Country profile"))}
        ${api.mapAvailable?button("visit:map",t("Mapa","Map")):""}`});
    }
    for (const item of items) {
      deck.push({title:item.prompt,body:choices(item)});
      const related=item.event?button("visit:atlas","Atlas"):item.area==="economy"?
        button("visit:series",t("Comparar series","Compare series")):item.topic==="bilateral"?
        button("visit:bilateral",t("Comparación bilateral","Bilateral comparison")):"";
      deck.push({title:t("Solución","Solution"),item,body:solution(item)+related});
    }
    deck.push({title:t("Síntesis","Summary"),body:`<ul>${[...new Set(items.map(i=>api.topics[i.topic]))].map(label=>`<li>${label}</li>`).join("")}</ul>`});
    if (draft.sources) deck.push({title:materials.references,body:references(items)});
    restore=api.present();
    position=Math.min(start,deck.length-1);
    slide();
  }
  function slide() {
    const current=deck[position];
    render(current.title,`<section class="teacher-slide">${current.body}</section>
      <div class="teacher-bar">${position?button("previous",t("Anterior","Previous")):""}
      <span role="status">${position+1} / ${deck.length}</span>
      ${position<deck.length-1?button("forward",t("Siguiente","Next"),true):""}${back}</div>
      ${current.code||current.item?`<p>${t("Para volver desde otro recurso, abrí Aprender → Espacio docente.",
      "Return from a resource via Learn → Teaching workspace.")}</p>`:""}`);
  }
  function start(ids) {
    batch=ids;
    answers=[];
    order=[];
    ask();
  }
  function ask() {
    const item=byId(batch[answers.length]);
    const options=orderedOptions(item).filter(k=>!order.includes(k));
    render(item.prompt,`<p>${formatLabels[draft.format]} · ${answers.length+1} / ${batch.length}</p>
      ${table(item)}${order.length?`<p role="status">${order.map(k=>esc(item.options[k])).join(" → ")}</p>
      ${button("undo",t("Deshacer","Undo"))}`:""}
      <div class="learn-grid">${options.map((key,i)=>button("answer:"+i,item.options[key])).join("")}</div>
      ${button("stop",t("Salir de la sesión","Exit session"))}`);
  }
  function respond(i) {
    const item=byId(batch[answers.length]);
    order.push(orderedOptions(item).filter(key=>!order.includes(key))[i]);
    const correct=evaluateAnswer(item,order);
    if (correct===null) return ask();
    answers.push(correct);
    order=[];
    if (!draft.immediate) return advance();
    render(correct?t("Correcto","Correct"):t("Incorrecto","Incorrect"),
      solution(item)+(draft.sources?references([item]):"")+button("advance",t("Continuar","Continue"),true));
  }
  function advance() {
    if (answers.length<batch.length) return ask();
    const correct=answers.filter(Boolean).length;
    render(t("Resultados de esta sesión","Session results"),`<p>${t("Aciertos","Correct")} · ${api.ratio(correct,answers.length)}</p>
      ${button("review",t("Revisar soluciones","Review solutions"))}
      ${correct<batch.length?button("repeat",t("Repasar errores","Review mistakes")):""}${back}`);
  }

  root.addEventListener("input",event=>{
    if (closeMaterials) return;
    const el=event.target;
    if (!draft || !["title","description","goals","minutes","notes","seed"].includes(el.name)) return;
    draft[el.name]=el.name==="minutes"?el.valueAsNumber:el.value;
  });
  root.addEventListener("change",async event=>{
    if (closeMaterials) return;
    const el=event.target;
    const key=el.name;
    if (el.matches("[data-import-lesson]")) {
      const file=el.files[0];
      if (!file) return;
      try {
        if (file.size>MAX_BYTES) throw Error("size");
        const next=importLesson(await file.text(),catalog,index);
        if (!signal.aborted && el.isConnected) begin(next);
      } catch (error) {
        if (el.isConnected) notice(error.message==="missing"?missing:t("JSON incompatible o inválido.","Incompatible or invalid JSON."));
        el.value="";
      }
    } else if (key==="paper") {
      paper=el.value;
      find("article").dataset.paper=paper;
    } else if (["codes","regions"].includes(key)) {
      if (!el.value || draft[key].includes(el.value)) return;
      if (draft[key].length>=(key==="codes"?12:8)) return notice(t("Límite alcanzado.","Limit reached."));
      draft[key].push(el.value);
      editor();
      find('[name="'+key+'"]').focus();
    } else if (["area","type","level"].includes(key)) {
      draft[key]=el.value;
      refresh();
    } else if (key==="format") draft.format=el.value;
    else if (["shuffle","immediate"].includes(key)) draft[key]=el.value==="true";
    else if (["sources","explain"].includes(key)) draft[key]=el.checked;
  });
  root.addEventListener("click",async event=>{
    const target=event.target.closest("[data-teach]");
    if (!target) return;
    const [action,arg]=target.dataset.teach.split(":");
    const i=Number(arg);
    switch(action) {
      case "materials": return materialsHub();
      case "exit":
        signal.removeEventListener("abort",endPresentation);
        return api.exit();
      case "recover":
        if (confirm(t("¿Borrar solo el registro docente incompatible?","Delete only the incompatible teaching record?"))) {
          try { localStorage.removeItem(storageKey); openStore(); home(); } catch { notice(storageError); }
        }
        return;
      case "library":
        if (JSON.stringify(draft)===baseline || confirm(t("¿Descartar los cambios?","Discard changes?"))) home();
        return;
      case "template": return begin({...plans[i],id:crypto.randomUUID()});
      case "new": return begin(blank());
      case "open": return begin(lessons[i]);
      case "copy": return begin({...lessons[i],id:crypto.randomUUID(),title:(t("Copia · ","Copy · ")+lessons[i].title).slice(0,100)});
      case "delete":
        if (confirm(t("¿Eliminar esta clase?","Delete this lesson?")) && commit(lessons.filter((_,n)=>n!==i))) home();
        return;
      case "save":
        if (ready() && commit([...(lessons||[]).filter(row=>row.id!==draft.id),structuredClone(draft)])) {
          baseline=JSON.stringify(draft);
          notice(t("Clase guardada.","Lesson saved."));
        }
        return;
      case "remove-codes":
      case "remove-regions":
        draft[action.slice(7)].splice(i,1);
        return editor();
      case "add":
      case "batch": {
        const available=candidates(draft,catalog,index);
        const count=action==="add"?1:find('[name="quantity"]').valueAsNumber;
        if (!Number.isInteger(count)||count<1||count>available.length||draft.ids.length+count>maxActivities)
          return notice(t("Reducí la cantidad o ampliá los filtros. Máximo 20 actividades.",
            "Reduce the count or broaden filters. Maximum 20 activities."));
        if (action==="add") draft.ids.push(find('[name="candidate"]').value);
        else draft.ids.push(...available.slice(0,count).map(row=>row.id));
        return refresh("remove:"+(draft.ids.length-1));
      }
      case "remove":
        draft.ids.splice(i,1);
        return refresh("remove:"+Math.min(i,draft.ids.length-1));
      case "up":
      case "down": {
        const j=i+(action==="up"?-1:1);
        [draft.ids[i],draft.ids[j]]=[draft.ids[j],draft.ids[i]];
        return refresh("remove:"+j);
      }
      case "edit": endPresentation(); return editor();
      case "share":
        if (ready()) render(t("Contenido del archivo","File contents"),
          `<p>${t("Se excluyen notas privadas y resultados. Revisá el texto antes de compartir.",
            "Private notes and results are excluded. Check the text before sharing.")}</p>
          <pre>${esc(shareLesson(draft))}</pre>${button("download",t("Descargar JSON","Download JSON"),true)}${back}`);
        return;
      case "download": {
        // Download exactly the reviewed text. No capture library or remote URL is needed.
        downloadJson(find("pre").textContent,"georisk-lesson-v1");
        return;
      }
      case "preview": if (ready()) preview(arg); return;
      case "print": return window.print();
      case "slides": if (ready()) slides(); return;
      case "previous": position--; return slide();
      case "forward": position++; return slide();
      case "visit": {
        const current=deck[position];
        returnToSlide={draft,position,baseline};
        endPresentation();
        return api.visit(arg,current.item||{codes:[current.code]});
      }
      case "start": if (ready()) start(sequence(draft)); return;
      case "stop":
        if (confirm(t("¿Salir y descartar esta sesión?","Exit and discard this session?"))) editor();
        return;
      case "answer": return respond(i);
      case "undo": order.pop(); return ask();
      case "advance": return advance();
      case "repeat": return start(batch.filter((_,n)=>!answers[n]));
      case "review":
        return render(materials.solutions,batch.map((key,n)=>{
          const item=byId(key);
          return `<h4>${n+1}. ${esc(item.prompt)}</h4>${solution(item)}${draft.sources?references([item]):""}`;
        }).join("")+back);
    }
  });
  openStore();
  if (resumeMaterial) materialsHub();
  else if (returnToSlide) {
    ({draft,position,baseline}=returnToSlide);
    returnToSlide=undefined;
    if (draft.ids.every(byId)) slides(position);
    else editor(missing);
  } else home();
}
