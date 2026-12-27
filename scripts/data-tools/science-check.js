import {readFile} from "node:fs/promises";
import {createReadStream} from "node:fs";
import csv from "csv-parser";
import {isDeepStrictEqual as equal} from "node:util";
import {generate,resources} from "../../app-learning.js";
import {check,digest,parseApi,bounded,url} from "./inspect.js";
const load=async path=>JSON.parse(await readFile(path+".json","utf8"));
const bytes=await bounded(".cache/wdi-nQ2a77/snapshot.json");
const receipt=JSON.parse(await bounded(".cache/wdi-nQ2a77/receipt.json"));
check(receipt.url===url && receipt.sha256===digest(bytes) &&
  receipt.sha256==="4722ddbeec8b643bd8dc066ddc560aa2d9ab835edf16b5fcde0890801a3053cb","wrong snapshot");
const {points,updated,sourceId,unitsExplicit}=parseApi(bytes);
check(updated==="2026-12-16" && points.length===88 && points.filter(x=>x.value===null).length===2,"wrong panel");
const index=await load("data/countries_index");
const data=Object.fromEntries(await Promise.all(resources.map(async p=>[p,await load("data/"+p)])));
const simulated=structuredClone(data);
for(const code of ["ARG","BRA"]) for (const item of simulated["countries/series/"+code].series) {
  // Simulate the panel only. Keep observations outside its time range.
  const current=new Map(item.points);
  for(const p of points.filter(p=>p.code===code && p.dataset===item.indicator)){
    if(p.value===null) current.delete(p.year);
    else current.set(p.year,p.value);
  }
  item.points=[...current].sort((a,b)=>a[0]-b[0]);
  item.updated=updated;
}
const impact=[];
for (const language of ["es","en"]) {
  const original=generate(index,data,language), next=generate(index,simulated,language);
  check(original.length===38 && equal(original.map(x=>x.id),next.map(x=>x.id)),"catalog drift");
  original.forEach((activity,i)=>{
    const changed=Object.keys(activity).filter(k=>!equal(activity[k],next[i][k]));
    if(changed.length) impact.push({language,id:activity.id,changed,previous:activity.explanation,proposed:next[i].explanation});
    check(equal(activity.answer,next[i].answer)&&equal(activity.options,next[i].options),"saved answer or options changed");
  });
}
const radar=await load(".cache/cycle9c/radar");
const military=await load("data/raw/military");
const years=new Map();
for await (const row of createReadStream("data/raw/gdp_per_capita.csv").pipe(csv({skipLines:4}))){
  for(let year=2025;year>=1960;year--){
    if(!row[year]) continue;
    const value=Number(row[year].replaceAll(",",""));
    if(Number.isFinite(value)){years.set(row["Country Code"],{year,value});break;}
  }
}
for(const row of radar.rows){
  const [active]=row.observations.militaryPressure;
  const [,gdp]=row.observations.economicStress;
  if(active.availability==="usable"){
    const raw=military[row.code];
    check(raw?.active===active.value && (raw.activeYear??null)===active.year,"military lineage");
    active.origin="data/raw/military.json";
    active.referenceStatus=active.date?"dated-field":"undated-field";
  }
  const selected=years.get(row.code);
  if(selected && selected.value===gdp.value && gdp.availability==="usable"){
    gdp.derivedReference={...selected,source:"data/raw/gdp_per_capita.csv",method:"parseIndicatorCsv / pickLatestNumericValue 2025..1960"};
  }
  row.temporalReview=Object.values(row.observations).flat().filter(x=>!x.absence && !x.year && !x.derivedReference).map(x=>x.indicator);
}
const summary={
  military:radar.rows.filter(x=>x.scores.militaryPressure!==null).length,
  missingYear:radar.rows.filter(x=>x.observations.militaryPressure[0].referenceStatus==="undated-field").length,
  completeWithTemporalGaps:radar.rows.filter(x=>x.scores.risk!==null && x.temporalReview.length).length,
  gdpYears:Object.fromEntries(Object.entries(Object.groupBy(radar.rows.map(r=>r.observations.economicStress[1].derivedReference).filter(Boolean),x=>x.year)).map(([year,group])=>[year,group.length])),
  excluded:radar.rows.filter(x=>x.scores.economicStress===null).map(x=>({code:x.code,issues:x.observations.economicStress.filter(o=>o.absence).map(o=>[o.indicator,o.absence])}))
};
check(summary.military===33 && summary.missingYear===32 && radar.complete===32 && radar.usable.economicStress===166 &&
  radar.missingByField["economy.inflation"]["estimate-excluded"]===16 && radar.missingByField["military.active"].missing===150,"radar baseline");
console.log(JSON.stringify({receipt,updated,sourceId,unitsExplicit,impact,summary,radar}));
