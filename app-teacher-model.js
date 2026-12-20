import { createLocalStore, decode, strict, list, unique, text, id, isCode } from "./app-research-store.js";

export const storageKey = "geo-risk-lessons";
export const formats = ["theme","mixed","diagnostic","review","exit"];
export const types = ["choice","map","comparison","order","boolean","table"];
export const areas = ["geo","history","economy","politics"];
export const maxActivities = 20;
const defaults = () => ({
  id:"", title:"", description:"", goals:"", notes:"", minutes:45,
  area:"",level:"",type:"",codes:[],regions:[],ids:[],format:"mixed",
  shuffle:false,seed:"GeoRisk",immediate:false,explain:true,sources:true
});

export const blank = () => ({...defaults(),id:crypto.randomUUID()});
const fields = Object.keys(defaults());
const distinct = (values,max,valid) => list(values,max,valid) && unique(values,value=>value);
function validate(lesson) {
  if (!strict(lesson,fields) || !id(lesson.id) || !text(lesson.title,100,true) ||
      !text(lesson.description,800) || !text(lesson.goals,800,true) || !text(lesson.notes,2000) ||
      !Number.isInteger(lesson.minutes) || lesson.minutes<1 || lesson.minutes>480 ||
      !["",...areas].includes(lesson.area) || !["","1","2","3"].includes(lesson.level) ||
      !["",...types].includes(lesson.type) || !formats.includes(lesson.format) ||
      !text(lesson.seed,64,lesson.shuffle) ||
      ![lesson.shuffle,lesson.immediate,lesson.explain,lesson.sources].every(value=>typeof value==="boolean") ||
      !distinct(lesson.codes,12,isCode) ||
      !distinct(lesson.regions,8,region=>text(region,40,true)) ||
      !distinct(lesson.ids,maxActivities,key=>text(key,140,true) && /^[a-zA-Z0-9.:-]+$/.test(key)) ||
      !lesson.ids.length) throw Error("invalid");
  return lesson;
}

export function lessonStore(read,write) {
  return createLocalStore(read,write,raw=>{
    if (raw===null) return [];
    const data=decode(raw);
    if (!strict(data,["version","lessons"]) || data.version!==1 ||
        !list(data.lessons,20,validate)) throw Error("invalid");
    // The library uses lesson IDs rather than object identity.
    if (!unique(data.lessons,l=>l.id)) throw Error("duplicate");
    return data.lessons;
  },lessons=>({version:1,lessons}));
}

export function shareLesson(lesson) {
  const {notes,...publicFields}=validate(lesson);
  return JSON.stringify({version:1,kind:"georisk-lesson",lesson:publicFields},null,2);
}
export function importLesson(raw,catalog,index) {
  const data=decode(raw);
  if (!strict(data,["version","kind","lesson"]) || data.version!==1 || data.kind!=="georisk-lesson" ||
      !strict(data.lesson,fields.filter(key=>key!=="notes"))) throw Error("invalid");
  const lesson=validate({...data.lesson,notes:""});
  const regions=new Set(Object.values(index).map(country=>country.continent));
  if (lesson.codes.some(code=>!Object.hasOwn(index,code)) || lesson.regions.some(region=>!regions.has(region)) ||
      lesson.ids.some(key=>!catalog.has(key))) throw Error("missing");
  return {...lesson,id:crypto.randomUUID()};
}

export function sequence(lesson) {
  const ids=lesson.ids.slice();
  if (lesson.shuffle) {
    let state=1;
    for (const char of lesson.seed) state=(Math.imul(state,31)+char.codePointAt(0))>>>0;
    for (let i=ids.length-1;i>0;i--) {
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const j=Math.floor((state/4294967296)*(i+1));
      [ids[i],ids[j]]=[ids[j],ids[i]];
    }
  }
  return ids;
}

export function candidates(lesson,catalog,index) {
  return [...catalog.values()].filter(item=>
    !lesson.ids.includes(item.id) && (!lesson.area || item.area===lesson.area) &&
    (!lesson.level || String(item.level)===lesson.level) && (!lesson.type || item.type===lesson.type) &&
    (!lesson.codes.length || item.codes.some(code=>lesson.codes.includes(code))) &&
    (!lesson.regions.length || item.codes.some(code=>lesson.regions.includes(index[code]?.continent))));
}

export function templates(t) {
  return [
    ["geo",t("Geografía política y territorial","Political and territorial geography"),
      t("Ubicar países y relacionar capitales de dos continentes.","Locate countries and connect capitals across two continents."),
      ["ARG","BRA","ESP","PRT"],["capital:ARG","locate:PRT","regions:ARG:BRA:ESP:PRT"]],
    ["history",t("Historia y transformaciones políticas","History and political change"),
      t("Relacionar la formación de Estados con su cronología.","Connect state formation to a timeline."),
      ["DEU"],["event:czechoslovak-foundation:gdr-foundation:berlin-wall-opening","state:gdr-foundation","order:berlin-wall-opening:volkskammer-election:czechoslovak-dissolution"]],
    ["economy",t("Economía comparada","Comparative economics"),
      t("Distinguir magnitudes por habitante y leer un saldo comercial.","Distinguish per capita indicators and interpret a trade balance."),
      ["ARG","BRA"],["concept:gdp-pc","compare:NY.GDP.PCAP.CD:ARG:BRA:2023","balance:ARG:2023"]],
    ["politics",t("Organizaciones internacionales y geopolítica","International organisations and geopolitics"),
      t("Distinguir membresías por fecha y reconocer límites de cobertura.","Distinguish dated memberships and recognise coverage limits."),
      ["ESP","GBR"],["EU:ESP:2026-12-06","EU:GBR:2026-12-06","radar:coverage"]]
  ].map(([area,title,goals,codes,ids])=>({...blank(),area,title,goals,codes,ids,format:"theme"}));
}
