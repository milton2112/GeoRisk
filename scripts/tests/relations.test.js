import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { audit } from "../data-tools/relations.js";
import { query,indexRecords,percentage } from "../../app-relations.js";
import { validContext,publicContextFragment } from "../../app-research-store.js";

const {entities,records}=audit();
const map=new Map(entities.map(e=>[e.id,e]));
const index=indexRecords(map,records);
const profiles=JSON.parse(readFileSync("data/countries_full.json"));
const totals=JSON.parse(readFileSync("data/raw/indec-merchandise-arg-bra.json")).data.Total;
for(const [org,n] of Object.entries({EU:28,NATO:32,ASEAN:11,MERCOSUR:11})){
  assert.equal(query(index,[org],{type:"membership"}).length,n);
}
for(const [code,c] of Object.entries(profiles)){
  const o=c.politics.organizations?.find(o=>o.id==="EU");
  const m=query(index,[code],{type:"membership"}).find(r=>r.to==="EU");
  assert.equal(!!m,!!o);
  if(o){
    assert.equal(m.start,o.startOn);
    assert.equal(m.end,o.endOn||null);
    assert.equal(m.status,o.status==="historical"?"former":"member");
    assert.equal(m.asOf,o.verifiedOn);
  }
}
assert.equal(query(index,["GBR"],{year:2020,status:"former"}).length,1);
const shared=(...ids)=>query(index,ids,{type:"shared"}).map(r=>r.to);
assert.deepEqual(shared("FRA","DEU"),["EU","NATO"]);
assert.deepEqual(shared("DEU","GBR"),["NATO"]);
assert.deepEqual(shared("ARG","BRA","PRY","URY","BOL"),["MERCOSUR"]);
for(const ids of [["ARG","VEN"],["BRA","CHL"],["KOR","JPN"]]) assert.deepEqual(shared(...ids),[]);
for(const ids of [[],["ARG","ARG"],["XX"],["ARG","BRA","PRY","URY","BOL","CHL"]]) assert.throws(()=>query(index,ids));
const border=records.find(r=>r.type==="border");
assert.throws(()=>indexRecords(map,[border,{...border,from:border.to,to:border.from}]));
const member=records[0];
for(const change of [{to:"ZZZ"},{sources:[]},{sources:[{...member.sources[0],url:"javascript:void(0)"}]},
  {end:"1900"},{asOf:"2025-02-29"},{direction:"symmetric"},{status:"former"}]){
  assert.throws(()=>indexRecords(map,[{...member,...change}]));
}
const flows=query(index,["ARG","BRA"],{type:"trade"});
assert.equal(flows.length,4);
for(const n of flows){
  assert.equal(n.reporter,"ARG");
  assert.equal(n.from,n.flow==="exports"?"ARG":"BRA");
  const d={...n,value:totals[n.year][n.flow]};
  const s=records.find(r=>r.type==="share" && r.inputs.includes(n.id));
  assert.equal(s.value,percentage(n,d));
  assert.equal(s.denominator,d.value);
  for(const invalid of [{unit:"USD"},{source:"other"},{value:0},{value:null},{year:2023},{scope:"all"},{reporter:"BRA"}]){
    assert.equal(percentage(n,{...d,...invalid}),null);
  }
}
const c={kind:"network",version:1,codes:["ARG","BRA"],type:"trade",year:2024,status:""};
assert.ok(validContext(c));
for(const bad of [{version:2},{codes:[]},{codes:["ARG","ARG"]},{year:0},{type:"invented"},{notes:"private"}]){
  assert.ok(!validContext({...c,...bad}));
}
assert.equal(publicContextFragment(c,"base",["base"]),null);
console.log("Relations OK",entities.length,records.length);
