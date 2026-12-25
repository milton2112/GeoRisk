import {createLocalStore, decode, strict, text, list, unique, id, parseLibrary} from "./app-research-store.js";
import {validHistoryCatalogue} from "./app-history-atlas.js";
import {indicators,isCountrySeries} from "./app-country-series.js";
import {compareSeries} from "./app-series-compare.js";
import {reportSeries} from "./app-research-report.js";
import {sequence} from "./app-teacher-model.js";
import {generate} from "./app-learning.js";

export const key="geo-risk-materials";
export const kinds=["guide","route","workbook","dossier"];
export const sections=["intro","goals","concepts","geo","history","data","activities","reflection","summary","sources"];
export const limits={title:100,goals:800,intro:1200,concepts:1200,reflection:800,summary:800,guidance:1000,notes:1200};
export const empty=language=>({
  uid:crypto.randomUUID(),language,kind:"guide",area:"geo",level:"1",minutes:45,
  ...Object.fromEntries(Object.keys(limits).map(k=>[k,""])),
  lesson:"",lessonStamp:"",sections:[...sections],refs:[]
});
const privateFields=["uid","lesson","lessonStamp","notes"];
const publicFields=["language","kind","area","level","minutes",...Object.keys(limits).filter(k=>k!=="notes"),"sections","refs"];
const signature=v=>typeof v==="string" && /^[0-9a-f]{8}$/.test(v);
function valid(m) {
  return strict(m,[...publicFields,...privateFields]) && id(m.uid) &&
    (m.lesson?id(m.lesson)&&signature(m.lessonStamp):m.lesson===""&&m.lessonStamp==="") &&
    kinds.includes(m.kind) && ["geo","history","economy","politics","mixed"].includes(m.area) &&
    ["1","2","3"].includes(m.level) && ["es","en"].includes(m.language) &&
    Number.isInteger(m.minutes) && m.minutes>=1 && m.minutes<=480 &&
    Object.entries(limits).every(([k,n])=>text(m[k],n,["title","goals"].includes(k))) &&
    list(m.sections,sections.length,k=>sections.includes(k)) && unique(m.sections,k=>k) && m.sections.length &&
    list(m.refs,36,r=>strict(r,["key","stamp"]) && text(r.key,165,true) &&
      /^(activity|event|country|series|org):[A-Za-z0-9.:-]+$/.test(r.key) && signature(r.stamp)) &&
    unique(m.refs,r=>r.key) && m.refs.length && m.refs.filter(r=>r.key.startsWith("activity:")).length<=20 &&
    (m.kind!=="route" || (m.sections.includes("history") && m.refs.some(r=>r.key.startsWith("event:"))));
}
export function library(read,write) {
  return createLocalStore(read,write,raw=>{
    if(raw===null) return [];
    const data=decode(raw);
    if(!strict(data,["version","materials"]) || data.version!==1 || !list(data.materials,12,valid) ||
      !unique(data.materials,m=>m.uid)) throw Error("library");
    return data.materials;
  },materials=>({version:1,materials}));
}
export function share(m) {
  if(!valid(m)) throw Error("invalid");
  return JSON.stringify({version:1,kind:"georisk-material",material:Object.fromEntries(publicFields.map(k=>[k,m[k]]))},null,2);
}
export function unpack(raw,resources) {
  const data=decode(raw);
  if(!strict(data,["version","kind","material"]) || data.kind!=="georisk-material" ||
    data.version!==1 || !strict(data.material,publicFields)) throw Error("invalid");
  const m={...empty(data.material.language),...data.material};
  if(!valid(m)) throw Error("invalid");
  if(m.refs.some(r=>!resources.has(r.key))) throw Error("missing");
  return m;
}

// A change hint for local references, never an authenticity or security check.
function stamp(value) {
  let n=2166136261;
  for(const c of JSON.stringify(value)) n=Math.imul(n^c.codePointAt(0),16777619);
  return (n>>>0).toString(16).padStart(8,"0");
}
export const lessonStamp=({notes,...lesson})=>stamp(lesson);
export function researchKeys(raw,resources) {
  const supported=new Map([["country","country"],["territory","country"],["event","event"],["indicator","series"]]);
  return [...new Set(parseLibrary(raw).projects.flatMap(p=>p.collections.flatMap(c=>c.references
    .map(r=>supported.get(r.kind)+":"+r.id).filter(k=>resources.has(k)))))];
}
export function catalogue({data,index,catalog,language},lang) {
  const resources=new Map();
  const add=(key,label,value,identity=value)=>resources.set(key,{key,label,value,stamp:stamp(identity)});
  const items=lang===language?[...catalog.values()]:generate(index,data,lang);
  for(const item of items) add("activity:"+item.id,item.prompt,item);
  for(const [code,c] of Object.entries(index)) {
    const row={code,name:c.name,region:c.continent,capital:c.general?.capital?.name??null};
    add("country:"+code,c.name+" · "+code,row);
  }
  const atlas=data["history/catalog"];
  if(validHistoryCatalogue(atlas)) {
    for(const event of atlas.events) {
      if(!["point","interval","process"].includes(event.date.kind) || event.provisional || event.pending ||
        event.uncertain || event.contradictory || event.date.start.approximate || event.date.end?.approximate) continue;
      const links=event.sources.map(k=>atlas.sources[k]);
      if(!links.every(s=>s.url.startsWith("https://"))) continue;
      const entities=event.entities.map(k=>atlas.entities.find(e=>e.id===k).name[lang]);
      add("event:"+event.id,event.title[lang],{...event,links,entities});
    }
  }
  for(const code of ["ESP","GBR"]) {
    const org=data["countries/"+code]?.politics?.organizations?.find(o=>o.id==="EU");
    if(org && resources.has("activity:EU:"+code+":"+org.verifiedOn))
      add("org:"+code,"UE / EU · "+code,{code,start:org.startOn,end:org.endOn||null,date:org.verifiedOn,url:org.source});
  }
  const codes=["ARG","BRA"];
  const series=new Map();
  for(const code of codes) {
    const entry=data["countries/series/"+code];
    if(isCountrySeries(entry,code) && !entry.provisional && !entry.uncertain && !entry.contradictory)
      series.set(code,entry.series.filter(s=>!s.provisional && !s.uncertain && !s.contradictory && s.unit===undefined));
  }
  const config={codes,sections:["statistics"],indicators:Object.keys(indicators),first:2015,last:2023};
  for(const group of reportSeries(config,[],{series,compareSeries,indicators},lang)) {
    if(!group.codes.every((_,i)=>group.rows.some(r=>r.comparison[i]!==null))) continue;
    add("series:"+group.values[0][2],group.title+" · ARG / BRA",group);
  }
  return resources;
}
export function reference(resources,key) {
  return {key,stamp:resources.get(key)?.stamp||"00000000"};
}
export function fromLesson(lesson,resources,language) {
  return {...empty(language),title:lesson.title,intro:lesson.description,goals:lesson.goals,
    minutes:lesson.minutes,level:lesson.level||"1",area:lesson.area||"mixed",
    lesson:lesson.id,lessonStamp:lessonStamp(lesson),
    refs:[...lesson.codes.map(c=>"country:"+c),...sequence(lesson).map(k=>"activity:"+k)].map(k=>reference(resources,k))};
}
export function templates(api,resources) {
  const {t,language,data}=api;
  const plans=[];
  function plan(kind,area,level,title,goals,reflection,keys,extra={}) {
    plans.push({...empty(language),kind,area,level,title,goals,reflection,
      refs:keys.map(k=>reference(resources,k)),...extra});
  }
  plan("guide","geo","1",t("Capitales y territorios","Capitals and territories"),
    t("Distinguir país, capital y continente.","Distinguish countries, capitals and continents."),
    t("Señalá los países en un mapa político y describí dos contrastes.","Locate the countries on a political map and describe two contrasts."),
    ["country:ARG","country:BRA","country:ESP","country:PRT","activity:locate:PRT","activity:regions:ARG:BRA:ESP:PRT"],
    {concepts:t("Una capital es una ciudad. Un país puede incluir muchas ciudades.","A capital is a city. A country may include many cities.")});
  const atlas=data["history/catalog"];
  if(validHistoryCatalogue(atlas)) for(const route of atlas.routes) {
    const tasks={"argentine-independence":["date:tucuman-declaration"],"german-reunification":["state:gdr-foundation","date:volkskammer-election"]};
    if(!Object.hasOwn(tasks,route.id)) continue;
    plan("route","history","2",route.title[language],
      t("Diferenciar fechas puntuales de intervalos y procesos.","Distinguish points in time from intervals and processes."),
      t("¿Qué cambia entre la primera y la última parada? Citá dos fuentes.","What changes between the first and last stops? Cite two sources."),
      [...route.events.map(k=>"event:"+k),...tasks[route.id].map(k=>"activity:"+k)]);
  }
  plan("workbook","economy","2",t("Dos economías en perspectiva","Two economies in perspective"),
    t("Comparar PIB por habitante y leer el saldo de mercancías.","Compare GDP per capita and interpret the merchandise balance."),
    t("Describí un cambio en el gráfico y justificá tu lectura con dos valores de la tabla.","Describe a change in the graph and support it with two table values."),
    ["series:NY.GDP.PCAP.CD","activity:compare:NY.GDP.PCAP.CD:ARG:BRA:2023","activity:balance:ARG:2023"],
    {guidance:t("Comprobar año, unidad y país. Pedir evidencia para cada conclusión.","Check year, unit and country. Ask for evidence for each conclusion.")});
  plan("dossier","politics","2",t("Integración europea","European integration"),
    t("Comparar membresías vigentes e históricas.","Compare current and former membership."),
    t("¿Qué se pierde si se ignora la fecha de referencia?","What is lost if the reference date is ignored?"),
    ["country:ESP","country:GBR","org:ESP","org:GBR","activity:EU:ESP:2026-12-06","activity:EU:GBR:2026-12-06","activity:radar:coverage"]);
  return plans;
}
