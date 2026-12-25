import {MAX_BYTES} from "./app-research-store.js";
import {graphFor,formatReportCell} from "./app-research-report.js";
import {lineSeriesPaths} from "./app-series-compare.js";
import {key,empty,limits,library,share,unpack,researchKeys,reference,templates,fromLesson,lessonStamp,catalogue} from "./app-materials-model.js";

export function openMaterials(root,api) {
  const {t,language,escape:e,select,render,notice,home,lessons}=api;
  const find=s=>root.querySelector(s);
  const life=new AbortController();
  const stop=()=>life.abort();
  api.signal.addEventListener("abort",stop,{once:true});
  if(!document.getElementById("materials-style")) {
    const link=document.createElement("link");
    link.id="materials-style";
    link.rel="stylesheet";
    link.href=new URL("./app-materials.css",import.meta.url).href;
    document.head.append(link);
  }
  const types={guide:t("Guía didáctica","Study guide"),route:t("Itinerario histórico","History itinerary"),
    workbook:t("Cuaderno de trabajo","Workbook"),dossier:t("Dossier temático","Thematic dossier")};
  const headings={intro:t("Introducción","Introduction"),goals:t("Objetivos","Objectives"),
    concepts:t("Conceptos","Concepts"),geo:t("Geografía actual","Present geography"),
    history:t("Cronología","Timeline"),data:t("Datos e indicadores","Data and indicators"),
    activities:t("Actividades","Activities"),reflection:t("Reflexión abierta","Open reflection"),
    summary:t("Síntesis","Summary"),sources:t("Fuentes","Sources")};
  const groups={country:t("País","Country"),event:t("Hecho histórico","Event"),series:t("Serie comparada","Comparative series"),
    org:t("Membresía","Membership"),activity:t("Actividad","Activity")};
  const views={student:t("Estudiante","Student"),teacher:t("Docente","Teacher"),
    answers:t("Soluciones","Answer key"),sources:headings.sources};
  const button=(action,label,main=false)=>`<button type="button" class="panel-action-button ${main?"learn-primary":""}" data-mat="${e(action)}">${e(label)}</button>`;
  const bar=(...items)=>`<div class="teacher-bar">${items.join("")}</div>`;
  const back=button("edit",t("Volver al editor","Back to editor"));
  const cancel=t("¿Descartar los cambios?","Discard changes?");
  const unavailable=t("Faltan referencias. Reconectá y volvé a abrir Aprender o quitá las pendientes.",
    "References missing. Reconnect and reopen Learn or remove missing items.");
  const changed=t("Hay referencias modificadas. Revisá el contenido antes de aceptar los cambios.",
    "Some references changed. Review the content before accepting changes.");
  const invalid=t("Revisá título, objetivos, minutos (1–480), secciones y referencias. Los itinerarios requieren cronología con hechos.",
    "Check title, goals, minutes (1–480), sections and references. Itineraries need a timeline with events.");
  const saveError=t("No se pudo guardar. Revisá cuota, límite de 12 materiales o cambios en otra pestaña.",
    "Could not save. Check storage, the 12 material limit or changes in another tab.");
  const catalogues=new Map();
  function get(lang) {
    if(!catalogues.has(lang)) catalogues.set(lang,catalogue(api,lang));
    return catalogues.get(lang);
  }
  let resources=get(language);
  const plans=templates(api,resources);
  let records,store,m,initial,position=0,paper="A4",group="activity",raw;
  const item=r=>resources.get(r.key);
  const rows=prefix=>m.refs.filter(r=>r.key.startsWith(prefix+":")).map(item).filter(Boolean).map(r=>r.value);
  const issues=()=>m.refs.some(r=>!item(r))?unavailable:m.refs.some(r=>r.stamp!==item(r).stamp)?changed:"";
  const lesson=()=>lessons?.find(l=>l.id===m.lesson);
  const linkProblem=()=>m.lesson && (!lesson() || lessonStamp(lesson())!==m.lessonStamp);
  const lessonWarning=t("Clase modificada o ausente. Se conserva la selección original. Desvinculá o creá otro material desde la clase.",
    "Lesson changed or missing. Original selection retained. Unlink or create a new material from the lesson.");
  function read() {
    records=null;
    try {
      raw=localStorage.getItem(key);
      store=library(()=>localStorage.getItem(key),s=>{localStorage.setItem(key,s);return true;});
      records=store.open();
    } catch { /* Preserve unknown records. */ }
  }
  function save(next) {
    try { records=store.save(next); return true; }
    catch { notice(saveError); return false; }
  }
  function hub(message="") {
    resources=get(language);
    m=null;
    const list=records?.map((r,i)=>`<li><strong>${e(r.title)}</strong>${types[r.kind]} · ${r.language.toUpperCase()} · ${r.minutes} min
      ${bar(button("open:"+i,t("Editar","Edit")),button("copy:"+i,t("Duplicar","Duplicate")),button("delete:"+i,t("Eliminar","Delete")))}</li>`).join("");
    render(t("Materiales educativos","Learning materials"),`
      ${bar(button("new",t("Crear material","New material"),true),button("home",t("Espacio docente","Teaching workspace")))}
      ${lessons?.length?bar(select("lesson",t("Clase guardada","Saved lesson"),Object.fromEntries(lessons.map((l,i)=>[i,l.title])),0),
        button("from",t("Usar clase","Use lesson"))):""}
      <h4>${t("Plantillas editables","Editable templates")}</h4>
      <div class="learn-grid">${plans.map((p,i)=>`<button type="button" data-mat="plan:${i}">
        <small>${types[p.kind]} · ${p.minutes} min</small><strong>${e(p.title)}</strong>
        <span>${e(p.goals)}</span><small>${p.refs.filter(item).length} / ${p.refs.length} ${t("referencias","references")}</small></button>`).join("")}</div>
      <h4>${t("Mis materiales","My materials")} · ${records?.length??"—"} / 12</h4>
      ${records?`<ul class="teacher-library">${list}</ul>`:`<p>${t("Biblioteca incompatible o inaccesible.","Library unavailable or incompatible.")}</p>${button("reset",t("Restablecer materiales","Reset materials"))}`}
      <label>${t("Importar copia JSON","Import JSON copy")}<input type="file" name="file" accept=".json"></label>`,message);
  }
  function begin(value) {
    m=structuredClone(value);
    resources=get(m.language);
    initial=JSON.stringify(m);
    editor();
  }
  function editor(message="",focus="h3") {
    const field=(k,label)=>`<label>${label}<textarea rows="2" maxlength="${limits[k]}" name="${k}">${e(m[k])}</textarea></label>`;
    let research=[];
    try { research=researchKeys(localStorage.getItem("geo-risk-research"),resources); } catch { research=null; }
    const available=Object.fromEntries([...resources].filter(([k])=>k.startsWith(group+":")&&!m.refs.some(r=>r.key===k))
      .map(([k,r])=>[k,r.label]));
    const chosen=m.refs.map((r,i)=>`<li>${e(item(r)?.label||r.key)}
      ${!item(r)?t(" · Ausente"," · Missing"):r.stamp!==item(r).stamp?t(" · Cambió"," · Changed"):""}
      ${item(r) && (r.key.startsWith("country:") || r.key.startsWith("series:") || r.key==="activity:radar:coverage")?
        button("consult:"+i,t("Consultar","Explore")+" "+(i+1)):""}
      ${button("remove:"+i,t("Quitar","Remove")+" "+(i+1))}</li>`).join("");
    const order=m.sections.map((k,i)=>`<li>${bar(`<span>${headings[k]}</span>`,
      i?button("up:"+i,t("Subir","Move up")+" "+headings[k]):"",
      i<m.sections.length-1?button("down:"+i,t("Bajar","Move down")+" "+headings[k]):"",
      button("hide:"+i,t("Excluir","Exclude")+" "+headings[k]))}</li>`).join("");
    render(t("Editor de materiales","Material editor"),`
      ${bar(button("library",t("Biblioteca","Library")),button("save",t("Guardar","Save"),true),button("share",t("Revisar JSON","Review JSON")))}
      ${m.lesson?bar(`<span>${e(lesson()?.title||lessonWarning)}</span>`,button("unlink",t("Desvincular","Unlink"))):""}
      <label>${t("Título","Title")}<input name="title" maxlength="100" value="${e(m.title)}"></label>
      <div class="learn-fields">${select("kind",t("Formato","Format"),types,m.kind)}
      ${select("area",t("Área","Area"),{...api.areas,mixed:t("Mixta","Mixed")},m.area)}
      ${select("level",t("Nivel","Level"),api.levels,m.level)}
      <label>${t("Minutos estimados","Estimated minutes")}<input type="number" min="1" max="480" name="minutes" value="${m.minutes}"></label></div>
      ${field("goals",headings.goals)}
      <details><summary>${t("Textos y orientaciones","Text and guidance")} · ${m.language.toUpperCase()}</summary>
      ${["intro","concepts","reflection","summary"].map(k=>field(k,headings[k])).join("")}
      ${field("guidance",t("Criterios docentes compartidos","Shared teaching criteria"))}
      ${field("notes",t("Notas privadas locales","Private local notes"))}</details>
      <h4>${t("Recursos","Resources")} · ${m.refs.length} / 36</h4>
      ${select("group",t("Tipo de recurso","Resource type"),groups,group)}
      ${Object.keys(available).length?bar(select("pick",t("Disponibles","Available"),available,Object.keys(available)[0]),button("add",t("Añadir","Add"))):
        `<p>${t("Sin más recursos disponibles.","No further resources available.")}</p>`}
      ${research?.length?bar(select("research",t("Referencias de investigación","Research references"),Object.fromEntries(research.map(k=>[k,resources.get(k).label])),research[0]),
        button("use",t("Usar referencia","Use reference"))):`<small>${t("Sin referencias compatibles de investigación.","No compatible research references.")}</small>`}
      <ul class="material-refs">${chosen}</ul>
      <small>${t("Para volver tras una consulta abrí Aprender → Espacio docente.","After exploring, return via Learn → Teaching workspace.")}</small>
      ${issues()===changed?button("accept",t("Aceptar versiones actuales","Accept current versions")):""}
      <h4 tabindex="-1" data-order>${t("Orden y secciones","Section order")}</h4>
      <ol class="material-order">${order}</ol>
      ${Object.keys(headings).filter(k=>!m.sections.includes(k)).map(k=>button("show:"+k,"+ "+headings[k])).join("")}
      <h4>${t("Vista previa e impresión","Preview and print")}</h4>
      ${bar(...Object.entries(views).map(([k,v])=>button("preview:"+k,v,k==="student")))}
      ${rows("event").length?button("tour",t("Recorrer paradas","Explore stops")):""}`,
      message||issues()||(linkProblem()?lessonWarning:""),focus);
  }
  function ready() {
    try { share(m); } catch { notice(invalid); return false; }
    if(issues() || linkProblem()) {notice(issues()||lessonWarning);return false;}
    return true;
  }

  const list=items=>`<ul>${items.map(s=>`<li>${s}</li>`).join("")}</ul>`;
  function citations(links) {
    const safe=new Map();
    for(const [name,url] of links) {
      if(!/^https:\/\//.test(url) && !["./data/countries_index.json","./USER_GUIDE.md"].includes(url)) continue;
      const address=url.startsWith("./")?new URL(url,location.href).href:url;
      safe.set(address,name);
    }
    return list([...safe].map(([url,name])=>`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(name)}</a><small>${e(url)}</small>`));
  }
  const current=t("Referencia geográfica actual, sin fronteras históricas ni rutas físicas.","Present geography only. No historical borders or physical routes.");
  const point=p=>[p.year,p.month,p.day].filter(Boolean).map(v=>String(v).padStart(2,"0")).join("-");
  function stopText(event) {
    const {date,place,entities}=event;
    const kind={point:t("Punto","Point"),interval:t("Intervalo","Interval"),process:t("Proceso","Process")}[date.kind];
    const precision=p=>p.day?t("día","day"):p.month?t("mes","month"):t("año","year");
    const when=point(date.start)+" ("+precision(date.start)+")"+(date.end?" – "+point(date.end)+" ("+precision(date.end)+")":"");
    return `<section><h4>${e(event.title[m.language])}</h4><p>${kind} · ${when}</p>
      <p>${place?.[m.language]?t("Lugar documentado","Documented place")+" · "+e(place[m.language]):t("Lugar desconocido","Unknown place")}
      ${entities.length?" · "+e(entities.join(" / ")):""}</p><p>${e(event.context[m.language])}</p>
      <p>${current} ${e(event.countries.join(", "))}</p>
      ${citations(event.links.map(s=>[s.label,s.url]))}</section>`;
  }
  function timeline() {
    return rows("event").sort((a,b)=>{
      const serial=p=>p.year*10000+(p.month||0)*100+(p.day||0);
      return serial(a.date.start)-serial(b.date.start);
    });
  }
  function tour(i) {
    const stops=timeline();
    position=Math.min(stops.length-1,Math.max(0,i));
    const event=stops[position];
    if(!event || issues()) return editor(issues()||unavailable);
    render(m.title,`<p role="status">${position+1} / ${stops.length}</p>
      ${stopText(event)}
      ${rows("activity").filter(a=>a.event===event.id).map(a=>question(a)).join("")}
      ${bar(position?button("prev",t("Anterior","Previous")):"",position+1<stops.length?button("next",t("Siguiente","Next"),true):"",back)}
      ${bar(button("atlas","Atlas"),api.mapAvailable&&event.countries.length?button("map",t("Mapa actual","Current map")):"")}
      <small>${t("Para volver abrí Aprender → Espacio docente.","Return via Learn → Teaching workspace.")}</small>`);
  }
  function question(a) {
    return `<section><h4>${e(a.prompt)}</h4>
      <small>${a.origin==="rule"?t("Regla","Rule"):t("Curada","Curated")} · ${e(a.date)}</small>
      ${api.choices(a)}<p class="material-space">${t("Respuesta","Answer")}</p></section>`;
  }
  function graph(group) {
    const plot=graphFor(group,lineSeriesPaths(group.rows,group.codes.length),code=>code);
    const number=new Intl.NumberFormat(m.language,{maximumFractionDigits:2});
    const cell=v=>formatReportCell(v,number,t("Sin dato","Missing"));
    const updates=[...new Set(group.values.map(r=>r[7]).filter(Boolean))];
    return `<h4>${e(group.title)}</h4>${plot?.outerHTML||""}
      <table><caption>${e(group.title)} · WDI</caption><thead><tr><th>${t("Año","Year")}</th>
      ${group.codes.map(code=>`<th scope="col">${code}</th>`).join("")}</tr></thead>
      <tbody>${group.rows.map(r=>`<tr><th scope="row">${r.year}</th>${r.comparison.map(v=>`<td>${cell(v)}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <small>${t("Actualización","Updated")} · ${e(updates.join(", "))} · ${t("Indicador descriptivo. Los valores ausentes no equivalen a cero.","Descriptive indicator. Missing values are not zero.")}</small>`;
  }
  function sources() {
    const links=rows("activity").flatMap(a=>a.sources);
    for(const ev of timeline()) links.push(...ev.links.map(l=>[l.label,l.url]));
    for(const g of rows("series")) links.push(...g.sources.map(url=>["World Bank · WDI · "+g.title,url]));
    for(const org of rows("org")) links.push(["European Union · "+org.code,org.url]);
    if(rows("country").length) links.push(["GeoRisk · 2.0.1","./data/countries_index.json"]);
    const trade=api.data["countries/trade/ARG"];
    return citations(links)+
      (trade && rows("activity").some(a=>a.topic==="trade")?`<p>${e([trade.source,trade.license,trade.retrieved].join(" · "))}</p>`:"")+
      `<small>${t("Consultá las condiciones de reutilización de cada fuente. Los enlaces externos requieren conexión. Los índices experimentales no son juicios absolutos.",
        "Check each source’s reuse terms. External links require a connection. Experimental indices are not absolute assessments.")}</small>`;
  }
  function content(k) {
    switch(k) {
      case "geo":return rows("country").map(c=>`<p>${e(c.name)} · ${e(c.code)} · ${e(c.region)} · ${t("Capital","Capital")} · ${e(c.capital||"—")}</p>`).join("");
      case "history":return timeline().map(stopText).join("");
      case "data":return rows("series").map(graph).join("")+rows("org").map(o=>`<p>${t("Unión Europea","European Union")} · ${o.code} · ${e(o.start)} – ${e(o.end||t("vigente","current"))} · ${t("verificado","verified")} ${e(o.date)}</p>`).join("");
      case "activities":return rows("activity").map(question).join("");
      case "sources":return sources();
      default:return m[k]?`<p class="material-prose">${e(m[k])}</p>${k==="reflection"?`<p class="material-space">${t("Respuesta abierta sin calificación automática","Open answer without automated grading")}</p>`:""}`:"";
    }
  }
  function preview(which) {
    const answer=which==="answers";
    const keys=which==="sources"?["sources"]:answer?[]:m.sections;
    const guidance=m.guidance||t("Pedí evidencia, precisión temporal y unidades. Admití distintas interpretaciones fundamentadas.",
      "Ask for evidence, date precision and units. Accept different supported interpretations.");
    const body=keys.map(k=>{
      const html=content(k);
      return html?`<div class="material-part"><h3>${headings[k]}</h3>${html}</div>`:"";
    }).join("");
    const solutions=answer&&m.sections.includes("activities")?rows("activity").map(a=>
      `<section><h4>${e(a.prompt)}</h4>${api.solution(a)}</section>`).join(""):"";
    if(!body && !solutions && !(answer && m.reflection && m.sections.includes("reflection")))
      return notice(t("Sin contenido para esta vista.","No content for this view."));
    render(views[which],`${bar(back,select("paper",t("Papel","Paper"),{A4:"A4",Letter:t("Carta","Letter")},paper),
      button("print",t("Imprimir o guardar PDF","Print or save PDF"),true))}
      <article class="research-report-preview material-sheet" data-paper="${paper}" data-sheet="${which}">
      <header class="research-report-cover"><h2>${e(m.title)}</h2>
      <p>${types[m.kind]} · ${views[which]} · ${m.minutes} min ${t("estimados","estimated")} · ${m.language.toUpperCase()}</p>
      <small>${t("Textos del autor o de plantilla. Hechos del atlas curado. Series descriptivas.","Author or template text. Curated atlas events. Descriptive series.")}</small></header>
      ${body}${solutions}${answer||which==="teacher"?`<h3>${t("Orientaciones","Guidance")}</h3><p>${e(guidance)}</p>`:""}
      ${answer?sources():""}</article>`);
  }

  const on=(event,fn)=>root.addEventListener(event,fn,{signal:life.signal});
  on("input",({target})=>{
    if(!m) return;
    if(Object.hasOwn(limits,target.name)) m[target.name]=target.value;
    if(target.name==="minutes") m.minutes=target.valueAsNumber;
  });
  on("change",async({target})=>{
    const {name,value}=target;
    if(name==="file") {
      const file=target.files[0];
      if(!file) return;
      try {
        if(file.size>MAX_BYTES) throw Error("size");
        const material=unpack(await file.text(),resources);
        if(!life.signal.aborted && target.isConnected) begin(material);
      } catch(error) {
        if(target.isConnected) notice(error.message==="missing"?unavailable:t("JSON incompatible.","Incompatible JSON."));
        target.value="";
      }
    } else if(name==="paper") {
      paper=value;
      find("article").dataset.paper=value;
    } else if(name==="group") {
      group=value;
      editor("",'[name="group"]');
    } else if(["kind","area","level"].includes(name)) m[name]=value;
  });
  on("click",event=>{
    const action=event.target.closest("[data-mat]")?.dataset.mat;
    if(!action) return;
    const [cmd,arg]=action.split(":");
    const i=Number(arg);
    switch(cmd) {
      case "home":return home();
      case "new":return begin(empty(language));
      case "plan":return begin({...plans[i],uid:crypto.randomUUID()});
      case "from":return begin(fromLesson(lessons[Number(find('[name="lesson"]').value)],resources,language));
      case "open":return begin(records[i]);
      case "copy":return begin({...records[i],uid:crypto.randomUUID(),title:(t("Copia · ","Copy · ")+records[i].title).slice(0,100)});
      case "delete":
        if(confirm(t("¿Eliminar solo este material?","Delete only this material?")) && save(records.filter((_,n)=>n!==i))) hub();
        return;
      case "reset":
        if(confirm(t("¿Eliminar solo la biblioteca de materiales incompatible?","Remove only the incompatible materials library?"))) {
          try {
            if(raw===undefined || localStorage.getItem(key)!==raw) throw Error("changed");
            localStorage.removeItem(key);read();hub();
          } catch {notice(saveError);}
        }
        return;
      case "library":if(initial===JSON.stringify(m)||confirm(cancel)) hub();return;
      case "edit":return editor();
      case "unlink":m.lesson=m.lessonStamp="";return editor();
      case "accept":
        if(confirm(changed)) {m.refs=m.refs.map(r=>reference(resources,r.key));editor();}
        return;
      case "add":
      case "use":{
        const k=find(cmd==="add"?'[name="pick"]':'[name="research"]').value;
        if(m.refs.some(r=>r.key===k)) return notice(t("Ya está incluido.","Already included."));
        if(m.refs.length>=36 || (k.startsWith("activity:") && rows("activity").length>=20))
          return notice(t("Máximo 36 recursos y 20 actividades.","Maximum 36 resources and 20 activities."));
        m.refs.push(reference(resources,k));
        return editor("",'[name="group"]');
      }
      case "remove":m.refs.splice(i,1);return editor("",'[name="group"]');
      case "up":
      case "down":{
        const j=i+(cmd==="up"?-1:1);
        [m.sections[i],m.sections[j]]=[m.sections[j],m.sections[i]];
        return editor("",'[data-mat="hide:'+j+'"]');
      }
      case "hide":m.sections.splice(i,1);return editor("","[data-order]");
      case "show":m.sections.push(arg);return editor("","[data-order]");
      case "save":
        if(ready() && records && save([...records.filter(v=>v.uid!==m.uid),structuredClone(m)])) {
          initial=JSON.stringify(m);
          notice(t("Material guardado.","Material saved."));
        } else if(!records) notice(saveError);
        return;
      case "share":
        if(ready()) render(t("Revisar JSON","Review JSON"),`<p>${t("Incluye criterios docentes y textos. Excluye notas, resultados e identificadores locales.",
          "Includes guidance and text. Excludes notes, results and local IDs.")}</p><pre>${e(share(m))}</pre>
          ${bar(button("download",t("Descargar JSON","Download JSON"),true),back)}`);
        return;
      case "download":return api.downloadJson(find("pre").textContent,"georisk-material-v1");
      case "preview":if(ready()) preview(arg);return;
      case "print":return window.print();
      case "consult":{
        const r=item(m.refs[i]);
        const action=r.key.startsWith("country:")?"country":r.key.startsWith("series:")?"series":"radar";
        const codes=action==="country"?[r.value.code]:r.value.codes;
        return api.leave({m,initial,position:null},action,{codes});
      }
      case "tour":if(ready()) tour(0);return;
      case "next":return tour(position+1);
      case "prev":return tour(position-1);
      case "map":
      case "atlas":{
        const ev=timeline()[position];
        return api.leave({m,initial,position},cmd,{event:ev.id,codes:ev.countries});
      }
    }
  });
  read();
  if(api.resume) {
    ({m,initial,position}=api.resume);
    resources=get(m.language);
    if(position===null) editor();
    else tour(position);
  } else hub();
  return ()=>{stop();api.signal.removeEventListener("abort",stop);};
}
