import {inspectGeometry} from "./app-history-geometry.js";

const indexHash="e72f167c56e50c9891feb2902dd293916497131545eea7efc7af89dd9e429b0a";
const path=(id,hash)=>"./data/history/maps/"+id+".json?v="+hash;
const seenKey=r=>"geo-risk-hb-"+r.hash;
async function read(id,hash,size,signal,reload=false){
  const response=await fetch(path(id,hash),{signal,cache:reload?"reload":"default",redirect:"error"});
  if(!response.ok)throw new Error("HTTP "+response.status);
  const bytes=new Uint8Array(size),reader=response.body.getReader();
  let offset=0;
  try{
    for(;;){
      const {value,done}=await reader.read();
      if(done)break;
      if(offset+value.length>size)throw new Error("Size");
      bytes.set(value,offset);offset+=value.length;
    }
  }finally{await reader.cancel().catch(()=>{});}
  const actual=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",bytes)),b=>b.toString(16).padStart(2,"0")).join("");
  if(size!==offset||actual!==hash)throw new Error("SHA-256");
  signal.throwIfAborted();
  return JSON.parse(new TextDecoder().decode(bytes));
}
export async function loadFeature(r,signal,reload){
  const feature=await read(r.id,r.hash,r.bytes,signal,reload);
  if(feature.id!==r.id||inspectGeometry(feature.geometry).vertices!==r.vertices)throw new Error("GeoJSON");
  try{localStorage.setItem(seenKey(r),"1");}catch{}
  return feature;
}
export function coverage(records,entities,bounds){
  return records.filter(r=>(!entities.length||entities.includes(r.subject))&&
    (!bounds||(r.year>=bounds[0]&&r.year<=bounds[1])));
}
export function comparable(a,b){
  return !!a&&!!b&&a.subject===b.subject&&a.year!==b.year&&
    ["source","edition","type","crs","resolution","lod","precision","uncertainty","method"].every(k=>a[k]&&a[k]===b[k]);
}
export function restore(index,ctx,subjects){
  if(ctx.version!==index.version)return "version";
  if(ctx.edition!==index.edition||ctx.source!=="historical-basemaps"||ctx.type!==index.type)return "edition";
  for(const ref of [ctx.a,ctx.b]){
    if(!subjects.has(ref.entity))return "missing";
    const r=index.records.find(r=>r.subject===ref.entity&&r.year===ref.year);
    if((r?.id??null)!==ref.map)return "missing";
    if((r?.hash??null)!==ref.hash)return "edition";
  }
  return "";
}

export async function mountMaps(root,m,api,selection,view,event){
  const {signal,en,escapeHtml:h,initial}=api,t=(a,b)=>en?b:a,lang=en?"en":"es";
  const index=await read("index",indexHash,2371,signal,api.reloadIndex&&navigator.onLine);
  const {records,edition,source,license}=index;
  const labels=new Map([...m.entities].map(([k,e])=>[k,e.name[lang]]));
  for(const r of records)labels.set(r.subject,r[lang]);
  const title=r=>r[lang]+" · "+r.year;
  const no=t("Sin geometría","No geometry");
  const legend=t("≈ Contorno aproximado · corte anual continental. No acredita soberanía, control ni límites jurídicos.",
    "≈ Approximate outline · annual continental snapshot. No evidence of sovereignty, control or legal boundaries.");
  const note=r=>!r?no:r.subject==="namibia"?t("Estado posterior a UNTAG. Sin precisión sobre Walvis Bay dentro del año.","State after UNTAG. No within-year precision for Walvis Bay."):
    r.year===1994?t("Estado sucesor desde 1993. No representa Checoslovaquia.","Successor state since 1993. Does not represent Czechoslovakia."):
    t("El extremo oriental difiere entre 1930 y 1960. El dibujo no explica la causa.","The eastern extent differs between 1930 and 1960. The outline does not explain why.");
  const btn=(k,s,disabled=false)=>`<button type="button" class="panel-action-button" data-hb="${k}" ${disabled?"disabled":""}>${h(s)}</button>`;
  const option=(k,s,selected)=>`<option value="${h(k)}" ${selected?"selected":""}>${h(s)}</option>`;
  const find=ref=>records.find(r=>r.subject===ref.entity&&r.year===ref.year);
  const ref=r=>({entity:r.subject,year:r.year,map:r.id,hash:r.hash});
  const make=(entity,year)=>{const r=find({entity,year});return r?ref(r):{entity,year,map:null,hash:null};};
  const timeline=r=>api.reopen({ids:[r.context]});
  const bounds=api.atlas.periodBounds(selection.unit,selection.start,selection.end);
  const ids=event?event.entities:selection.ids.length?selection.ids:[...view.exact];
  const query=selection.query.toLowerCase();
  const matches=event?[]:coverage(records,ids,bounds).filter(r=>ids.length||!query||
    [r.en,r.es,r.subject].some(s=>s.toLowerCase().includes(query))||view.hits.has(r.subject));
  const saved=initial.kind==="cartography";
  const stale=saved&&restore(index,initial,labels);
  if(stale){
    root.innerHTML='<p role="alert" tabindex="-1">'+({version:t("Versión incompatible","Incompatible version"),edition:t("Fuente o edición modificada","Source or edition changed"),missing:t("Referencia obsoleta","Obsolete reference")})[stale]+"</p>";
    root.firstChild.focus();return;
  }
  const first=matches[0],requested=event?.date.start?.year||bounds?.[0];
  const fallback=ids[0]&&requested&&!find({entity:ids[0],year:requested})?make(ids[0],requested):null;
  let a=first?ref(first):fallback,b=matches[1]?ref(matches[1]):a,active="a";
  if(saved)({a,b,active}=initial);
  const ctx=()=>({kind:"cartography",version:1,edition,source:"historical-basemaps",type:index.type,warning:"annual-only",a,b,active});
  const selected=()=>active==="a"?a:b;
  const choose=r=>{if(active==="a")a=r;else b=r;};
  const common={...index,records:undefined,uncertainty:"unquantified",method:"compiled"};
  const state=r=>r&&({...common,...r});
  const heading=t("Cartografía histórica","Historical maps"),profile=t("Ficha y cronología","Profile and timeline");
  const name=x=>labels.get(x.entity)+" · "+x.year;
  const step=delta=>{
    const r=find(selected());
    if(!r)return null;
    const series=records.filter(x=>x.context===r.context&&(delta<0?x.year<r.year:x.year>r.year));
    return delta<0?series.at(-1):series[0];
  };
  const steps=()=>[-1,1].map(d=>{
    const r=step(d);
    return btn(d<0?"prev":"next",r?(d<0?"← ":"→ ")+title(r)+" ("+Math.abs(selected().year-r.year)+t(" años)"," years)"):d<0?t("Anterior","Previous"):t("Siguiente","Next"),!r);
  }).join("");
  const field=(k,x)=>`<fieldset><legend>${k.toUpperCase()}</legend>
    <label>${t("Territorio","Territory")}<select data-entity="${k}">${[...labels].map(([id,s])=>option(id,s,x.entity===id)).join("")}</select></label>
    <label>${t("Año","Year")}<input data-year="${k}" type="number" required min="-9999" max="9999" value="${x.year}"></label>
    <label>${t("Cortes de toda la colección","All collection snapshots")}<select data-cut="${k}">${option("",no,!x.map)}${records.map(r=>option(r.id,title(r),r.id===x.map)).join("")}</select></label>
    ${btn(k,t("Activar ","Activate ")+k.toUpperCase(),k===active)}</fieldset>`;
  const rows=()=>[a,b].map((x,i)=>{
    const r=find(x);
    return [i?"B":"A",labels.get(x.entity),x.year,r?.id||no,r?source:"—",r?edition:"—",r?license:"—",r?legend:no,note(r),r?.hash||"—"];
  });
  const headers=["A/B",t("Territorio","Territory"),t("Año","Year"),"ID",t("Fuente","Source"),t("Edición","Edition"),t("Licencia","License"),t("Tipo y precisión","Type and precision"),t("Límites","Limits"),"SHA-256"];
  let generation=0,failed=false;
  function render(focus=""){
    const rev=++generation;
    const r=a&&find(selected()),canMap=!!api.map();
    root.innerHTML=`<h3 tabindex="-1">${heading}</h3>
      <p>${event?h(event.title[lang])+" · "+t("Sin ubicación o contorno verificado para el hecho.","No verified event location or outline."):
      saved?t("Consulta recuperada","Restored query"):t("Cobertura del filtro","Filter coverage")+": "+(matches.map(title).join(" / ")||no)}</p>
      <p>≈ ${source} · <a href="https://github.com/aourednik/historical-basemaps/tree/${edition}" target="_blank" rel="noopener noreferrer">${edition.slice(0,8)}</a> · <a href="./data/history/maps/LICENSE.txt" target="_blank" rel="noopener noreferrer">${license}</a> · GeoRisk 2027-01-02</p>
      <p>${legend} ${t("Única serie. No se dibujan administraciones, ocupaciones, reclamaciones, disputas ni límites actuales. Los saltos no interpolan años.","Single series. No administrations, occupations, claims, disputes or present borders drawn. Jumps do not interpolate years.")}</p>
      ${a?field("a",a)+field("b",b)+`<table><caption>${t("Comparación documental","Documentary comparison")}</caption><thead><tr><th></th><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody>
      ${[1,2,3,4,8].map(i=>`<tr><th scope="row">${headers[i]}</th>${rows().map(row=>`<td>${h(String(row[i]))}</td>`).join("")}</tr>`).join("")}</tbody></table>
      <p>${comparable(state(find(a)),state(find(b)))?t("Comparación visual de una misma entidad.","Visual comparison of one entity."):t("Comparación documental únicamente.","Documentary comparison only.")}
      ${t("Incertidumbre sin cuantificar. Sin áreas ni porcentajes.","Unquantified uncertainty. No areas or percentages.")}</p>
      <p tabindex="-1" role="status" data-availability>${active.toUpperCase()} · ${h(name(selected()))} · ${r?r.bytes+" B":no}</p>
      ${steps()}${btn("globe",t("Ver en el mapa","Show on map"),!r||!canMap)}
      ${!canMap?t("Mapa no disponible. Usá la tabla.","Map unavailable. Use the table."):""}
      ${btn("profile",profile,!r&&!m.entities.has(selected().entity))}
      ${btn("save",t("Guardar en investigación","Save to research"))}${btn("csv","CSV")}${btn("json","JSON")}`:
      btn("all",t("Explorar toda la colección","Explore entire collection"))}`;
    (focus&&root.querySelector(focus)||root.firstChild).focus();
    if(r)void availability(r,rev);
  }
  async function availability(r,rev){
    let status=t("Caché desconocida","Cache unknown");
    try{
      status=await caches.match(path(r.id,r.hash))?t("En caché, pendiente de verificar","Cached, verification pending"):
        localStorage.getItem(seenKey(r))?t("Fuera de caché tras consulta","No longer cached after consultation"):t("Sin descarga registrada","No recorded download");
    }catch{}
    if(!signal.aborted&&rev===generation)root.querySelector("[data-availability]").append(" · "+status);
  }
  root.onchange=e=>{
    const el=e.target,{entity,year,cut}=el.dataset,k=entity||year||cut;
    if(!k)return;
    const input=root.querySelector("[data-year="+k+"]");
    input.setCustomValidity(Number(input.value)===0?t("No existe año cero","No year zero"):"");
    if(!cut&&!input.reportValidity())return;
    if(cut&&!el.value){render();return;}
    active=k;
    choose(cut?ref(records.find(r=>r.id===el.value)):make(root.querySelector("[data-entity="+k+"]").value,Number(input.value)));
    render("[data-"+(entity?"entity":year?"year":"cut")+"="+k+"]");
  };
  root.onclick=e=>{
    const k=e.target.closest("[data-hb]")?.dataset.hb;
    if(!k)return;
    if(k==="all"){a=ref(records[0]);b=ref(records[1]);}
    if(k==="a"||k==="b")active=k;
    if(k==="prev"||k==="next")choose(ref(step(k==="prev"?-1:1)));
    if(k==="profile")return timeline(find(selected())||{context:selected().entity});
    if(k==="save")return api.save(ctx());
    if(k==="globe")return globe(api.map());
    if(k==="csv"||k==="json"){
      const link=document.createElement("a"),csv=k==="csv";
      link.href=URL.createObjectURL(new Blob([csv?"\ufeff"+api.csv([headers,...rows()]):JSON.stringify({context:ctx(),headers,rows:rows()},null,2)],{type:csv?"text/csv":"application/json"}));
      link.download="georisk-maps-v1."+k;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return;
    }
    render("[data-availability]");
  };
  render();

  function globe(map){
    if(!map)return;
    const {viewer,Cesium,wait,toggle}=map,{camera,scene,imageryLayers:layers}=viewer;
    const old={destination:camera.positionWC.clone(),orientation:{direction:camera.directionWC.clone(),up:camera.upWC.clone()}};
    const imagery=new Map();
    const key=document.createElement("aside");
    key.id="historic-key";key.setAttribute("aria-label",heading);
    document.body.append(key);
    let sourceLayer,job,closed=false;
    const remove=()=>{
      job?.abort();
      if(sourceLayer)viewer.dataSources.remove(sourceLayer,true);
      sourceLayer=null;
    };
    function close(reason){
      if(closed)return;
      closed=true;
      signal.removeEventListener("abort",cancel);
      scene.canvas.removeEventListener("webglcontextlost",lost);
      document.removeEventListener("keydown",escape,true);
      remove();key.remove();
      for(let i=0;i<layers.length;i++)layers.get(i).show=imagery.get(layers.get(i))??true;
      toggle(null);
      try{camera.setView(old);}catch{}
      if(!signal.aborted){
        render("[data-availability]");
        if(reason)root.querySelector("[data-availability]").append(" · "+reason);
      }
    }
    const cancel=()=>close(),lost=()=>close(t("Contexto WebGL perdido","WebGL context lost"));
    const escape=e=>{if(e.key==="Escape"){e.stopPropagation();close();}};
    function pick(position){
      const entity=scene.pick(position)?.id;
      if(entity&&sourceLayer?.entities.contains(entity))timeline(find(selected()));
    }
    signal.addEventListener("abort",cancel,{once:true});
    scene.canvas.addEventListener("webglcontextlost",lost);
    document.addEventListener("keydown",escape,true);
    toggle({pick,close});
    for(let i=0;i<layers.length;i++){
      const layer=layers.get(i);imagery.set(layer,layer.show);layer.show=false;
    }
    async function draw(){
      remove();
      const r=find(selected()),other=active==="a"?b:a;
      job=new AbortController();
      const current=job.signal;
      key.innerHTML=`<strong tabindex="-1">${heading} · ${active.toUpperCase()} · ${h(title(r))}</strong>
        <span role="status">${t("Cargando…","Loading…")}</span><br>
        ${btn("table",t("Volver a la tabla","Back to table"))}${btn("swap",t("Alternar","Switch")+" · "+name(other),!find(other))}
        ${btn("profile",profile)}${steps()}${btn("exit",t("Mapa actual","Present map"))}
        <div>${legend} ${note(r)} ${source} · GPL-3.0 · GeoRisk 2027-01-02</div>`;
      key.firstChild.focus();key.scrollTop=0;
      scene.requestRender();
      try{
        const f=await loadFeature(r,current,failed&&navigator.onLine);
        current.throwIfAborted();
        const layer=await Cesium.GeoJsonDataSource.load(f,{clampToGround:false,stroke:Cesium.Color.fromCssColorString("#ffffff"),
          fill:Cesium.Color.fromCssColorString("#ffc65b").withAlpha(.9),strokeWidth:2});
        current.throwIfAborted();
        await viewer.dataSources.add(layer);
        if(current.aborted){viewer.dataSources.remove(layer,true);return;}
        sourceLayer=layer;
        const [w,s,e,n]=r.bbox;
        camera.setView({destination:Cesium.Rectangle.fromDegrees(w-2,s-4,e+2,n+1)});
        await wait({viewer,source:layer,signal:current});
        current.throwIfAborted();
        failed=false;
        key.querySelector("span").textContent=t(" · Visible"," · Visible");
        key.dataset.ready=r.id;
      }catch(error){
        if(current.aborted)return;
        failed=true;
        close(t("Mapa no disponible. Reintentá con conexión. ","Map unavailable. Retry online. ")+error.message);
      }
    }
    key.onclick=e=>{
      const k=e.target.closest("[data-hb]")?.dataset.hb;
      if(k==="table")return close();
      if(k==="exit"){close();api.exit();return;}
      if(k==="profile")return timeline(find(selected()));
      if(k==="swap")active=active==="a"?"b":"a";
      else if(k==="prev"||k==="next")choose(ref(step(k==="prev"?-1:1)));
      else return;
      delete key.dataset.ready;
      void draw();
    };
    void draw();
  }
}
