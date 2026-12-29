// Version 1. WDI observations are read from selected profiles only.
export function registry(series,trade) {
  const dimensions=["demography","economy","economy","social","trade","trade","trade","trade"];
  const total=["Intercambio de mercancías","Merchandise turnover","US$ corrientes","current US$"];
  return Object.entries({...series,...trade,"MERCH.TOTAL":total}).map(([id,labels],i)=>({
    id,labels,dimension:dimensions[i],group:i<4?"series":"trade",
    definition:["resident population","nominal output","nominal output per person","life expectancy at birth",
      "merchandise exports","merchandise imports","net merchandise exports","gross two-way merchandise flows"][i],
    comparability:"same indicator, definition, reporting economy scope and year; check source edition",
    quality:"published aggregates may include estimates",direction:"descriptive",
    source:i<4?"World Development Indicators":"WTO via World Development Indicators",
    unit:labels[3],period:"annual",currency:labels[3].includes("US$")?"USD":null,
    method:i===6?"exports − imports":i===7?"exports + imports":id,
    kind:i>=6?"derived":"published",license:"CC BY 4.0",
    geography:"reporting economy",population:i===2?"resident per capita":"aggregate indicator",
    inputs:i>=6?Object.keys(trade).slice(0,2):[id],
    modes:["raw","delta","percentile",...(i===6?[]:["change","annual","base100"])]
  }));
}
export function tradeSeries(payload,convert) {
  const points=payload.rows.filter(([,x,m])=>Number.isFinite(x)&&Number.isFinite(m)).map(([y,x,m])=>[y,x+m]);
  return [...convert(payload),{indicator:"MERCH.TOTAL",points,updated:[...new Set(payload.updated.filter(Boolean))].join(" / ")}];
}
export function compatibility(a,b){
  if(!a || !b || !Number.isFinite(a.value) || !Number.isFinite(b.value))return "unknown";
  for(const k of ["id","unit","currency","method","source","year","geography","population"]){
    if(k==="currency" && (a[k]===undefined || b[k]===undefined))return "unknown";
    if(k!=="currency" && (!a[k] || !b[k]))return "unknown";
    if(a[k]!==b[k])return "incompatible";
  }
  if(!a.edition || !b.edition)return "unknown";
  return a.edition===b.edition?"compatible":"warning";
}
export function transform(mode,x,base,universe=[]){
  if(!Number.isFinite(x))return null;
  if(mode==="raw")return x;
  if(mode==="percentile"){
    if(universe.length<3 || !universe.every(Number.isFinite) || !universe.includes(x) || new Set(universe).size<2)return null;
    const below=universe.filter(v=>v<x).length;
    const tied=universe.filter(v=>v===x).length;
    return 100*(below+(tied-1)/2)/(universe.length-1);
  }
  if(!Number.isFinite(base))return null;
  if(mode!=="delta" && base<=0)return null;
  const result=mode==="delta"?x-base:mode==="base100"?100*x/base:
    ["annual","change"].includes(mode)?100*(x-base)/base:null;
  return Number.isFinite(result)?result:null;
}
export function table(indicator,profiles,config){
  const {year,mode}=config,baseYear=mode==="annual"?year-1:config.base;
  const temporal=["delta","change","annual","base100"].includes(mode);
  const rows=profiles.map(p=>{
    const s=p[indicator.group]?.find(x=>x.indicator===indicator.id);
    const at=y=>s?.points.find(pt=>pt[0]===y)?.[1]??null;
    const value=at(year),base=temporal?at(baseYear):null;
    let reason=!p[indicator.group]?"resource":!s?"missing":value===null?"year":!s.updated?"unverified":
      !indicator.modes.includes(mode)?"incompatible":temporal && baseYear>=year?"period":
      temporal && base===null?"baseline":temporal && mode!=="delta" && base<=0?"denominator":"";
    return {code:p.code,year,value,baseYear:temporal?baseYear:null,base,edition:s?.updated||null,reason};
  });
  const eligible=rows.filter(r=>!r.reason);
  const universe=eligible.map(r=>r.value);
  for(const row of rows){
    const meta=r=>({...indicator,...r});
    row.compatibility=row.reason==="incompatible"?"incompatible":row.reason?"unknown":
      compatibility(meta(eligible[0]),meta(row));
    if(!row.reason && eligible.some(r=>r.edition!==row.edition))row.compatibility="warning";
    row.result=row.reason?null:transform(mode,row.value,row.base,universe);
    if(!row.reason && row.result===null)row.reason="sample";
  }
  return {indicator,mode,year,universe:eligible.map(r=>r.code),included:rows.filter(r=>r.result!==null).length,total:rows.length,rows};
}
export function sensitivity(profiles,weights,radar){
  return profiles.map(({code,scores,activeYear})=>{
    const scenario=radar.evaluateRadarScenario(weights,scores);
    if(!scenario)throw Error("Invalid weights");
    const reference=scores?.risk??null;
    const experiment=reference===null?null:scenario.result;
    return {code,activeYear,components:scores??null,shares:scenario.shares,reference,experiment,
      missing:radar.components.filter(([k])=>!Number.isFinite(scores?.[k])).map(([key])=>key),
      difference:experiment===null?null:experiment-reference};
  });
}
