import { readFileSync } from "node:fs";
import { bounded, digest } from "./inspect.js";
import { buildAtlasEvents,validHistoryCatalogue,validHistoryEntity } from "../../app-history-atlas.js";
import assert from "node:assert/strict";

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
const names=new Map(),entities=[];
for(const e of catalogue.entities){
  const d=await history(e.id);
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
console.log(JSON.stringify(summary,null,2));
