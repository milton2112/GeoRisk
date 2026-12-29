export function mount(root,api){
  const {model,initial,radar,signal,escapeHtml:h,language}=api;
  const en=language==="en", t=(es,english)=>en?english:es;
  const catalog=model.registry(api.series.indicators,api.trade.tradeIndicators);
  const modes={raw:t("Original","Original"),delta:t("Cambio absoluto","Absolute change"),
    change:t("Variación acumulada %","Cumulative change %"),annual:t("Variación anual %","Annual change %"),
    base100:t("Índice base 100","Base 100 index"),percentile:t("Percentil de la selección","Selection percentile")};
  const reasons={resource:t("Recurso no disponible","Resource unavailable"),missing:t("Sin serie","Series unavailable"),
    year:t("Sin dato del año","Year unavailable"),unverified:t("Edición sin verificar","Unverified edition"),
    incompatible:t("Transformación incompatible","Incompatible transformation"),period:t("Revisá el período","Check period"),
    baseline:t("Falta el dato base","Missing baseline"),denominator:t("Base no positiva","Nonpositive base"),
    sample:t("Se requieren al menos tres valores y variación","Need at least three values and variation"),
    compatible:t("Comparable","Comparable"),warning:t("Ediciones distintas","Different editions")};
  const fmt=n=>Number.isFinite(n)?n.toLocaleString(language,{maximumFractionDigits:3}):"—";
  const button=(id,label)=>'<button type="button" class="panel-action-button" data-analysis="'+id+'">'+label+'</button>';
  const option=(id,name)=>'<option value="'+h(id)+'">'+h(name)+'</option>';
  const countries=Object.entries(api.names).sort((a,b)=>a[1].localeCompare(b[1],language)).map(([id,name])=>option(id,name+" · "+id)).join("");
  const input=(name,label,min,max)=>'<label>'+label+'<input required type="number" name="'+name+'" min="'+min+'" max="'+max+'" step="1"></label>';
  const fixed=[28,18,20,18,35];
  const defaults={kind:"analytics",version:1,codes:initial.codes,year:2024,base:2019,mode:"raw",
    indicators:catalog.slice(0,3).map(i=>i.id),weights:fixed};
  const sourceNote=t("Consulta dinámica v1. Los datos pueden cambiar al actualizar la aplicación. El radar usa la ficha completa con fechas mixtas, independientemente del año elegido.",
    "Dynamic query v1. Data may change with app updates. Radar uses the full profile with mixed dates, independently of the selected year.");
  const weightNames=radar.components.map(row=>row[en?2:1]);
  root.innerHTML=`
    <p>${sourceNote}</p>
    <details><summary>${t("Cómo leer los resultados","Reading the results")}</summary>
      <p>${t("Cambio absoluto = final − base. Variación = 100 × (final − base) / base. La anual usa el año anterior. Índice = 100 × final / base. El saldo admite cambio absoluto, incluso si es negativo.",
        "Absolute change = final − baseline. Change = 100 × (final − baseline) / baseline. Annual change uses the previous year. Index = 100 × final / baseline. Balance allows absolute change, including negative values.")}</p>
      <p>${t("Percentil = 100 × (rango medio − 1) / (n − 1). Solo entre los países elegibles. Puede haber estimaciones o cambios territoriales. El intercambio suma exportaciones e importaciones de bienes. El saldo las resta.",
        "Percentile = 100 × (midrank − 1) / (n − 1). Eligible countries only. Estimates or territorial changes may apply. Turnover adds merchandise exports and imports. Balance subtracts imports.")}</p>
    </details>
    <form>
      <div class="analysis-grid">
      ${Array.from({length:5},(_,i)=>'<label>'+t("País ","Country ")+(i+1)+'<select name="c'+i+'">'+option("","—")+countries+'</select></label>').join("")}
      </div>
      <fieldset><legend>${t("Indicadores anuales","Annual indicators")}</legend>
        <div class="analysis-grid">${catalog.map(i=>'<label><input type="checkbox" name="indicator" value="'+i.id+'"> '+i.labels[+en]+'</label>').join("")}</div>
      </fieldset>
      <div class="analysis-grid">
        ${input("year",t("Año común","Common year"),1960,2025)}
        ${input("base",t("Año base","Base year"),1960,2024)}
        <label>${t("Transformación","Transformation")}<select name="mode">${Object.entries(modes).map(([k,v])=>option(k,v)).join("")}</select></label>
      </div>
      <details><summary>${t("Sensibilidad del radar · pesos experimentales","Radar sensitivity · experimental weights")}</summary>
        <p>${t("Se divide cada peso por la suma y se conserva el factor 1,19. El componente diplomático se resta. Se exigen las cinco dimensiones.","Each weight is divided by the sum, retaining the 1.19 factor. Diplomatic ties subtract. All five components are required.")}</p>
        <div class="analysis-grid">${weightNames.map((label,i)=>input("w"+i,label+" · "+fixed[i],0,100)).join("")}</div>
      </details>
      <p id="analysis-error" role="alert"></p>
      <button class="panel-action-button" type="submit">${t("Aplicar","Apply")}</button>
      ${button("reset",t("Restablecer","Reset"))}
    </form>
    <p role="status" aria-live="polite"></p>
    <section data-results></section>
    <div data-exports hidden>${button("network",t("Red de vínculos","Relationship network"))}
      ${button("save",t("Guardar en investigación","Save to research"))}
      ${button("csv","CSV")+button("json","JSON")}</div>`;
  const form=root.querySelector("form"),fields=form.elements,results=root.querySelector("[data-results]");
  const status=root.querySelector("[role=status]"),error=root.querySelector("[role=alert]"),tools=root.querySelector("[data-exports]");
  const checks=[...form.querySelectorAll("[type=checkbox]")];
  const temporal=()=>{fields.base.disabled=!["change","delta","base100"].includes(fields.mode.value);};
  function fill(c){
    for(let i=0;i<5;i++){fields["c"+i].value=c.codes[i]||"";fields["w"+i].value=c.weights[i];}
    for(const k of ["mode","year","base"])fields[k].value=c[k];
    for(const el of checks)el.checked=c.indicators.includes(el.value);
    temporal();
  }
  const matrix=(caption,head,rows)=>`<table><caption>${caption}</caption>
    <thead><tr>${head.map(v=>'<th scope="col">'+v+'</th>').join("")}</tr></thead>
    <tbody>${rows.map(row=>'<tr><th scope="row">'+h(row[0])+'</th>'+row.slice(1).map((v,i)=>'<td data-label="'+head[i+1]+'">'+v+'</td>').join("")+'</tr>').join("")}</tbody></table>`;
  function render(data){
    const {selection:c,tables,scenarios}=data;
    const bars=(v,max)=>v>=0 && Number.isFinite(v)&&max>0?'<meter aria-hidden="true" min="0" max="'+max+'" value="'+v+'"></meter>':"";
    const country=t("País","Country");
    results.innerHTML=tables.map(({indicator:i,rows,included,total,universe})=>{
      const max=Math.max(0,...rows.map(r=>r.result??0));
      const title=i.labels[+en]+" · "+i.labels[2+Number(en)]+" · "+c.year;
      const coverage=t("Resultados","Results")+" · "+included+"/"+total+" ("+fmt(100*included/total)+" %) · "+t("Datos elegibles","Eligible inputs")+" · "+(universe.join(", ")||"—");
      return matrix(title,[country,t("Original · base","Original · baseline"),modes[c.mode],t("Cobertura · edición","Coverage · edition")],rows.map(r=>[
        r.code,fmt(r.value)+(r.baseYear?" · "+r.baseYear+" → "+fmt(r.base):""),
        fmt(r.result)+(c.mode==="raw"||rows.some(v=>v.result<0)?"":bars(r.result,max)),
        reasons[r.reason||r.compatibility]+" · "+h(r.edition||"—")]))+
        '<p>'+coverage+'</p><small>'+h(i.source+" · "+i.license+" · "+i.method)+'</small>';
    }).join("")+
    '<p>'+t("Las barras usan una escala por indicador. Los cambios nominales incluyen precios y tipos de cambio. Los percentiles dependen de la selección válida.","Bars use a separate scale per indicator. Nominal changes include prices and exchange rates. Percentiles depend on the eligible selection.")+'</p>'+
    matrix(t("Radar de la ficha · 0–100","Profile radar · 0–100"),[country,t("Referencia","Reference"),t("Experimento","Experiment"),"Δ"],scenarios.map(s=>[s.code,fmt(s.reference),fmt(s.experiment),fmt(s.difference)]))+
    '<p>'+weightNames.map((n,i)=>n+" "+fmt(scenarios[0].shares[i]*100)+" %").join(" · ")+'</p>'+
    scenarios.map(s=>'<p>'+h(s.code)+" · "+t("Personal activo","Active personnel")+" · "+(s.activeYear||t("Sin año verificable","No verified year"))+" · "+
      (s.missing.length?t("Falta","Missing")+" "+s.missing.map(k=>weightNames[radar.components.findIndex(row=>row[0]===k)]).join(", "):"5/5")+'</p>').join("");
    status.textContent=t("Indicadores","Indicators")+" · "+tables.length+" · "+c.codes.join(", ")+" · "+modes[c.mode];
    tools.hidden=false;
  }
  let controller,data;
  const cache=new Map();
  signal.addEventListener("abort",()=>{controller?.abort();cache.clear();},{once:true});
  function invalidate(){
    controller?.abort();tools.hidden=true;results.replaceChildren();data=null;
    error.textContent="";status.textContent=t("Aplicá la selección.","Apply the selection.");
    form.querySelector("[aria-describedby]")?.removeAttribute("aria-describedby");
    temporal();
  }
  function fail(field,message){
    error.textContent=message;field.setAttribute("aria-describedby",error.id);field.focus();
  }
  async function apply(){
    invalidate();
    if(!form.reportValidity())return;
    const codes=fixed.map((_,i)=>fields["c"+i].value).filter(Boolean);
    const weights=fixed.map((_,i)=>fields["w"+i].valueAsNumber);
    const indicators=checks.filter(x=>x.checked).map(x=>x.value);
    if(!codes.length||new Set(codes).size!==codes.length)return fail(fields.c0,t("Elegí de uno a cinco países distintos.","Select one to five distinct countries."));
    if(!indicators.length)return fail(checks[0],t("Elegí algún indicador.","Select an indicator."));
    if(!weights.some(Boolean)){form.querySelector("details").open=true;return fail(fields.w0,t("La suma debe ser positiva.","The sum must be positive."));}
    const year=fields.year.valueAsNumber,mode=fields.mode.value,base=fields.base.disabled?2019:fields.base.valueAsNumber;
    if(!fields.base.disabled && base>=year)return fail(fields.base,t("La base debe ser anterior.","Baseline must be earlier."));
    const selection={kind:"analytics",version:1,codes,indicators,weights,year,base,mode};
    controller=new AbortController();
    const request=controller.signal;
    status.textContent=t("Consultando…","Loading…");
    const selected=catalog.filter(i=>indicators.includes(i.id));
    const groups=[...new Set(["profile",...selected.map(i=>i.group)])];
    for(const key of cache.keys())if(!codes.includes(key.split(":")[0]))cache.delete(key);
    const profiles=await Promise.all(codes.map(async code=>{
      const p={code};
      await Promise.all(groups.map(async group=>{
        const k=code+":"+group;
        const payload=cache.get(k)||await api.read(code,group,request);
        if(!payload||request.aborted)return;
        cache.set(k,payload);
        if(group==="profile"){
          p.scores=api.score(payload);p.activeYear=payload.military.activeYear??null;
        }else p[group]=group==="trade"?model.tradeSeries(payload,api.trade.tradeAsSeries):payload.series;
      }));
      return p;
    }));
    if(request.aborted || signal.aborted)return;
    data={schema:1,selection,notice:sourceNote,tables:selected.map(i=>model.table(i,profiles,selection)),
      scenarios:model.sensitivity(profiles,weights,radar)};
    render(data);
  }
  form.addEventListener("input",invalidate);
  form.addEventListener("submit",e=>{e.preventDefault();void apply();});
  root.addEventListener("click",event=>{
    const action=event.target.closest("[data-analysis]")?.dataset.analysis;
    if(action==="reset"){fill(defaults);void apply();return;}
    if(!data||!action)return;
    if(action==="save")return api.save(data.selection);
    if(action==="network")return api.network({codes:data.selection.codes});
    const csv=action==="csv";
    const content=csv?api.csv([["code","indicator","unit","year","original","baseYear","base","mode","result","status","source","edition","universe","selection","radar","notice"],
      ...data.tables.flatMap(({indicator:i,rows,universe})=>rows.map((r,j)=>[r.code,i.id,i.unit,r.year,r.value,r.baseYear,r.base,data.selection.mode,r.result,r.reason||r.compatibility,i.source,r.edition,universe.join(" "),JSON.stringify(data.selection),JSON.stringify(data.scenarios[j]),sourceNote]))]):JSON.stringify(data,null,2);
    const link=document.createElement("a");
    link.href=URL.createObjectURL(new Blob([csv?"\ufeff":"",content],{type:csv?"text/csv":"application/json"}));
    link.download="georisk-analytics-v1."+action;
    try{link.click();}finally{setTimeout(()=>URL.revokeObjectURL(link.href),1000);}
  },{signal});
  fill(initial.kind?initial:defaults);
  fields.c0.focus();
  void apply();
}
