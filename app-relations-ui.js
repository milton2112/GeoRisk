// Render a bounded, keyboard-accessible adjacency list. The model is built once per opening.
export function mountNetwork(root,api) {
  const {model,index,language,escapeHtml:h,signal} = api;
  const en = language==="en", t=(es,english)=>en?english:es;
  const names=new Map([...index.entities].map(([id,e])=>[id,e[language]]));
  const name=id=>names.get(id)||id;
  const label=(table,key)=>table[key][Number(en)];
  const button=(key,title)=>'<button type="button" class="panel-action-button" data-net="'+h(key)+'">'+h(title)+'</button>';
  const option=(id,text)=>'<option value="'+h(id)+'">'+h(text)+'</option>';
  const filter=(id,title,table)=>'<label>'+title+'<select name="'+id+'">'+option("",t("Todos","All"))+
    Object.keys(table).filter(k=>k===initial[id] || k==="shared" || index.records.some(r=>r[id]===k)).map(k=>option(k,label(table,k))).join("")+'</select></label>';
  const order=[...index.entities.values()].sort((a,b)=>a[language].localeCompare(b[language],language));
  const options=order.map(e=>option(e.id,name(e.id)+" · "+e.id)).join("");
  const profiles=order.filter(e=>e.kind==="profile").map(e=>option(e.id,name(e.id)+" · "+e.id)).join("");
  const pageSize=8, past=[];
  const initial=api.initial;
  let ids=initial.codes.filter(k=>names.has(k)), page=0, rows=[];
  if(!ids.length || ids.length!==initial.codes.length) throw Error("Unavailable reference");
  root.innerHTML=`
    <p>${t("Explorá una entidad o compará hasta cinco países. La cobertura es selectiva. Un vacío no demuestra ausencia de vínculos.","Explore one entity or compare up to five countries. Coverage is selective. Missing records do not establish that ties are absent.")}</p>
    <form class="net-controls">
      <label>${t("Entidad central","Central entity")}<select name="entity">${options}</select></label>
      <label>${t("Comparar con","Compare with")}<select name="peer">${option("",t("Elegí un país","Choose country"))+profiles}</select></label>
      ${button("add",t("Añadir país","Add country"))}
      ${filter("type",t("Tipo","Type"),model.types)}
      ${filter("status",t("Estado registrado","Recorded status"),model.states)}
      <label>${t("Año documentado","Documented year")}<input name="year" type="number" min="1000" max="9999" step="1" placeholder="2025"></label>
      <button class="panel-action-button">${t("Aplicar","Apply")}</button>
      ${button("reset",t("Limpiar filtros","Clear filters"))}
    </form>
    <p>${t("El año busca hechos, intervalos documentados, ingresos, salidas o cortes de verificación. No reconstruye la membresía en años intermedios.","Year matches events, documented intervals, entries, exits or snapshots. It does not reconstruct membership between observations.")}</p>
    <div class="net-actions">${button("back",t("Volver a la selección","Previous selection"))+button("save",t("Guardar en investigación","Save to research"))+button("csv","CSV")+button("json","JSON")+button("retry",t("Recargar fuentes","Reload sources"))}</div>
    <p role="status" aria-live="polite"></p><div data-network-body></div>`;
  const form=root.querySelector("form"), fields=form.elements, body=root.querySelector("[data-network-body]");
  const message=root.querySelector('[role="status"]');
  const action=key=>root.querySelector('[data-net="'+key+'"]');
  const state=()=>({kind:"network",version:1,codes:[...ids],type:fields.type.value,status:fields.status.value,year:fields.year.valueAsNumber||null});
  const load=s=>{
    ids=[...s.codes];
    fields.entity.value=ids[0];
    fields.peer.value="";
    fields.type.value=s.type||"";
    fields.status.value=s.status||"";
    fields.year.value=s.year??"";
  };
  const remember=()=>{past.push({...state(),page});if(past.length>20)past.shift();};
  const entityButton=id=>button("visit:"+id,name(id));
  const desc={
    signature:t("Firma, sin inferir ratificación ni vigencia","Signature, ratification and current force not inferred"),
    context:t("Referencia contextual, no prueba participación","Context only, not proof of participation"),
    declaration:t("Declaración conjunta","Joint declaration"), accession:t("Incorporación","Accession"),
    succession:t("Sucesión","Succession"),attacker:t("Atacante","Attacker"),attacked:t("Atacado","Attacked"),
    intersection:t("Intersección de miembros plenos en el mismo corte. No implica alianza bilateral.","Intersection of full members at the same snapshot. No bilateral alliance implied."),
    institution:t("Registro institucional. El corte no es la fecha de ingreso.","Institutional record. Snapshot is not the accession date."),
    land:t("Vecindad documentada, sin fecha inicial","Recorded adjacency, start unknown")
  };
  const role={union:t("Unión","Union"),alliance:t("Alianza","Alliance"),organization:t("Organización","Organization"),
    bloc:t("Bloque","Bloc"),historical:t("Entidad histórica","Historical entity"),profile:t("Ficha geográfica","Geographic profile"),
    conflict:t("Conflicto","Conflict"),event:t("Acontecimiento","Event"),treaty:t("Tratado","Treaty")};
  const warning=t("Cobertura parcial. Sin inferencias sobre afinidad, capacidad o poder.","Partial coverage. No inference about affinity, capacity or power.");
  const details=r=>{
    const a=r.type==="shared"?ids.map(name).map(h).join(" + "):entityButton(r.from);
    const arrow=r.direction==="symmetric"?" ↔ ":" → ";
    const group=r.method!=="document"?t("Derivada","Derived"):
      ids.length>1 && ids.includes(r.from) && ids.includes(r.to)?t("Directa entre seleccionados","Direct between selections"):t("Documentada","Documented");
    const flow=r.flow?(r.flow==="imports"?t("Importación","Import"):t("Exportación","Export"))+
      " · "+r.valuation+" · "+t("Argentina informa, sin zonas francas","Argentina reports, excluding free zones"):"";
    const magnitude=r.value==null?"":r.value.toLocaleString(language,{maximumFractionDigits:3})+" "+(r.unit==="%"?"%":t("miles de USD corrientes","thousand current USD"));
    return `<li><strong>${group} · ${label(model.types,r.type)}</strong>
      <div>${a}${arrow}${entityButton(r.to)}</div>
      <p>${h([r.title?.[language],desc[r.subtype],flow,magnitude,r.method==="100*n/d"?"100 × "+r.numerator+" / "+r.denominator:""].filter(Boolean).join(" · "))}</p>
      <p>${label(model.states,r.status)} · ${h(r.start||t("Inicio desconocido","Start unknown"))}${r.end?" – "+h(r.end):""}${r.asOf?" · "+t("Corte","Snapshot")+" "+h(r.asOf):""}</p>
      <details><summary>${t("Evidencia y método","Evidence and method")}</summary>
      ${r.sources.map(s=>`<p><a href="${h(s.url)}" target="_blank" rel="noopener noreferrer">${h(s.label)}</a> · ${h(s.edition)} · ${h(s.license||t("Licencia no verificada","Licence unverified"))}</p>`).join("")}
      <small>${h([r.id,...(r.inputs||[])].join(" · "))}</small></details></li>`;
  };
  function render(focus=false){
    rows=model.query(index,ids,state());
    const count=rows.length, pages=Math.max(1,Math.ceil(count/pageSize));
    page=Math.min(page,pages-1);
    const compare=ids.length>1;
    fields.peer.disabled=ids.length===5 || index.entities.get(ids[0]).kind!=="profile";
    action("add").disabled=fields.peer.disabled;
    action("back").disabled=!past.length;
    action("retry").hidden=!api.missing.length;
    action("csv").disabled=action("json").disabled=!count;
    message.textContent=[api.missing.length?t("Fuentes no disponibles","Unavailable sources")+": "+api.missing.join(", "):"",
      count+t(" registros · página "," records · page ")+(page+1)+"/"+pages].filter(Boolean).join(" · ");
    const links=ids.map(id=>{
      const item=index.entities.get(id);
      const n=rows.filter(r=>r.from===id||r.to===id).length;
      const memberships=rows.filter(r=>r.type==="membership" && r.from===id && r.status==="member");
      return `<li>${h(name(id))} · ${role[item.kind]} · ${n}
        ${compare && (!fields.type.value || fields.type.value==="membership") ?
          t(" · Miembro pleno con estos filtros · "," · Full membership with these filters · ")+
          (memberships.map(r=>h(r.to)).join(", ") || t("Sin registro","No record")):""}
        ${item.recognition==="contested"?t("Estatus disputado","Disputed status"):""}
        ${item.kind==="profile"?button("profile:"+id,t("Ficha","Profile")+" · "+id):""}
        ${compare?button("remove:"+id,t("Quitar","Remove")+" · "+id):""}</li>`;
    }).join("");
    const mutual=rows.filter(r=>r.type==="shared").length;
    const direct=rows.filter(r=>r.method==="document"&&ids.includes(r.from)&&ids.includes(r.to)).length;
    body.innerHTML=`<h3 tabindex="-1">${h(ids.map(name).join(" · "))}</h3><ul>${links}</ul>
      ${ids.length===2?button("pair",t("Ver comparación bilateral","Open bilateral comparison")):""}
      ${compare?`<p>${t("Entre estos países, con filtros","Between these countries, filtered")} · ${t("directas","direct")} ${direct} · ${t("instituciones comunes","shared institutions")} ${mutual}</p>`:""}
      <p>${t("→ indica dirección o referencia. ↔ indica un hecho común. Las cifras cuentan registros, no influencia. Las membresías de cada ficha pueden tener distinta cobertura.","→ shows direction or reference. ↔ denotes a shared fact. Counts measure records, not influence. Profiles may differ in membership coverage.")}</p>
      <ol start="${page*pageSize+1}">${rows.slice(page*pageSize,(page+1)*pageSize).map(details).join("")}</ol>
      ${!count?t("Sin evidencia para estos filtros.","No evidence for these filters."):""}
      ${page?button("previous",t("Anterior","Previous")):""} ${page+1<pages?button("next",t("Siguiente","Next")):""}`;
    if(focus) body.querySelector("h3").focus();
  }
  const apply=()=>{page=0;render();};
  form.addEventListener("submit",e=>{e.preventDefault();apply();});
  fields.entity.addEventListener("change",()=>{remember();ids=[fields.entity.value];fields.peer.value="";apply();});
  for(const f of [fields.type,fields.status,fields.year]) f.addEventListener("change",()=>{if(form.checkValidity())apply();});
  root.addEventListener("click",event=>{
    const key=event.target.closest("[data-net]")?.dataset.net;
    if(!key)return;
    const [a,id]=key.split(":");
    if(a==="reset"){load({codes:ids});apply();return;}
    if(!form.reportValidity()) return;
    if(a==="add"){
      const peer=fields.peer.value;
      if(!peer || ids.includes(peer)){message.textContent=t("Elegí otro país.","Choose a different country.");fields.peer.focus();return;}
      remember();ids.push(peer);fields.peer.value="";apply();fields.entity.focus();return;
    }
    if(a==="next"||a==="previous"){page+=a==="next"?1:-1;render(true);return;}
    if(a==="back"){const prev=past.pop();if(prev){load(prev);page=prev.page;render(true);}return;}
    if(a==="remove"||a==="visit"){remember();load({codes:a==="visit"?[id]:ids.filter(k=>k!==id)});page=0;render(true);return;}
    if(a==="save") return api.save(state());
    if(a==="pair")return api.pair(ids);
    if(a==="profile")return api.profile(id,state());
    if(a==="retry")return api.retry(state());
    if(a==="csv"||a==="json"){
      const selection=state();
      const selected=model.query(index,ids,selection);
      const data={schema:model.schema,selection,warning,unavailable:api.missing,records:selected};
      const headings=["id","from","to","type","subtype","direction","status","start","end","asOf","method","value","unit","reporter","partner","scope","valuation","numerator","denominator","baseUnit","inputs","sources","warning"];
      const content=a==="json"?JSON.stringify(data,null,2):api.csv([headings,...selected.map(r=>headings.map(k=>
        k==="warning"?[warning,...api.missing].join(" "):Array.isArray(r[k])?JSON.stringify(r[k]):r[k]))]);
      // Text exports must also work offline without the PDF/image vendor manifest.
      const blob=a==="csv"?new Blob(["\ufeff",content],{type:"text/csv;charset=utf-8"}):
        new Blob([content],{type:"application/json;charset=utf-8"});
      const link=document.createElement("a");
      link.href=URL.createObjectURL(blob);
      link.download="georisk-relations-v1."+a;
      try {link.click();} finally {setTimeout(()=>URL.revokeObjectURL(link.href),1000);}
    }
  },{signal});
  load(initial);
  render();
  fields.entity.focus();
}
