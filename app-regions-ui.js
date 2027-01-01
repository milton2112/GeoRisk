export function mount(root,api){
  const {groups,index,model,language,catalog,initial,signal,escapeHtml:h}=api;
  const en=language==="en",t=(es,english)=>en?english:es;
  const profiles=[...index.entities.values()].filter(e=>e.kind==="profile")
    .sort((a,b)=>a[language].localeCompare(b[language],language));
  const name=id=>index.entities.get(id)?.[language]||id;
  const fmt=new Intl.NumberFormat(language,{maximumFractionDigits:3});
  const show=v=>api.report.formatReportCell(v,fmt,"—");
  const button=(id,text)=>'<button type="button" class="panel-action-button" data-region="'+id+'">'+text+'</button>';
  const options=groups.map(g=>'<option value="'+g.id+'">'+h(g[language])+' · '+g.members.length+'</option>').join("");
  const sections={members:t("Composición","Composition"),distribution:t("Detalle por país","Country details"),relations:t("Relaciones e historia","Relations and history")};
  const cohorts={fixed:t("Mismos países en ambos años por indicador","Same countries both years per indicator"),
    available:t("Disponibles en cada corte","Available at each date"),common:t("Comunes a años e indicadores","Common to years and indicators")};
  const warning=t("Composición fija del corte documentado. El año modifica las observaciones, no reconstruye membresías históricas. Las sumas de mercancías incluyen flujos entre miembros. El PIB es nominal. No sumar bloques solapados ni comparar coberturas dispares.",
    "Fixed membership snapshot. Year changes observations without reconstructing historical membership. National goods flows can include internal trade. GDP is nominal. Do not add overlapping groups or compare dissimilar coverage.");
  const reasons={year:t("Sin dato del año","Year unavailable"),resource:t("Recurso no consultable","Resource unavailable"),
    missing:t("Sin serie","No series"),profile:t("Sin ficha","No profile"),cohort:t("Fuera de cohorte","Outside cohort"),
    territory:t("Posible solapamiento territorial","Possible territorial overlap"),unverified:t("Sin edición fiable","Unverified edition"),
    incompatible:t("Incompatible","Incompatible"),invalid:t("Inválido","Invalid"),denominator:t("Denominador inválido","Invalid denominator")};
  const groupForm=i=>`<fieldset><legend>${t("Grupo","Group")} ${i?"B":"A"}</legend>
    <label>${t("Composición","Composition")}<select name="g${i}">
    ${i?'<option value="">'+t("Sin comparación","No comparison")+'</option>':""}
    ${options}<option value="custom">${t("Selección personal","Custom selection")}</option></select></label>
    <div data-custom="${i}" hidden><label>${t("Nombre local","Local name")}<input name="n${i}" maxlength="64"></label>
    <p>${t("Selección local de hasta 183 perfiles. Guardala en investigación.","Local selection of up to 183 profiles. Save it to research.")}</p>
    <label>${t("Buscar perfil","Find profile")}<input type="search" name="search${i}"></label>
    <output></output><div class="regional-picker"></div></div></fieldset>`;
  root.innerHTML=`<p>${warning}</p><form>
    <div class="regional-grid">${groupForm(0)+groupForm(1)}</div>
    <div class="regional-grid">
    <label>${t("Desde","From")}<input type="number" required min="1960" max="2024" name="base" value="2019"></label>
    <label>${t("Hasta","To")}<input type="number" required min="1961" max="2025" name="year" value="2024"></label>
    <label>${t("Cohorte","Cohort")}<select name="cohort">${Object.entries(cohorts).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join("")}</select></label>
    </div>
    <fieldset><legend>${t("Indicadores","Indicators")}</legend><div class="regional-grid">
    ${catalog.map((i,j)=>'<label><input type="checkbox" name="metric" value="'+i.id+'" '+((initial?initial.indicators.includes(i.id):j<3)?"checked":"")+'> '+i.labels[+en]+'</label>').join("")}
    </div></fieldset>
    <fieldset><legend>${t("Secciones del dossier","Dossier sections")}</legend>
    ${Object.entries(sections).map(([k,v])=>'<label><input type="checkbox" name="section" value="'+k+'" '+(!initial||initial.sections.includes(k)?"checked":"")+'> '+v+'</label> ').join("")}</fieldset>
    <p id="region-error" role="alert"></p><button class="panel-action-button" type="submit">${t("Calcular estudio","Calculate study")}</button>
    </form><p role="status" aria-live="polite"></p>
    <div data-actions hidden>${button("save",t("Guardar en investigación","Save to research"))+button("json","JSON")+button("csv","CSV")+button("dossier",t("Generar dossier","Generate dossier"))}</div>
    <div data-result></div>
    <article class="research-report-preview" hidden></article>`;
  const form=root.querySelector("form"),f=form.elements,preview=root.querySelector("article"),out=root.querySelector("[data-result]");
  const actions=root.querySelector("[data-actions]"),status=root.querySelector("[role=status]"),error=root.querySelector("[role=alert]");
  const checked=k=>[...form.querySelectorAll('[name="'+k+'"]:checked')].map(x=>x.value);
  function custom(i,g){
    const box=form.querySelector('[data-custom="'+i+'"]'),picker=box.querySelector(".regional-picker");
    box.hidden=f["g"+i].value!=="custom";
    if(!box.hidden&&!picker.childElementCount){
      f["n"+i].value=g?.name||"";
      picker.innerHTML=profiles.map(p=>'<label><input type="checkbox" name="m'+i+'" value="'+h(p.id)+'" '+
        (g?.members.includes(p.id)?"checked":"")+'> '+h(p[language])+' · '+h(p.id)+'</label>').join("");
    }
    if(!box.hidden){
      const needle=f["search"+i].value.trim().toLocaleLowerCase(language);
      for(const item of picker.children)item.hidden=!item.textContent.toLocaleLowerCase(language).includes(needle);
      box.querySelector("output").textContent=t("Elegidos · ","Selected · ")+checked("m"+i).length;
    }
  }
  for(const i of [0,1]){
    const g=initial?.groups[i];
    f["g"+i].value=g?.id??(i?"":"MERCOSUR");
    custom(i,g);
  }
  if(initial)for(const k of ["year","base","cohort"])f[k].value=initial[k];
  const elem=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node;};
  function table(parent,title,head,rows){
    const box=api.report.reportTable(rows,head,-1,show);
    box.setAttribute("aria-label",title);
    box.querySelector("table").createCaption().textContent=title;
    parent.append(box);
  }
  const label=i=>i.labels[+en];
  const title=g=>g[language];
  const reason=r=>reasons[r.reason]||r.reason||t("Incluido","Included");
  const method=c=>({sum:t("Suma observada","Observed sum"),median:t("Mediana nacional","National median"),
    "sumGDP/sumPopulation":t("Σ PIB / Σ población","Σ GDP / Σ population")})[c.method];
  const codes=list=>list.join(", ")||"—";
  const memberLabel=id=>name(id)+" ("+id+")";
  const kinds={statistical:t("Países y áreas estadísticas","Statistical countries and areas"),
    geography:t("Geografía","Geography"),custom:t("Personal","Custom"),bloc:t("Bloque","Bloc"),
    union:t("Unión","Union"),alliance:t("Alianza","Alliance"),organization:t("Organización","Organization")};
  const formatGroup=g=>title(g)+" · "+kinds[g.kind]+" · "+(g.asOf||g.source)+" · "+g.members.length;
  function evidence(container,report){
    const {edges,events}=report.context;
    const scoped=id=>{
      const tags=report.results.flatMap(({group},j)=>group.members.includes(id)?[j?"B":"A"]:[]);
      return memberLabel(id)+(tags.length?" · "+tags.join("+"):"");
    };
    const row=r=>[scoped(r.from),scoped(r.to),api.relations.types[r.type][+en]+" · "+r.subtype+
      (r.title?" · "+r.title[language]:"")+(r.flow?" · "+r.flow+" · "+show(r.value)+" "+r.unit+
        " · "+r.valuation+" · "+t("Informante","Reporter")+" "+r.reporter+" · "+r.scope+
        (r.denominator?" · 100 × "+r.numerator+" / "+r.denominator:""):""),
      api.relations.states[r.status][+en],[r.start,r.end,r.asOf].filter(Boolean).join(" / "),
      r.sources.map(s=>s.label+" · "+s.url).join(" · ")];
    container.append(elem("p",t("Referencias selectivas de todas las fechas. La presencia en el atlas puede ser contextual. No mide riesgo ni influencia.","Selective references across all dates. Atlas mentions may be contextual. Counts do not measure risk or influence.")));
    const head=[t("Origen","From"),t("Destino","To"),t("Tipo","Type"),t("Estado","Status"),t("Inicio / fin / corte","Start / end / snapshot"),t("Fuente","Source")];
    if(edges.length)table(container,sections.relations,head,edges.map(row));
    for(const {event,references} of events)table(container,event[language]+" · "+event.id,head,references.map(row));
    if(!edges.length&&!events.length)container.append(elem("p",t("Sin evidencia local","No local evidence")));
  }
  function disclosure(container,text,build,print){
    if(print){build(container);return;}
    const details=elem("details","");details.append(elem("summary",text));
    details.addEventListener("toggle",()=>{if(details.open&&details.childElementCount===1)build(details);});
    container.append(details);
  }
  function draw(container,report,print=false){
    const c=report.selection;
    container.replaceChildren();
    if(print){
      const close=elem("div","");
      close.innerHTML=button("close",t("Cerrar dossier","Close dossier"))+button("print",t("Imprimir / PDF","Print / PDF"));
      container.append(close,elem("h2",t("Estudio regional","Regional study")+" · "+report.results.map(x=>title(x.group)).join(" / ")),
        elem("p",report.generated+" · v1 · "+c.fingerprint),elem("p",warning));
    }
    container.append(elem("p",c.base+" → "+c.year+" · "+cohorts[c.cohort]));
    if(report.unavailable.length)container.append(elem("p",t("Fuentes no disponibles · ","Unavailable sources · ")+report.unavailable.join(", ")));
    if(report.overlap){
      const o=report.overlap;
      for(const [k,v] of Object.entries({shared:t("Intersección","Intersection"),onlyA:t("Solo A","Only A"),onlyB:t("Solo B","Only B"),union:t("Unión","Union")})){
        container.append(elem("p",v+" ("+o[k].length+") · "+codes(o[k])));
      }
      const [a,b]=report.results;
      const value=cell=>show(cell.value)+" · "+cell.count+"/"+cell.total;
      table(container,t("Comparación · ","Comparison · ")+c.year,
        [t("Indicador","Indicator"),"A · "+title(a.group),"B · "+title(b.group)],
        a.series.map(({last},j)=>{
          const other=b.series[j].last;
          const i=last.indicator;
          const heading=label(i)+" · "+i.labels[2+Number(en)];
          return last.partial||other.partial?[heading,...[last,other].map(r=>r.count+"/"+r.total+
            (r.partial?t(" · Parcial"," · Partial"):t(" · Ver detalle"," · See details")))]:
            [heading,value(last),value(other)];
        }));
    }
    for(const {group,series} of report.results){
      const area=elem("section","");
      area.append(elem("h3",formatGroup(group)),elem("p",group.source));
      if(!print || c.sections.includes("members")){
        area.append(elem("p",group.members.map(memberLabel).join(", ")));
        if(group.entries)disclosure(area,t("Participación y cortes","Participation and dates"),box=>table(box,title(group),
          [t("Perfil","Profile"),t("Estado","Status"),t("Ingreso","Entry"),t("Salida","Exit"),t("Corte","Snapshot")],
          group.entries.map(r=>[r.from,api.relations.states[r.status][+en],r.start,r.end,r.asOf])),print);
      }
      if(!print){
        const field=elem("label",t("Explorar miembro","Explore member"));
        const select=elem("select","");
        for(const code of group.members.filter(k=>index.entities.has(k)))select.add(new Option(memberLabel(code),code));
        field.append(select);area.append(field);
        const links=elem("div","");links.className="regional-grid";
        const link=(text,go)=>{
          const open=elem("button",text);
          open.className="panel-action-button";open.type="button";
          open.onclick=()=>go(select.value);links.append(open);
        };
        link(t("Vínculos","Relationships"),code=>api.network({codes:[code]}));
        link(t("Atlas histórico","Historical atlas"),api.atlas);
        link(t("Conflictos documentados","Recorded conflicts"),api.conflicts);
        if(group.entries)link(t("Red · ","Network · ")+group.id,()=>api.network({codes:[group.id]}));
        area.append(links);
      }
      for(const s of series){
        const box=elem("section","");box.className="regional-item";
        const i=s.last.indicator;
        const heading=label(i)+" · "+i.labels[2+Number(en)]+" · "+method(s.last);
        const rows=[s.first,s.last];
        table(box,heading,[t("Año","Year"),t("Resultado","Result"),t("Fichas / datos","Profiles / data"),t("Incluidos / grupo","Included / group")],
          rows.map(r=>[String(r.year),(r.partial?t("Parcial · ","Partial · "):"")+show(r.value),
            r.profiles+" / "+r.observed,r.count+"/"+r.total+" · "+show(r.coverage)+" %"]));
        const meter=elem("meter","");meter.max=s.last.total;meter.value=s.last.count;
        meter.setAttribute("aria-label",label(i)+" · "+c.year);box.append(meter);
        box.append(elem("p",s.left.length||s.entered.length?t("Cambió la cobertura. Salen ","Coverage changed. Leaving ")+codes(s.left)+t(" · Entran "," · Entering ")+codes(s.entered):
          "Δ "+show(s.delta)+" · % "+show(s.percent)+" · Base 100 · "+show(s.base100)));
        if(s.last.method!=="sum" && s.last.method!=="median")for(const r of rows)box.append(elem("p",r.year+" · "+show(r.numerator)+" / "+show(r.denominator)));
        if(s.last.stats){
          const d=s.last.stats;
          box.append(elem("p","Min · Q1 · Q2 · Q3 · Max · IQR → "+[d.min,d.q1,d.median,d.q3,d.max,d.iqr].map(show).join(" / ")));
        }
        if(s.last.largestShare!=null)box.append(elem("p",t("Mayor participación · ","Largest share · ")+show(s.last.largestShare)+" %"));
        box.append(elem("small",i.id+" · "+i.source+" · "+i.license+" · "+[...new Set(rows.flatMap(x=>x.rows.map(r=>r.edition).filter(Boolean)))].join(", ")));
        if(!print||c.sections.includes("distribution"))disclosure(box,sections.distribution,node=>{
          for(const cell of rows)table(node,label(i)+" · "+cell.year,[t("País","Country"),t("Valor","Value"),"%",t("Cobertura","Coverage")],
            cell.rows.map(r=>[memberLabel(r.code),r.value,r.share,reason(r)]));
        },print);
        area.append(box);
      }
      container.append(area);
    }
    if(!print||c.sections.includes("relations"))disclosure(container,sections.relations,box=>evidence(box,report),print);
  }
  const cache=new Map();
  let controller,data;
  function invalidate(){
    controller?.abort();
    out.replaceChildren();preview.replaceChildren();
    preview.hidden=actions.hidden=true;out.hidden=false;
    error.textContent="";data=null;
    form.querySelector("[aria-describedby]")?.removeAttribute("aria-describedby");
    status.textContent=t("Aplicá la selección.","Apply the selection.");
  }
  function fail(field,text){
    error.textContent=text;field.setAttribute("aria-describedby",error.id);field.focus();
  }
  function groupConfig(i){
    const id=f["g"+i].value;
    return id==="custom"?{id,name:f["n"+i].value.trim(),members:checked("m"+i)}:{id,name:"",members:[]};
  }
  async function calculate(){
    invalidate();
    const selection={kind:"regional",version:1,groups:[groupConfig(0),groupConfig(1)].filter(g=>g.id),
      year:f.year.valueAsNumber,base:f.base.valueAsNumber,cohort:f.cohort.value,indicators:checked("metric"),sections:checked("section")};
    if(selection.year<=selection.base)return fail(f.base,t("El primer año debe ser anterior.","First year must be earlier."));
    if(!selection.indicators.length)return fail(f.metric[0],t("Elegí un indicador.","Choose an indicator."));
    for(const [i,g] of selection.groups.entries()){
      if(g.id==="custom"&&(!g.name||!g.members.length))return fail(f["n"+i],t("Indicá un nombre y elegí miembros.","Enter a name and choose members."));
    }
    const selected=selection.groups.map(g=>g.id==="custom"?{...g,kind:"custom",es:g.name,en:g.name,
      asOf:null,source:"Local"}:groups.find(v=>v.id===g.id));
    const overlap=selected.length>1?model.overlap(selected[0].members,selected[1].members):null;
    const union=overlap?overlap.union:selected[0].members;
    const profilesByCode=new Map(union.filter(code=>index.entities.has(code)).map(code=>[code,{code}]));
    const needed=[...new Set(catalog.filter(i=>selection.indicators.includes(i.id)).map(i=>i.group))];
    const queue=[...profilesByCode.values()].flatMap(p=>needed.map(group=>[p,group]));
    controller=new AbortController();
    const request=controller.signal;
    let missingResources=false;
    status.textContent=t("Cargando perfiles · ","Loading profiles · ")+union.length;
    async function worker(){
      while(queue.length&&!request.aborted){
        const [profile,group]=queue.shift();
        const key=profile.code+":"+group;
        const result=cache.get(key)||await api.load(profile.code,group,request);
        if(request.aborted)return;
        if(result){
          if(cache.size>=64&&!cache.has(key))cache.delete(cache.keys().next().value);
          cache.set(key,result);profile[group]=result;
        }else missingResources=true;
      }
    }
    try{
      await Promise.all(Array.from({length:Math.min(4,queue.length)},worker));
      if(request.aborted)return;
      const profiles=[...profilesByCode.values()];
      const results=selected.map(group=>({group,series:model.study(group,profiles,catalog,api.analytics,selection)}));
      const context=model.context(index,union);
      const content={selection,results,overlap,context,unavailable:api.unavailable};
      const bytes=new TextEncoder().encode(JSON.stringify(content));
      const digest=await crypto.subtle.digest("SHA-256",bytes);
      if(request.aborted)return;
      selection.fingerprint=Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,"0")).join("");
      data={...content,generated:new Date().toISOString(),warning};
      draw(out,data);
      actions.hidden=false;
      status.textContent=t("Perfiles únicos · ","Unique profiles · ")+union.length+
        (missingResources?t(" · Faltan recursos. Con conexión, volvé a aplicar la selección para recuperar los datos.",
          " · Resources unavailable. Reapply the selection when online to retrieve the data."):"")+
        (initial&&initial.fingerprint!==selection.fingerprint?t(" · Cambiaron los datos o la configuración."," · Data or settings changed."):"");
    }catch(e){
      if(!request.aborted){status.textContent="";fail(f.g0,t("No se pudo calcular el estudio.","Could not calculate study."));}
    }
  }
  function csv(){
    const rows=[["group","members","indicator","unit","source","method","year","aggregate","eligible","defined","profile",
      "value","sharePercent","reason","edition","GDP","population","delta","changePercent","base100","cohort","fingerprint","generated","warning"]];
    for(const {group,series} of data.results)for(const s of series)for(const c of [s.first,s.last]){
      for(const r of c.rows)rows.push([title(group),codes(group.members),c.indicator.id,c.indicator.unit,c.indicator.source,c.method,c.year,
        c.value,c.count,c.total,r.code,r.value,r.share,r.reason,r.edition,r.numerator,r.denominator,
        c===s.last?s.delta:null,c===s.last?s.percent:null,c===s.last?s.base100:null,
        data.selection.cohort,data.selection.fingerprint,data.generated,warning]);
    }
    return api.csv(rows);
  }
  form.addEventListener("input",event=>{
    if(event.target.type!=="search")invalidate();
    custom(0);custom(1);
  });
  form.addEventListener("submit",e=>{e.preventDefault();void calculate();});
  root.addEventListener("click",event=>{
    const a=event.target.closest("[data-region]")?.dataset.region;
    if(!a||!data)return;
    if(a==="save")return api.save(data.selection);
    if(a==="dossier"){
      draw(preview,data,true);preview.hidden=false;out.hidden=true;
      preview.querySelector("button").focus();return;
    }
    if(a==="close"){
      preview.replaceChildren();preview.hidden=true;out.hidden=false;
      actions.querySelector('[data-region="dossier"]').focus();return;
    }
    if(a==="print")return window.print();
    const isCsv=a==="csv";
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([isCsv?"\ufeff"+csv():JSON.stringify(data,null,2)],{type:isCsv?"text/csv":"application/json"}));
    link.download="georisk-regional-v1."+a;
    try{link.click();}finally{setTimeout(()=>URL.revokeObjectURL(link.href),1000);}
  },{signal});
  signal.addEventListener("abort",()=>{controller?.abort();cache.clear();},{once:true});
  f.g0.focus();
  void calculate();
}
