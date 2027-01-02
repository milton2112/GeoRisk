import { readFileSync } from "node:fs";
import { bounded, digest } from "./inspect.js";
import { buildAtlasEvents,validHistoryCatalogue,validHistoryEntity } from "../../app-history-atlas.js";
import assert from "node:assert/strict";
import * as atlas from "../../app-history-atlas.js";
import {compile} from "../../app-evolution.js";

const hashes={};
async function history(id){
  const bytes=await bounded("data/history/"+id+".json");
  hashes[id]=digest(bytes);
  return JSON.parse(bytes);
}
const catalogue=await history("catalog");
assert(validHistoryCatalogue(catalogue));
const timeline=JSON.parse(readFileSync("data/timeline_index.json"));
const events=buildAtlasEvents(timeline,catalogue.events);
const names=new Map(),entities=[],details=new Map();
for(const e of catalogue.entities){
  const d=await history(e.id);
  details.set(e.id,d);
  assert(validHistoryEntity(d,e.id,catalogue));
  for(const name of [...Object.values(e.name),...e.aliases]){
    const key=name.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();
    if(!names.has(key))names.set(key,new Set());
    names.get(key).add(e.id);
  }
  entities.push({id:e.id,type:e.type,period:d.period,aliases:e.aliases,links:d.successors,geography:d.territories,occupations:d.occupations,sources:d.sources});
}
const count=f=>timeline.filter(f).length;
const summary={hashes,entities,ambiguous:[...names].filter(([,s])=>s.size>1).map(([k,s])=>[k,[...s]]),
  routes:catalogue.routes.map(r=>r.id),sources:Object.keys(catalogue.sources),curated:catalogue.events.length,
  linkedLegacy:catalogue.events.filter(e=>e.legacy).length,timeline:timeline.length,combined:events.length,
  unknown:events.filter(e=>e.year===null).length,conflictRows:count(r=>r.type==="conflicto"),
  preCommonEra:count(r=>r.year<0),geometry:0,
  incomplete:catalogue.events.filter(e=>!e.date.start?.day).map(e=>e.id)};
if(process.argv.includes("--evolution")){
  const model=compile(atlas,catalogue,details,await history("evolution"),JSON.parse(readFileSync("data/countries_index.json")));
  summary.extended={
    entities:[...model.entities.values()].map(e=>({id:e.id,region:e.region,period:e.period,sourceCount:e.sources.length,
      transitions:model.links.filter(l=>l.from===e.id||l.to===e.id).length,events:e.timeline.length})),
    events:[...model.events.values()].map(e=>({id:e.id,date:e.date,sources:e.sources})),
    processes:model.processes.size,transitions:model.links.length,sources:Object.keys(model.sources).length,
    territorial:model.territories.size,withoutGeometry:[...model.territories.values()].filter(t=>t.geometry===null).length,
    provisional:[...model.territories.values()].filter(t=>t.review!=="documented").length,warnings:model.warnings};
}
if(process.argv.includes("--maps")){
  const index=await history("maps/index");
  const {records,...series}=index;
  summary.maps={series,records,unrepresented:summary.extended?.entities.filter(e=>!records.some(r=>r.subject===e.id)).map(e=>e.id),
    rejected:["GDR 1960: West Berlin","Namibia 1960: retrospective name","CShapes: NC","OHM: per-object rights"],
    comparisons:records.flatMap((a,i)=>records.slice(i+1).map(b=>({a:a.id,b:b.id,
      scope:a.subject===b.subject&&a.year!==b.year?"visual":"documentary"})))};
}
console.log(JSON.stringify(summary,null,2));
