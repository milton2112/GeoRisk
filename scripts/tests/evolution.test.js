import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import * as atlas from "../../app-history-atlas.js";
import {compile,orderLinks,validTime,overlaps,select,rows,snapshot,geometryMetadata} from "../../app-evolution.js";
import {validContext} from "../../app-research-store.js";
const read=k=>JSON.parse(readFileSync("data/"+k+".json"));
const base=read("history/catalog"),countries=read("countries_index"),add=read("history/evolution");
const details=new Map(base.entities.map(e=>[e.id,read("history/"+e.id)]));
const build=(change=()=>{})=>{
  const input=structuredClone(add);change(input);
  return compile(atlas,base,details,input,countries);
};
const m=build();
assert.equal(m.entities.size,6);
assert.equal(m.events.size,14);
assert.ok(geometryMetadata(null,atlas,m.sources));
assert.ok(!geometryMetadata({id:"modern",source:"un-untaet"},atlas,m.sources));
assert.throws(()=>build(a=>a.events[0].alternatives=[{source:"absent"}]));
assert.throws(()=>build(a=>a.transitions[2].date.start.day=30));
assert.throws(()=>build(a=>a.entities[0].denominations=[{name:"ISO",usage:"official"}]));
assert.ok(build(a=>a.territories[0].alternatives=[{date:{kind:"unknown"},interpretation:{es:"A",en:"A"},
  reason:{es:"B",en:"B"},source:"un-untaet",review:"provisional"}]).territories.get("east-timor").alternatives.length);
assert.deepEqual(m.warnings,[]);
assert.equal(m.terms.get("ceskoslovensko").size,1);
assert.equal(build(a=>a.entities.forEach(e=>e.aliases.push("shared"))).terms.get("shared").size,2);
for(const edit of [
  a=>a.entities.push(a.entities[0]),a=>a.events[0].entities.push("missing"),
  a=>a.events[0].date.start.year=0,a=>a.territories[0].geometry="TLS",
  a=>a.territories[0].kind="state",a=>a.territories[0].source="none",
  a=>a.transitions[0].date.start.year=1880,a=>a.transitions.pop(),
  a=>a.sources["un-untaet"].url="javascript:alert(1)",a=>a.sources["un-untaet"].license="",
  a=>a.processes[0].events.push("orphan")
])assert.throws(()=>build(edit));
assert.equal(build(a=>a.events[0].date.start.year=1880).warnings.length,1);
for(const d of [{kind:"open",end:{year:-1}},{kind:"unknown"},{kind:"point",start:{year:-57,approximate:true}},
  {kind:"disputed",start:{year:1990},end:{year:1991}}])assert.ok(validTime(d,atlas));
for(const d of [{kind:"open"},{kind:"point",start:{year:0}},{kind:"point",start:{year:1900,month:2,day:29}},
  {kind:"interval",start:{year:10},end:{year:-1}},{kind:"point",calendar:"julian",start:{year:1582}}])assert.ok(!validTime(d,atlas));
assert.ok(overlaps({kind:"unknown"},[1900,2000]));
assert.ok(!overlaps({kind:"open",end:{year:-1}},[1,100]));
const cycle=[{from:"a",to:"b",kind:"legal"},{from:"b",to:"a",kind:"legal"}];
assert.throws(()=>orderLinks(cycle));cycle[1].kind="administration";orderLinks(cycle);
const selection={kind:"evolution",version:1,ids:[],query:"DDR",unit:"year",start:1990,end:null,category:"",target:""};
assert.ok(validContext(selection));
for(const extra of [{version:2},{target:"javascript:x"},{ids:["a","a"]},{start:0},{notes:"x"},{unit:"range",end:1900}])assert.ok(!validContext({...selection,...extra}));
const view=select(m,selection,[1990,1990],k=>countries[k].name);
assert.equal(view.links.length,1);assert.equal(view.links[0].kind,"accession");
assert.equal(view.events.length,2);
assert.ok(view.territories.every(r=>r.geometry===null));
assert.deepEqual(m.links.filter(l=>l.kind==="legal").map(l=>l.to),["CZE","SVK"]);
assert.ok(!m.links.some(l=>l.to==="TLS"||l.to==="NAM"));
assert.equal(m.events.get("treaty-paris-1783").stage,"signature");
assert.equal(m.events.get("tucuman-declaration").stage,"declaration");
assert.ok(rows(snapshot(m,view,selection)).some(row=>row[1]==="german-accession"));
console.log("Evolution model OK",m.entities.size,m.events.size,m.processes.size,m.links.length,m.territories.size);
