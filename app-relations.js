// Local evidence only. "asOf" is a snapshot, never an inferred accession date.
export const schema = 1;
export const types = {
  membership:["Membresía","Membership"], diplomacy:["Diplomacia","Diplomacy"],
  agreement:["Firma de instrumento","Instrument signature"], trade:["Comercio de bienes","Goods trade"],
  border:["Frontera terrestre","Land border"], history:["Referencia del atlas","Atlas reference"],
  conflict:["Participación histórica","Historical participation"], regional:["Cooperación regional","Regional cooperation"],
  security:["Cooperación en defensa","Defence cooperation"], transition:["Transición histórica","Historical transition"],
  shared:["Institución compartida","Shared institution"], share:["Participación comercial","Trade share"]
};
export const states = {
  member:["Miembro","Member"], associate:["Asociado","Associate"], observer:["Observador","Observer"],
  candidate:["Candidato","Candidate"], invited:["Invitado","Invited"], suspended:["Suspendido","Suspended"],
  former:["Antiguo miembro","Former member"], recorded:["Hecho histórico","Historical record"],
  provisional:["Provisional","Provisional"], estimated:["Estimado","Estimated"], unknown:["Vigencia desconocida","Current status unknown"]
};
const checked = "2026-12-27";
const eu = "2026-12-06";
const institutional = {
  EU:["Unión Europea · UE","European Union · EU","union"],
  NATO:["Organización del Tratado del Atlántico Norte · OTAN","North Atlantic Treaty Organization · NATO","alliance"],
  ASEAN:["Asociación de Naciones del Sudeste Asiático · ASEAN","Association of Southeast Asian Nations · ASEAN","organization"],
  MERCOSUR:["Mercado Común del Sur · Mercosur","Southern Common Market · Mercosur","bloc"],
  asuncion:["Tratado de Asunción","Treaty of Asunción","treaty"],
  "ataque-a-pearl-harbor-xqqgi":["Ataque a Pearl Harbor","Attack on Pearl Harbor","conflict"]
};
const reference = (label,url,edition,license=null) => ({label,url,edition,license});
const sources = {
  EU:reference("European Union · EU enlargement","https://european-union.europa.eu/principles-countries-history/eu-enlargement_en",eu),
  exit:reference("European Union · History since 2020","https://european-union.europa.eu/principles-countries-history/history-eu/2020-today_en",eu),
  NATO:reference("NATO · Member countries","https://nato.int/en/about-us/organization/nato-member-countries",checked),
  ASEAN:reference("ASEAN · Member States","https://asean.org/",checked),
  MERCOSUR:reference("Mercosur · Países","https://www.mercosur.int/acerca-del-mercosur/paises",checked),
  asuncion:reference("Argentina · Día del MERCOSUR","https://www.argentina.gob.ar/noticias/26-de-marzo-dia-del-mercosur-0","1991-03-26"),
  elysee:reference("Élysée · Signature du traité de l’Élysée","https://www.elysee.fr/charles-de-gaulle/1963/01/22/signature-du-traite-de-lelysee-22-janvier-1963","1963-01-22"),
  canada:reference("Global Affairs Canada · Canada–United States relations","https://www.international.gc.ca/country-pays/us-eu/relations.aspx?lang=eng",checked),
  pearl:reference("US Naval History and Heritage Command · Pearl Harbor","https://www.history.navy.mil/pearlharbor","1941-12-07")
};
const date = d => [d.year, d.month, d.day].filter(Boolean).map(n=>String(n).padStart(2,"0")).join("-");
function validDate(s) {
  if (s === null) return true;
  if (typeof s !== "string" || !/^[1-9]\d{3}(-\d\d-\d\d)?$/.test(s)) return false;
  const iso = s.length === 4 ? s+"-01-01" : s;
  return Number.isFinite(Date.parse(iso)) && new Date(iso).toISOString().startsWith(iso);
}
export function percentage(n,d) {
  return n && d && n.unit===d.unit && n.unit==="thousands of current USD" &&
    ["flow","year","reporter","scope","source"].every(k=>n[k] && n[k]===d[k]) &&
    ["exports","imports"].includes(n.flow) && Number.isSafeInteger(n.value) &&
    Number.isSafeInteger(d.value) && n.value>=0 && d.value>=n.value && d.value>0 ? 100*n.value/d.value : null;
}
export function indexRecords(entities,records) {
  const byEntity = new Map(), ids = new Set();
  for(const r of records) {
    const pair = [r.from,r.to];
    if(r.direction==="symmetric") pair.sort();
    const key = [r.type,...pair,r.subtype,r.start].join(":");
    if(ids.has(key) || key!==r.id || !pair.every(k=>entities.has(k)) || r.from===r.to ||
      !Object.hasOwn(types,r.type) || !Object.hasOwn(states,r.status) ||
      !["directed","symmetric","multilateral"].includes(r.direction) ||
      ![r.start,r.end,r.asOf].every(validDate) || (r.end && (!r.start || r.end<r.start)) ||
      !r.sources?.length || !r.sources.every(s=>{
        if(!s?.label || !s.edition || !/^https:\/\//.test(s.url)) return false;
        const url=new URL(s.url);
        return !url.username && !url.password;
      }) ||
      (r.type==="membership" && (r.direction!=="directed" || entities.get(r.from).kind!=="profile" ||
        !["union","bloc","alliance","organization"].includes(entities.get(r.to).kind) ||
        (r.status==="former" && !r.end) || (r.status==="member" && (!r.asOf || r.end)))) ||
      (r.type==="trade" && (r.unit!=="thousands of current USD" || !Number.isSafeInteger(r.value) || r.value<0)) ||
      (r.type==="share" && (r.unit!=="%" || !(r.denominator>0) || !(r.value>=0 && r.value<=100))) ||
      (r.value!=null && (!Number.isFinite(r.value) || !r.unit))) throw Error("Invalid relation: "+key);
    ids.add(key);
    for(const id of pair) {
      if(!byEntity.has(id)) byEntity.set(id,[]);
      byEntity.get(id).push(r);
    }
  }
  return {entities,records,byEntity};
}
export function buildNetwork(countries,atlas,evidence,trade,region=()=>"") {
  const entities = new Map();
  function entity(id,es,en,kind,aliases=[]) {
    if(!/^[a-zA-Z0-9_-]+$/.test(id) || entities.has(id)) throw Error("Entity collision");
    entities.set(id,{id,es,en,kind,aliases});
  }
  const display = new Intl.DisplayNames(["en"],{type:"region"});
  for(const [id,c] of Object.entries(countries)) {
    const alias=c.name;
    const iso=region(id);
    const en=c.nameEn||(/^[A-Z]{2}$/.test(iso) && display.of(iso))||alias;
    entity(id,alias,en,"profile",[...new Set([alias,en,id])]);
    entities.get(id).recognition=["CS-KM","-99","TWN","PSE","ESH"].includes(id)?"contested":"not-assessed";
  }
  for(const [id,row] of Object.entries(institutional)) entity(id,...row);
  const rows=[];
  function add(type,from,to,subtype,status,start,refs,extra={}) {
    const direction=extra.direction || "directed";
    const pair=direction==="symmetric"?[from,to].sort():[from,to];
    rows.push({id:[type,...pair,subtype,start].join(":"),from,to,type,subtype,direction,status,start,
      end:null,asOf:null,method:"document",sources:refs,...extra});
  }
  function members(org,ids,start,status="member"){
    for(const id of ids.split(" ")) add("membership",id,org,"institution",status,start,[sources[org]],{asOf:sources[org].edition});
  }
  // Projection checked against each dated country record in relations.test.js.
  members("EU","BEL DNK FRA DEU GRC IRL ITA LUX NLD PRT ESP","1993-11-01");
  members("EU","AUT FIN SWE","1995-01-01");
  members("EU","CYP CZE EST HUN LVA LTU MLT POL SVK SVN","2004-05-01");
  members("EU","BGR ROU","2007-01-01");
  members("EU","HRV","2013-07-01");
  add("membership","GBR","EU","institution","former","1993-11-01",[sources.EU,sources.exit],{end:"2020-01-31",asOf:eu});
  for(const [year,ids] of Object.entries({
    1949:"BEL CAN DNK FRA ISL ITA LUX NLD NOR PRT GBR USA",1952:"GRC TUR",1955:"DEU",1982:"ESP",
    1999:"CZE HUN POL",2004:"BGR EST LVA LTU ROU SVK SVN",2009:"ALB HRV",2017:"MNE",2020:"MKD",2023:"FIN",2024:"SWE"
  })) members("NATO",ids,year);
  for(const [day,ids] of Object.entries({
    "1967-08-08":"IDN MYS PHL SGP THA","1984-01-07":"BRN","1995-07-28":"VNM",
    "1997-07-23":"LAO MMR","1999-04-30":"KHM","2025-10-26":"TLS"
  })) members("ASEAN",ids,day);
  members("MERCOSUR","ARG BRA PRY URY BOL",null);
  members("MERCOSUR","VEN",null,"suspended");
  members("MERCOSUR","CHL COL ECU PAN PER",null,"associate");
  for(const id of ["ARG","BRA","PRY","URY"]) add("agreement",id,"asuncion","signature","recorded","1991-03-26",[sources.asuncion],{direction:"multilateral"});
  for(const [kind,day,es,en,,,label,url] of evidence) {
    if(kind==="trade") continue; // use the actual flows instead of counting the report
    add(kind==="agreements"?"agreement":"regional","ARG","BRA",kind==="agreements"?"signature":"declaration","recorded",day,[reference(label,url,day)],{direction:"symmetric",title:{es,en}});
  }
  add("agreement","DEU","FRA","signature","recorded","1963-01-22",[sources.elysee],{direction:"symmetric",title:{es:"Tratado del Elíseo",en:"Élysée Treaty"}});
  add("border","CAN","USA","land","unknown",null,[sources.canada],{direction:"symmetric",asOf:checked});
  for(const id of ["JPN","USA"]) add("conflict",id,"ataque-a-pearl-harbor-xqqgi",id==="JPN"?"attacker":"attacked","recorded","1941-12-07",[sources.pearl]);
  if(atlas) {
    const ref = id=>reference(atlas.sources[id].label,atlas.sources[id].url,"GeoRisk 2.2.0");
    for(const e of atlas.entities) entity(e.id,e.name.es,e.name.en,"historical",e.aliases);
    for(const e of atlas.events){
      entity(e.id,e.title.es,e.title.en,"event");
      for(const id of [...e.countries,...e.entities]) add("history",id,e.id,"context","recorded",date(e.date.start),e.sources.map(ref),{end:e.date.end?date(e.date.end):null});
    }
    add("transition","german-democratic-republic","DEU","accession","recorded","1990-10-03",[ref("un-treaties")]);
    for(const id of ["CZE","SVK"]) add("transition","czechoslovakia",id,"succession","recorded","1993-01-01",[ref("un-succession")]);
  }
  if(trade){
    if(trade.reporter!=="ARG" || trade.partner!=="BRA" || trade.currency!=="USD" || trade.unit!=="thousands of current USD" ||
      trade.scope!=="merchandise excluding free zones" || trade.exportsValuation!=="FOB" || trade.importsValuation!=="CIF" ||
      trade.url!=="https://biblioteca.indec.gob.ar/bases/minde/indec_informa_02_26.pdf#page=39") throw Error("Incompatible trade series");
    const totals={2024:[79703207,60775572],2025:[87076965,75791119]};
    const refs=[reference(trade.source,trade.url,"2026-02",trade.license)];
    for(const row of trade.rows) for(const [i,flow] of ["exports","imports"].entries()){
      const [from,to]=i?["BRA","ARG"]:["ARG","BRA"];
      const meta={year:row.year,unit:trade.unit,reporter:trade.reporter,partner:trade.partner,scope:trade.scope,valuation:i?"CIF":"FOB",source:trade.source,flow};
      const value=row[flow], start=String(row.year);
      if(!Number.isSafeInteger(value)||value<0) throw Error("Invalid flow");
      add("trade",from,to,flow,row.states[i],start,refs,{...meta,value});
      const denominator=totals[row.year]?.[i];
      const pct=percentage({...meta,value},{...meta,value:denominator});
      if(pct!==null) {
        if(Math.abs(row[i?"importShare":"exportShare"]-pct)>1e-8) throw Error("Inconsistent share");
        add("share",from,to,flow,row.states[i],start,refs,{...meta,unit:"%",value:pct,method:"100*n/d",numerator:value,denominator,baseUnit:trade.unit,inputs:[rows.at(-1).id]});
      }
    }
  }
  return indexRecords(entities,rows);
}
export function query(index,ids,{type="",status="",year=null}={}){
  if(ids.length<1 || ids.length>5 || new Set(ids).size!==ids.length || ids.some(id=>!index.entities.has(id))) throw Error("Invalid selection");
  // A single adjacency list already contains each edge once.
  const all=ids.length===1 ? index.byEntity.get(ids[0])||[] : [...new Set(ids.flatMap(id=>index.byEntity.get(id)||[]))];
  const shared=[];
  if(ids.length>1){
    const groups=new Map();
    for(const r of all) if(r.type==="membership" && r.status==="member" && ids.includes(r.from)){
      if(!groups.has(r.to)) groups.set(r.to,[]);
      groups.get(r.to).push(r);
    }
    for(const [org,rows] of groups) if(rows.length===ids.length && rows.every(r=>r.asOf===rows[0].asOf)){
      shared.push({id:["shared",...ids.slice().sort(),org].join(":"),from:ids.join("+"),to:org,type:"shared",subtype:"intersection",
        direction:"multilateral",status:"member",asOf:rows[0].asOf,start:null,end:null,method:"intersection",inputs:rows.map(r=>r.id),sources:rows[0].sources});
    }
  }
  return (shared.length ? shared.concat(all) : all).filter(r=>{
    if(type && r.type!==type || status && r.status!==status) return false;
    if(!year) return true;
    const inYear=d=>d && Number(d.slice(0,4))===year;
    if(r.type==="membership" || r.type==="shared" || !r.start) return inYear(r.start)||inYear(r.end)||inYear(r.asOf);
    return Number(r.start.slice(0,4))<=year && year<=Number((r.end||r.start).slice(0,4));
  });
}
