// The atlas owns IDs, dates and successor links. This is a projection for one session.
const key = s => s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();
const ensure = (ok,what) => { if(!ok) throw Error("History: "+what); };
const id = v => typeof v==="string" && /^[a-z][a-z0-9-]{0,63}$/.test(v);
const pair = v => ["es","en"].every(k=>typeof v?.[k]==="string" && v[k].trim());
const unique = rows => {
  const index=new Map(rows.map(r=>[r.id,r]));
  ensure(rows.length===index.size && rows.every(r=>id(r.id)),"duplicate or invalid id");
  return index;
};
export const categories = {
  agreement:["Acuerdo","Agreement"], government:["Gobierno","Government"], institution:["Institución","Institution"],
  independence:["Independencia","Independence"],foundation:["Creación","Foundation"],
  territorial:["Cambio territorial","Territorial change"],dissolution:["Disolución","Dissolution"]
};
const roles = ["administration","sovereignty","claim","control","occupation","jurisdiction","dispute","geographic","accession"];
export function geometryMetadata(value,atlas,sources){
  if(value===null)return true;
  return id(value?.id)&&Object.hasOwn(sources,value.source)&&validTime(value.represented,atlas)&&
    validTime(value.produced,atlas)&&["author","edition","license","crs","scale","method","precision","limits","review"]
      .every(k=>typeof value[k]==="string"&&value[k].trim())&&Array.isArray(value.transformations)&&
    value.transformations.every(x=>typeof x==="string"&&x.trim());
}
function evidence(record,source,atlas){
  const alternatives=record.alternatives??[];
  ensure(Array.isArray(alternatives)&&alternatives.every(a=>source(a.source)&&pair(a.interpretation)&&pair(a.reason)&&
    a.review&&validTime(a.date,atlas)),"alternative");
  return alternatives;
}
export function validTime(d,atlas){
  if(d?.calendar!==undefined && d.calendar!=="gregorian") return false;
  if(d?.kind!=="open") return atlas.validAtlasDate(d);
  return (d.start===undefined)!==(d.end===undefined) && atlas.validAtlasDate({kind:"point",start:d.start??d.end});
}
const boundary=(p,fallback)=>p ? p.year*10000+(p.month??fallback)*100+(p.day??fallback) : null;
export function overlaps(d,bounds){
  if(!bounds||d.kind==="unknown")return true;
  const a=boundary(d.start,0)??-Infinity,b=boundary(d.kind==="point"?d.start:d.end,99)??Infinity;
  return b>=bounds[0]*10000 && a<=bounds[1]*10000+9999;
}
export function orderLinks(edges){
  const next=new Map(),done=new Set(),active=new Set();
  for(const e of edges.filter(e=>["legal","accession","successor"].includes(e.kind))){
    if(!next.has(e.from))next.set(e.from,[]);
    next.get(e.from).push(e.to);
  }
  function visit(k){
    if(done.has(k))return;
    ensure(!active.has(k),"succession cycle");
    active.add(k);
    for(const v of next.get(k)||[])visit(v);
    active.delete(k);done.add(k);
  }
  for(const k of next.keys())visit(k);
}
export function compile(atlas,catalogue,details,add,countries){
  ensure(add.version===1 && atlas.validHistoryCatalogue(catalogue),"schema");
  const sources={...catalogue.sources,...add.sources};
  const source=k=>id(k)&&Object.hasOwn(sources,k);
  for(const [k,s] of Object.entries(sources)){
    ensure(id(k)&&s.label&&/^https:\/\/[^\s]+$/.test(s.url)&&!new URL(s.url).username&&!new URL(s.url).password,"source");
    if(Object.hasOwn(add.sources,k))ensure(!Object.hasOwn(catalogue.sources,k)&&s.license==="reference-only"&&s.institution&&s.edition&&s.accessed&&pair(s.scope),"provenance");
  }
  const entities=unique([...catalogue.entities.map(e=>({...details.get(e.id),...e})),...add.entities.map(e=>({...e}))]);
  const events=unique([...catalogue.events,...add.events]);
  const processes=unique(add.processes),territories=unique(add.territories),warnings=[];
  const links=[],terms=new Map(),country=k=>Object.hasOwn(countries,k);
  const register=(term,k)=>{
    const s=key(term);
    if(!terms.has(s))terms.set(s,new Set());
    terms.get(s).add(k);
  };
  const merged={sources,entities:[...entities.values()]};
  for(const e of entities.values()){
    ensure(atlas.validHistoryEntity(e,e.id,merged)&&pair(e.name)&&e.aliases.every(v=>typeof v==="string"&&v.trim())
      &&validTime(e.period,atlas)&&Object.hasOwn(add.regions,e.id)&&e.territories.every(t=>country(t.country)),"profile "+e.id);
    e.region=add.regions[e.id];
    e.names=[...Object.entries(e.name).map(([lang,name])=>({lang,name,usage:"display"})),
      ...e.aliases.map(name=>({name,usage:"alias"}))];
    for(const name of e.denominations??[]){
      ensure(["official","conventional","translation","colloquial","retrospective","ambiguous"].includes(name.usage)&&
        source(name.source)&&typeof name.name==="string"&&name.name.trim()&&validTime(name.period,atlas),"name");
      e.names.push(name);
    }
    for(const n of e.names)register(n.name,e.id);
    e.timeline=[];
  }
  for(const event of events.values()){
    const e={...event,type:add.categories[event.id],stage:add.stages[event.id]||null};
    ensure(pair(e.title)&&pair(e.place)&&pair(e.context)&&e.sources.length&&e.sources.every(source)&&e.countries.every(country)
      &&validTime(e.date,atlas)&&Object.hasOwn(categories,e.type),"event "+e.id);
    evidence(e,source,atlas);
    for(const k of e.entities){
      const entity=entities.get(k);
      ensure(entity,"orphan");
      if(!overlaps(e.date,[entity.period.start?.year??-9999,entity.period.end?.year??9999]))warnings.push(e.id+" / "+k);
      entity.timeline.push(e.id);
    }
    events.set(e.id,e);
  }
  for(const p of processes.values()){
    ensure(pair(p.title)&&p.events.length&&new Set(p.events).size===p.events.length&&p.events.every(v=>events.has(v)),"process");
  }
  for(const t of territories.values()){
    evidence(t,source,atlas);
    ensure(roles.includes(t.kind)&&entities.has(t.entity)&&events.get(t.event)?.entities.includes(t.entity)
      &&validTime(t.date,atlas)&&source(t.source)&&pair(t.place)&&pair(t.note)&&t.geometry===null&&t.review&&t.perspective,"territory");
  }
  for(const tr of add.transitions){
    const e=entities.get(tr.entity);
    ensure(e?.successors.length&&events.get(tr.event)?.entities.includes(e.id)&&validTime(tr.date,atlas)&&tr.date.kind==="point","transition");
    const y=tr.date.start.year;
    const point=boundary(tr.date.start,0);
    for(const d of [e.period,events.get(tr.event).date]){
      ensure(overlaps(d,[y,y])&&point>=(boundary(d.start,0)??-Infinity)&&
        point<=(boundary(d.kind==="point"?d.start:d.end,99)??Infinity),"incompatible date");
    }
    for(const s of e.successors){
      ensure(s.entity?entities.has(s.entity):country(s.country),"target");
      if(s.entity)ensure(overlaps(entities.get(s.entity).period,[y,y+1]),"successor date");
      links.push({id:e.id+"-"+(s.entity||s.country.toLowerCase()),from:e.id,to:s.entity||s.country,
        event:tr.event,date:tr.date,kind:s.kind,source:s.source});
    }
  }
  unique(links);orderLinks(links);
  ensure(links.length===[...entities.values()].reduce((n,e)=>n+e.successors.length,0),"missing transition");
  return {entities,events,terms,processes,territories,links,sources,warnings};
}
export function select(model,selection,bounds,countryName){
  const q=key(selection.query);
  const match=values=>values.some(x=>x&&key(x).includes(q));
  const hits=new Set();
  const exact=model.terms.get(q)||new Set();
  for(const e of model.entities.values()){
    if(match([...e.names.map(n=>n.name),e.type,e.region,...(labels[e.type]||[]),...(labels[e.region]||[]),...e.territories.flatMap(t=>[t.country,countryName(t.country)])]))hits.add(e.id);
  }
  const subset=selection.ids.length?new Set(selection.ids):null;
  const processes=new Set([...model.processes.values()].filter(p=>match(Object.values(p.title))).flatMap(p=>p.events));
  const events=[...model.events.values()].filter(e=>
    (!subset||e.entities.some(k=>subset.has(k)))&&(!selection.category||e.type===selection.category)&&overlaps(e.date,bounds)&&
    (!q||processes.has(e.id)||e.entities.some(k=>hits.has(k))||match([...Object.values(e.title),...Object.values(e.place),
      ...categories[e.type],...e.countries.flatMap(k=>[k,countryName(k)])])))
    .sort((a,b)=>(boundary(a.date.start,0)??Infinity)-(boundary(b.date.start,0)??Infinity));
  const ids=new Set(events.map(e=>e.id));
  const profiles=new Set(events.flatMap(e=>e.entities));
  return {events,exact,hits:new Set([...hits].filter(k=>profiles.has(k))),links:model.links.filter(l=>ids.has(l.event)&&overlaps(l.date,bounds)),
    territories:[...model.territories.values()].filter(t=>ids.has(t.event)&&overlaps(t.date,bounds)),
    processes:[...model.processes.values()].map(p=>({...p,events:p.events.filter(k=>ids.has(k))})).filter(p=>p.events.length)};
}

const labels={
  ...categories,state:["Estado histórico","Historical state"],viceroyalty:["Virreinato","Viceroyalty"],
  provinces:["Organización política","Political organization"],mission:["Misión internacional","International mission"],
  administration:["Administración","Administration"],control:["Control efectivo","Effective control"],
  legal:["Sucesión de Estados","State succession"],political:["Transición política","Political transition"],
  accession:["Incorporación","Accession"],signature:["Firma","Signature"],effective:["Efectividad","Effective date"],
  declaration:["Declaración","Declaration"],process:["Proceso","Process"],
  "South America":["América del Sur","South America"],Europe:["Europa","Europe"],Africa:["África","Africa"],Asia:["Asia","Asia"]
};
export function snapshot(model,view,selection){
  const ids=new Set([...(selection.ids.length?selection.ids:view.hits),...view.events.flatMap(e=>e.entities),...view.links.flatMap(l=>[l.from,l.to])]);
  const entities=[...ids].filter(k=>model.entities.has(k)).map(k=>{
    const {id,type,names,region,period,limits,summary,sources}=model.entities.get(k);
    return {id,type,names,region,period,limits,summary,sources};
  });
  const refs=new Set([...entities,...view.events].flatMap(r=>r.sources).concat([...view.links,...view.territories].map(r=>r.source)));
  for(const item of [...view.events,...view.territories])for(const a of item.alternatives??[])refs.add(a.source);
  for(const item of entities)for(const n of item.names)if(n.source)refs.add(n.source);
  return {version:1,selection,entities,events:view.events,links:view.links,territories:view.territories,
    processes:view.processes,
    sources:Object.fromEntries([...refs].map(k=>[k,model.sources[k]])),warnings:model.warnings,
    notice:"Modern references only / Referencias actuales. Sin geometría histórica / No historical geometry. No causal inference / Sin inferencia causal."};
}
export function rows(data){
  const out=[["record","id","type","date","details","source IDs","URLs","limits"]];
  for(const group of ["entities","events","links","territories","processes"]){
    for(const item of data[group]){
      const ids=item.sources|| (item.source?[item.source]:[...new Set(data.events.filter(e=>item.events.includes(e.id)).flatMap(e=>e.sources))]);
      out.push([group,item.id,item.type||item.kind||"",JSON.stringify(item.date||item.period||null),JSON.stringify(item),
        ids.join(" | "),ids.map(k=>data.sources[k].url).join(" | "),data.notice]);
    }
  }
  out.push(["query","","","",JSON.stringify(data.selection),"","",data.notice]);
  return out;
}
export function mount(root,m,api){
  const {initial,en,escapeHtml:h,atlas}=api;
  const t=(es,eng)=>en?eng:es,loc=v=>v[en?"en":"es"],label=k=>labels[k]?.[Number(en)]||k;
  const option=(id,text)=>`<option value="${h(id)}">${h(text)}</option>`;
  const button=(action,text,value="")=>`<button type="button" class="panel-action-button" data-evo="${action}" value="${h(value)}">${h(text)}</button>`;
  const save=(type,id)=>button("save",t("Guardar","Save")+" · "+id,type+":"+id);
  const point=p=>!p?"…":(p.approximate?"≈ ":"")+[api.year(p.year),p.month&&String(p.month).padStart(2,"0"),p.day&&String(p.day).padStart(2,"0")].filter(Boolean).join("-");
  const date=d=>d.kind==="unknown"?t("Sin fecha","Undated"):d.kind==="point"?point(d.start):
    point(d.start)+(d.kind==="disputed"?t(" o (en disputa) "," or (disputed) "):" – ")+point(d.end);
  const entityName=k=>m.entities.has(k)?loc(m.entities.get(k).name):api.country(k);
  const jump=k=>m.entities.has(k)?button("entity",entityName(k),k):button("country",entityName(k)+t(" · actual"," · current"),k);
  const source=k=>{
    const s=m.sources[k],url=api.safe(s.url);
    return url?`<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${h(s.label)}</a>`:h(s.label);
  };
  const refs=keys=>keys.map(source).join(" · ");
  const alternatives=r=>(r.alternatives??[]).map(a=>`<p>${t("Otra interpretación","Alternative interpretation")} · ${h(date(a.date))} · ${h(loc(a.interpretation))} · ${h(loc(a.reason))} · ${h(a.review)} · ${source(a.source)}</p>`).join("");
  const choices=[...m.entities.values()].map(e=>option(e.id,loc(e.name))).join("");
  const input=(name,title,html)=>`<label>${title}${html?`<select name="${name}">${html}</select>`:`<input name="${name}" type="number" min="-9999" max="9999">`}</label>`;
  root.innerHTML=`<p>${t("Perfiles nacionales actuales como referencia. Sin fronteras históricas verificadas. La simultaneidad no demuestra causalidad.","Present-day country profiles are references. No verified historical boundaries. Simultaneity does not establish causation.")}</p>
    <form><label>${t("Nombre, alias, región o hecho","Name, alias, region or event")}<input type="search" name="query" maxlength="120"></label>
    ${input("first",t("Ficha","Profile"),option("",t("Todas","All"))+choices)}
    ${input("second",t("Comparar con","Compare with"),option("","—")+choices)}
    ${input("category",t("Acontecimiento","Event"),option("",t("Todos","All"))+Object.keys(categories).map(k=>option(k,label(k))).join(""))}
    ${input("unit",t("Período","Period"),["year","decade","century","range"].map((k,i)=>option(k,t(["Año","Década","Siglo","Intervalo"][i],["Year","Decade","Century","Range"][i]))).join(""))}
    ${input("start",t("Valor inicial (sin año 0)","Start value (no year 0)"))}
    ${input("end",t("Fin del intervalo","Range end"))}
    <button type="submit" class="panel-action-button">${t("Aplicar","Apply")}</button></form>
    ${button("clear",t("Limpiar","Clear"))}${button("atlas",t("Atlas e itinerarios","Atlas and routes"))}
    ${button("maps",t("Cartografía histórica · comparar años","Historical maps · compare years"))}
    <div data-maps></div><p role="status" tabindex="-1"></p><div data-output></div>`;
  const form=root.querySelector("form"),f=form.elements,status=root.querySelector("[role=status]"),output=root.querySelector("[data-output]");
  let selection,view;
  const maps=root.querySelector("[data-maps]");
  let pending,reloadIndex=false;
  async function showMaps(event){
    pending?.abort();
    pending=new AbortController();
    const signal=AbortSignal.any([api.signal,pending.signal]);
    maps.textContent=t("Cargando índice…","Loading index…");
    try{
      const module=await import("./app-historical-map.js");
      if(!signal.aborted)await module.mountMaps(maps,m,{...api,signal,reloadIndex},selection,view,event);
    }catch(error){
      if(!signal.aborted){
        reloadIndex=true;
        maps.textContent=t("Índice no disponible. Reintentá con conexión. ","Index unavailable. Retry online. ")+error.message;
      }
    }
  }
  function fill(s){
    form.reset();
    f.first.value=s.ids?.[0]||"";f.second.value=s.ids?.[1]||"";
    for(const k of ["query","category","start","end","unit"])if(s[k]!=null)f[k].value=s[k];
    f.end.disabled=f.unit.value!=="range";
  }
  f.unit.onchange=()=>{f.end.disabled=f.unit.value!=="range";};
  function apply(target=""){
    pending?.abort();maps.replaceChildren();
    const ids=[...new Set([f.first.value,f.second.value].filter(Boolean))];
    const unit=f.unit.value,start=f.start.value?Number(f.start.value):null,end=!f.end.disabled&&f.end.value?Number(f.end.value):null;
    const bounds=atlas.periodBounds(unit,start,end);
    if((start!==null&&!bounds)||(start===null&&end!==null)){
      output.replaceChildren();status.textContent=t("Revisá el intervalo. El año cero no existe.","Check the range. There is no year zero.");status.focus();return;
    }
    selection={kind:"evolution",version:1,ids,query:f.query.value.trim(),category:f.category.value,unit,start,end,target};
    view=select(m,selection,bounds,api.country);
    const data=snapshot(m,view,selection);
    status.textContent=t("Acontecimientos: ","Events: ")+view.events.length+" · "+t("Alias o nombres exactos: ","Exact names or aliases: ")+view.exact.size+
      (selection.query?t(" · Incluye coincidencias parciales"," · Includes partial matches"):"");
    const profiles=ids.length?ids:[...view.hits];
    const cards=profiles.map(k=>{
      const e=m.entities.get(k);
      return `<article><h3>${h(loc(e.name))}</h3><p>${h(label(e.type))} · ${h(label(e.region))} · ${h(date(e.period))} ${view.exact.has(k)?t(" · Coincidencia exacta"," · Exact match"):""}</p>
        <p>${t("Variantes de búsqueda","Search variants")}: ${h(e.aliases.join(" · "))}</p>
        ${e.names.filter(n=>n.source).map(n=>`<p>${h(n.name)} · ${h(n.usage)} · ${h(date(n.period))} · ${source(n.source)}</p>`).join("")}
        <p>${h(loc(e.summary))}</p><p>${h(loc(e.limits))}</p>
        ${e.territories.map(x=>jump(x.country)).join("")} ${button("entity",t("Ver ficha y cronología","View profile and timeline"),k)}
        <p>${refs(e.sources)}</p></article>`;
    }).join("");
    const record=(type,k,html)=>`<article tabindex="-1" data-record="${type}:${h(k)}">${html} ${save(type,k)}</article>`;
    const list=view.events.map(e=>`<tr><th scope="row">${h(date(e.date))}</th><td>
      ${record("event",e.id,`<strong>${h(loc(e.title))}</strong> · ${h(label(e.type))} ${e.stage?h(label(e.stage)):""}
      <p>${h(loc(e.context))}</p>${e.entities.map(jump).join("")}${e.countries.map(jump).join("")}
      <p>${refs(e.sources)}</p>${alternatives(e)}${button("map-event",t("Cobertura cartográfica","Map coverage"),e.id)}`)}</td></tr>`).join("");
    const section=(es,eng,body)=>body?`<h3>${t(es,eng)}</h3>${body}`:"";
    output.innerHTML=`${button("save",t("Guardar consulta en investigación","Save query to research"))}${button("csv","CSV") + button("json","JSON")}
      ${m.warnings.length?`<p>${t("Revisar fechas","Check dates")}: ${h(m.warnings.join(", "))}</p>`:""}
      ${section("Entidades · período completo","Entities · full period",cards)}
      ${section("Procesos","Processes",view.processes.map(p=>record("process",p.id,`<b>${h(loc(p.title))}</b><p>${p.events.map(k=>button("event",loc(m.events.get(k).title),k)).join("")}</p>`)).join(""))}
      ${list?`<table><caption>${t("Cronología seleccionada","Selected timeline")}</caption><thead><tr><th scope="col">${t("Fecha","Date")}</th><th scope="col">${t("Hecho y fuentes","Event and sources")}</th></tr></thead><tbody>${list}</tbody></table>`:t("Sin acontecimientos. Probá otro filtro.","No events found. Try another filter.")}
      ${section("Transiciones · fecha del hito","Transitions · milestone date",view.links.map(l=>record("link",l.id,`${jump(l.from)} → ${jump(l.to)}<p>${h(label(l.kind))} · ${h(date(l.date))} · ${source(l.source)}</p>`)).join(""))}
      ${section("Territorios sin geometría verificada","Territories without verified geometry",view.territories.map(r=>record("territory",r.id,`<strong>${h(loc(r.place))}</strong> · ${h(label(r.kind))} · ${h(date(r.date))}<p>${h(loc(r.note))}</p>${source(r.source)}${alternatives(r)}`)).join(""))}
      ${section("Referencias","References",Object.keys(data.sources).map(k=>record("source",k,source(k))).join(""))}`;
    if(target){
      const found=[...output.querySelectorAll("[data-record]")].find(x=>x.dataset.record===target);
      if(found){found.focus();return;}
      status.textContent=t("Referencia no disponible","Reference unavailable");
    }
    status.focus();
  }
  form.onsubmit=event=>{event.preventDefault();apply();};
  root.onclick=event=>{
    const b=event.target.closest("[data-evo]");
    if(!b)return;
    const a=b.dataset.evo,v=b.value;
    if(a==="maps"||a==="map-event")void showMaps(a==="map-event"?m.events.get(v):null);
    if(a==="entity"||a==="clear"){fill(a==="entity"?{ids:[v]}:{});apply();}
    if(a==="country")api.profile(v);
    if(a==="atlas")api.openAtlas();
    if(a==="event")apply("event:"+v);
    if(a==="save")api.save({...selection,target:v});
    if(a==="csv"||a==="json"){
      const data=snapshot(m,view,selection),csv=a==="csv",link=document.createElement("a");
      link.href=URL.createObjectURL(new Blob([csv?"\ufeff"+api.csv(rows(data)):JSON.stringify(data,null,2)],{type:csv?"text/csv":"application/json"}));
      link.download="georisk-history-v1."+a;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    }
  };
  if(initial.ids?.some(k=>!m.entities.has(k))){
    status.textContent=t("Entidad no disponible. Elegí otra ficha.","Entity unavailable. Choose another profile.");status.focus();return;
  }
  if(!initial.version&&/^-?[1-9]\d{0,3}$/.test(initial.query||""))fill({start:Number(initial.query)});
  else fill(initial);
  apply(initial.target);
  if(initial.kind==="cartography")void showMaps();
}
