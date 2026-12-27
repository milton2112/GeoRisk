// Rebuild the 9B review from the original checkout and its isolated replay.
import {readFileSync} from "node:fs";
import {execFileSync} from "node:child_process";
import {check} from "./inspect.js";
const revision="d4b595a581d1877b537d59808541353e76038278";
const base=JSON.parse(readFileSync(".cache/cycle9c/before.json"));
check(base.revision===revision && base.outputHash==="6921deadfa91cc432f3fe8610ff9fa80c5632a51d285cde13709ac63fa52af66" &&
  !base.comparison.unexpected.length,"wrong baseline");
const load=file=>JSON.parse(readFileSync("data/"+file+".json"));
const old=JSON.parse(execFileSync("git",["show",revision+":data/countries_full.json"],{maxBuffer:20*1024*1024}));
const current=load("countries_full"), raw=load("raw/conflicts");
const shards=new Map(load("conflicts/details_index").conflicts.map(x=>[x.name,x.path]));
const normalized=s=>s.normalize("NFC").replace(/\s+/g," ").trim();
const counts=items=>Object.fromEntries(Object.entries(Object.groupBy(items,v=>v)).map(([k,v])=>[k,v.length]));
const rows=base.files.find(f=>f.file==="countries_full.json").changes.filter(c=>c.field.endsWith(".cause")).map(c=>{
  const {country,conflict,field,before,after}=c;
  const list=field.includes(".military.")?"military.conflicts":"conflicts";
  const find=country=> (list==="conflicts"?country:country.military).conflicts.filter(x=>x.name===conflict);
  const prior=find(old[country]),now=find(current[country]);
  check(prior.length===1 && prior[0].cause===before && now.length===1,"ambiguous occurrence");
  const item=now[0], source=raw[country]?.filter(x=>x.name===conflict) || [];
  const template=/^(Acción militar de |Confrontación )/.test(before);
  const category=normalized(before)===normalized(after)?"representation":
    item.cause!==before?"sourced-context":!template?"specific-at-risk":
    /^(Acción militar de )/.test(before)&&after.startsWith("Acción militar de ")?"template-context":"template-type";
  const path=shards.get(conflict);
  const cause=path?JSON.parse(readFileSync(path)).cause:null;
  return {country,conflict,field,id:field.slice(0,-6),language:"es",layer:list,
    rawExactMatches:source.length,original:source.length===1?source[0].cause??null:null,
    curated:before,reconstructed:after,current:item.cause,category,
    rule:category==="sourced-context"?"normalizeVisibleValue":"describeConflictCause / keepSpecificText + overrides",
    hierarchySources:item.hierarchySources??[],sectionSources:item.sources??[],
    sharedDyadicId:item.dyadicConflictId??null,publicDetail:path??null,
    publicText:!cause?"unconfirmed":cause===item.cause?"current":cause===after?"replay":"other",
    impact:category==="sourced-context"?"detail-updated":"no public edit",
    editorial:template?"generic-context-not-evidence":"check attribution, translation and motive"};
});
check(rows.length===622,"scope");
const chronology=[];
for(const [code,profile] of Object.entries(current)) for(const item of profile.conflicts){
  const {name,startYear:first,endYear:last,datePrecision:precision}=item;
  const provisional=["Batalla de Vinh","Operación Batalla por la Restauración de la Dignidad"].includes(name);
  const status=!Number.isInteger(first)?"unknown":item.ongoing?"open":
    Number.isInteger(last)&&last!==first?"interval":"year";
  // Review hints only. Preserve verbatim notes, including dual calendars.
  const flag=/discrepan entre|difieren sobre el d[ií]a|indica el 18/i.test(precision||"")?"review-dispute":
    /aproxim|primeros d[ií]as|hacia |circa /i.test(precision||"")?"review-approximation":null;
  chronology.push({code,name,first,last,precision,provisional,status,flag});
}
console.log(JSON.stringify({revision,occurrences:rows.length,names:new Set(rows.map(r=>r.conflict)).size,
  categories:counts(rows.map(x=>x.category)),visibility:counts(rows.map(x=>x.publicText)),
  dates:counts(chronology.map(x=>x.status)),flags:counts(chronology.map(x=>x.flag||"none")),
  unknownNames:new Set(chronology.filter(x=>x.status==="unknown").map(x=>x.name)).size,rows,chronology}));
