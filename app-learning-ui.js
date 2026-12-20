import { generate, resources, orderedOptions, evaluateAnswer } from "./app-learning.js";
import { choose, empty, key, parseProgress, statistics } from "./app-learning-progress.js";

let progress;
let storageIssue = false;
let protectedRecord = false;
let filters = {area:"", level:"", mode:"practice", topic:"", count:5};
function save() {
  if (protectedRecord) return;
  try {
    localStorage.setItem(key,JSON.stringify(progress));
    storageIssue = false;
  } catch { storageIssue = true; }
}

export async function mount(root, {index, language, signal, load, download, escape, visit, pick, mapAvailable, picked, present}) {
  const t = (es,en)=>language==="en" ? en : es;
  const areas = {geo:t("Geografía","Geography"),history:t("Historia","History"),economy:t("Economía","Economics"),politics:t("Geopolítica","Geopolitics")};
  const topics = {bilateral:t("Identificar al país informante","Identify the reporting country"),
    capital:t("Reconocer capitales","Recognise capitals"),location:t("Localizar países","Locate countries"),
    events:t("Identificar acontecimientos","Identify events"),timeline:t("Ordenar acontecimientos","Sequence events"),
    compare:t("Comparar indicadores","Compare indicators"),trade:t("Interpretar comercio","Interpret trade"),
    membership:t("Distinguir membresías","Distinguish memberships"),risk:t("Evaluar cobertura","Assess coverage")};
  const levels = {1:t("Básico","Basic"),2:t("Intermedio","Intermediate"),3:t("Avanzado","Advanced")};
  const modeLabels = {practice:t("Práctica libre","Free practice"),theme:t("Sesión temática","Thematic session"),
    exam:t("Evaluación","Assessment"),review:t("Repaso de errores","Review mistakes")};
  if (!progress) {
    try {
      const raw = localStorage.getItem(key);
      progress = raw===null ? empty() : parseProgress(raw);
    } catch {
      storageIssue = protectedRecord = true;
      progress = empty();
    }
  }
  const results = await Promise.allSettled(resources.map(load));
  if (signal.aborted) return;
  const data = {};
  results.forEach((r,i)=>{ if (r.status==="fulfilled") data[resources[i]]=r.value; });
  const items = generate(index,data,language);
  const catalog = new Map(items.map(item=>[item.id,item]));
  const unavailable = resources.length - Object.keys(data).length;
  const button = (action,text,primary=false)=>`<button type="button" class="panel-action-button ${primary?"learn-primary":""}" data-learn="${escape(action)}">${escape(text)}</button>`;
  const select = (id,label,choices,value)=>`<label>${label}<select name="${id}">${Object.entries(choices).map(([k,v])=>
    `<option value="${escape(k)}" ${String(value)===k?"selected":""}>${escape(v)}</option>`).join("")}</select></label>`;
  const total = answers=>answers.filter(Boolean).length;
  function ratio(correct,count) {
    return count ? correct+" / "+count+" · "+Math.round(100*correct/count)+"%" : t("Sin evaluar","Not assessed");
  }
  function show(content,focus="h3") {
    const warning = storageIssue ? t("Solo en memoria. Revisá la cuota o el registro incompatible antes de reiniciar.",
      "Memory only. Check storage space or incompatible data before resetting.") : "";
    root.innerHTML = `<p role="alert">${warning}</p>${content}`;
    const target = root.querySelector(focus);
    if (target) { target.tabIndex = -1; target.focus(); }
  }
  const homeButton = button("home",t("Volver al centro","Back to learning"));
  function dashboard(message="") {
    const scores = statistics(progress);
    const all = t("Todas las áreas","All areas");
    const review = new Set();
    const cards = Object.entries(areas).map(([area,label])=>{
      let correct=0, count=0;
      for (const item of items.filter(row=>row.area===area)) {
        const score = scores.get(item.id);
        if (!score) continue;
        correct+=score.correct;
        count+=score.total;
        if (score.review) review.add(topics[item.topic]);
      }
      return `<button type="button" data-learn="area:${area}" aria-pressed="${filters.area===area}"><strong>${label}</strong><span>${ratio(correct,count)}</span></button>`;
    }).join("");
    const answers = [...progress.history,progress.active].filter(Boolean).flatMap(row=>row.answers);
    const history = progress.history.slice().reverse().map(row=>`<li>${new Date(row.date).toLocaleDateString(language)} · ${modeLabels[row.mode]} · ${ratio(total(row.answers),row.ids.length)}</li>`).join("");
    show(`<h3>${t("Elegí qué practicar","Choose what to practise")}</h3>
      ${button("teacher",t("Espacio docente","Teaching workspace"))}
      <p role="status">${escape(message)}</p>
      ${progress.active?button("continue",t("Continuar sesión","Resume session"),true):""}
      <p>${t("Aciertos / respuestas","Correct / answered")} · ${ratio(total(answers),answers.length)}</p>
      <div class="learn-grid">${cards}</div>
      <div class="learn-fields">${select("mode",t("Modalidad","Mode"),modeLabels,filters.mode)}
      ${select("area",t("Área","Area"),{"":all,...areas},filters.area)}
      ${select("level",t("Nivel","Level"),{"":t("Todos","All"),...levels},filters.level)}
      ${select("count",t("Cantidad máxima","Maximum activities"),{1:"1",3:"3",5:"5",10:"10",20:"20"},filters.count)}
      <div id="learn-topic"></div></div>
      <div role="status" id="learn-count"></div>${button("start",t("Empezar","Start"),true)}
      <p>${t("Para repasar","To review")} · ${[...review].join(", ")||"—"}</p>
      <details><summary>${t("Resultados y datos locales","Results and local data")}</summary>
      <p>${t("Últimas 20 sesiones terminadas y sesión en curso. Las áreas cuentan actividades disponibles.",
        "Last 20 completed sessions and current session. Areas count available activities.")}</p>
      <ol>${history}</ol>${button("export",t("Exportar JSON","Export JSON"))}
      <label>${t("Importar progreso","Import progress")} <input type="file" accept=".json" id="learn-import"></label>
      ${button("reset",t("Reiniciar progreso","Reset progress"))}</details>
      <p>${t("Recursos sin cargar","Unavailable resources")} · ${unavailable}. ${t("Las fuentes externas requieren conexión. Reabrí el centro para reintentar.",
        "External sources need a connection. Reopen to retry.")}</p>`);
    updateFilters();
  }
  function updateFilters() {
    const theme = root.querySelector("#learn-topic");
    const available = items.filter(i=>(!filters.area||filters.area===i.area) && (!filters.level||filters.level===String(i.level)));
    const choices = Object.fromEntries(available.map(i=>[i.topic,topics[i.topic]]));
    if (!Object.hasOwn(choices,filters.topic)) filters.topic=Object.keys(choices)[0]||"";
    if (document.activeElement?.name!=="topic") theme.innerHTML = filters.mode==="theme"?select("topic",t("Objetivo","Goal"),choices,filters.topic):"";
    const ids=choose(items,statistics(progress),filters);
    root.querySelector("#learn-count").textContent=ids.length ? ids.length+" "+t("actividades en esta sesión","activities in this session") :
      t("Sin actividades para estos filtros. Probá otra combinación.","No matching activities. Try other filters.");
    root.querySelector('[data-learn="start"]').disabled=!ids.length;
  }
  let order=[];
  function current() {
    const s=progress.active;
    return catalog.get(s.ids[s.answers.length-Number(s.feedback)]);
  }
  function question() {
    const s=progress.active;
    const item=current();
    if (!item) return dashboard(t("Faltan datos de la sesión. Reintentá con conexión.","Session data unavailable. Retry online."));
    const step=s.answers.length+Number(!s.feedback);
    const title=`<p>${modeLabels[s.mode]} · ${step} / ${s.ids.length} · ${levels[item.level]} · ${topics[item.topic]}</p><h3>${escape(item.prompt)}</h3>`;
    if (s.feedback) {
      const correct=item.answer.map(k=>item.options[k]).join(" → ");
      const links=item.sources.map(([label,url])=>`<a target="_blank" rel="noopener noreferrer" href="${escape(url)}">${escape(label)}</a>`).join(" · ");
      const resources=[];
      if (item.event) resources.push(button("atlas","Atlas"));
      else if (item.codes.length) {
        resources.push(button("country",t("Ficha","Profile")+" · "+item.codes[0]));
        if (mapAvailable) resources.push(button("map",t("Ver en mapa","View on map")));
        if (item.topic==="membership") resources.push(button("relations",t("Organizaciones","Organisations")));
        if (item.topic==="bilateral") resources.push(button("bilateral",t("Relación bilateral","Bilateral relations")));
        if (item.area==="economy") resources.push(button("series",t("Comparar series","Compare series")),button("bilateral",t("Relación bilateral","Bilateral relations")));
      } else resources.push(button("radar",t("Observatorio","Observatory")));
      return show(title+`<section role="status"><h4>${s.answers.at(-1)?t("Correcto","Correct"):t("Incorrecto","Incorrect")} · ${escape(correct)}</h4>
        <p>${escape(item.explanation)}</p></section><p>${escape(item.date)} · ${links}</p>
        ${button("next",step===s.ids.length?t("Ver resultados","See results"):t("Siguiente","Next"),true)}
        ${homeButton}<p>${t("Explorá y regresá desde Herramientas → Aprender → Continuar sesión.",
          "Explore and return via Tools → Learn → Resume session.")}</p>${resources.join("")}`, "section");
    }
    const table=item.table?`<table><caption>${item.date} · USD</caption><tbody>${item.table.map(([k,v])=>`<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join("")}</tbody></table>`:"";
    const buttons=orderedOptions(item).filter(k=>!order.includes(k)).map(k=>button("answer:"+k,item.options[k])).join("");
    const arrange=item.type==="order"?`<p role="status">${order.map(k=>escape(item.options[k])).join(" → ")}</p>${order.length?button("undo",t("Deshacer","Undo")):""}`:"";
    const map=item.type==="map"?(mapAvailable?button("pick",t("Responder en el mapa","Answer on map")):t("Mapa inactivo. Elegí por nombre.","Map inactive. Choose by name.")):"";
    show(title+table+map+arrange+`<div class="learn-grid" role="group" aria-labelledby="learn-prompt">${buttons}</div>`+homeButton);
    root.querySelector("h3").id="learn-prompt";
  }
  function answer(value) {
    const item=current();
    if (!item || progress.active.feedback) return;
    order.push(value);
    const result = evaluateAnswer(item,order);
    if (result===null) return question();
    progress.active.answers.push(result);
    progress.active.feedback=true;
    order=[];
    save();
    question();
  }
  root.addEventListener("change",async event=>{
    const field=event.target;
    if (field.closest("#teacher")) return;
    if (field.id==="learn-import") {
      const file=field.files[0];
      if (!file) return;
      try {
        if (file.size>180000) throw Error("Size");
        const imported=parseProgress(await file.text());
        if (signal.aborted || !field.isConnected) return;
        if (!confirm(t("¿Reemplazar el progreso educativo?","Replace learning progress?"))) return;
        progress=imported;
        protectedRecord=false;
        save();
        dashboard();
      } catch { dashboard(t("Archivo incompatible o dañado.","Incompatible or damaged file.")); }
    } else if (Object.hasOwn(filters,field.name)) {
      filters[field.name]=field.name==="count"?Number(field.value):field.value;
      updateFilters();
    }
  },{signal});
  root.addEventListener("click",async event=>{
    const action=event.target.closest("[data-learn]")?.dataset.learn;
    if (!action) return;
    if (action==="teacher") {
      const trigger=event.target.closest("button");
      trigger.disabled=true;
      try {
        const teacher=await import("./app-teacher.js");
        if (!trigger.isConnected || signal.aborted) return;
        root.innerHTML='<div id="teacher"></div>';
        teacher.mount(root.firstElementChild,{catalog,index,areas,levels,topics,t,language,signal,
          escape,select,ratio,visit,present,mapAvailable,download,exit:dashboard});
      } catch {
        if (!signal.aborted) dashboard(t("Espacio docente no disponible. Reintentá con conexión.","Teaching workspace unavailable. Retry online."));
      }
      return;
    }
    if (action.startsWith("area:")) { filters.area=action.slice(5); return dashboard(); }
    if (action==="home") { order=[]; return dashboard(); }
    if (action==="continue") return question();
    if (action==="start") {
      const ids=choose(items,statistics(progress),filters);
      if (!ids.length || (progress.active && !confirm(t("¿Reemplazar la sesión en curso?","Replace current session?")))) return;
      progress.active={mode:filters.mode,date:Date.now(),ids,answers:[],feedback:false};
      save();
      return question();
    }
    if (action==="reset") {
      if (confirm(t("¿Borrar solo el progreso educativo?","Clear learning progress only?"))) {
        progress=empty();
        protectedRecord=false;
        save();
        dashboard();
      }
      return;
    }
    if (action==="export") {
      if (!await download(JSON.stringify(progress)) && !signal.aborted)
        dashboard(t("Exportación no disponible. Reintentá con conexión.","Export unavailable. Retry online."));
      return;
    }
    if (action==="undo") { order.pop(); return question(); }
    if (action.startsWith("answer:")) return answer(action.slice(7));
    if (action==="pick") return pick(current().prompt);
    if (action==="next") {
      const session=progress.active;
      if (session.answers.length===session.ids.length) {
        progress.history=[...progress.history,session].slice(-20);
        progress.active=null;
        save();
        const breakdown = session.mode==="exam" ? session.ids.map((id,i)=>{
          const activity = catalog.get(id);
          if (!activity) return "";
          return `<li>${escape(activity.prompt)} · ${session.answers[i]?t("Correcto","Correct"):t("Repasar","Review")}</li>`;
        }).join("") : "";
        return show(`<h3>${t("Resultados","Results")} · ${ratio(total(session.answers),session.answers.length)}</h3><ol>${breakdown}</ol>`+homeButton);
      }
      session.feedback=false;
      save();
      return question();
    }
    visit(action,current());
  },{signal});
  if (picked === null && progress.active) return question();
  if (picked && progress.active && current()?.type==="map") return answer(picked);
  dashboard();
}
