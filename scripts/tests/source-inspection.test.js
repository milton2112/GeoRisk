import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { pilot, entity } from "../data-tools/catalog.js";
import { acquire, compare, describe, digest, observation, parseApi, url, workspace } from "../data-tools/inspect.js";

const profiles=new Set(["ARG","PRI","TWN","CS-KM","-99","ATA"]);
const history=new Set(["german-democratic-republic"]);
for (const [key,type] of Object.entries({ARG:"iso3",PRI:"territory",TWN:"disputed","CS-KM":"local-disputed",
  "-99":"local-disputed",WLD:"aggregate",EUU:"aggregate",XKX:"unmapped",ATA:"non-comparable",
  "german-democratic-republic":"historical"})) assert.equal(entity(key,profiles,history),type);
const rows=[];
const points=[];
const dates={};
for (const country of ["ARG","BRA"]) {
  const data=JSON.parse(await readFile("data/countries/series/"+country+".json"));
  for (const {indicator,updated,points:values} of data.series) {
    dates[indicator]=updated;
    for (const [year,value] of values.filter(([y])=>y>=2021 && y<=2023)) {
      const spec=pilot.find(x=>x.code===indicator);
      points.push(observation(indicator,country,year,value));
      rows.push({indicator:{id:indicator,value:spec.label},countryiso3code:country,country:{id:country.slice(0,2)},
        value,date:String(year),unit:"",obs_status:""});
    }
  }
}
const data=describe(points,dates);
const format=(items,meta={})=>Buffer.from(JSON.stringify([{pages:1,page:1,sourceid:"2",
  lastupdated:dates["SP.POP.TOTL"],total:items.length,...meta},items]));
const bytes=format(rows);
assert.deepEqual(parseApi(bytes).points,points);
assert.equal(compare(data,data).state,"unchanged");
assert.equal(compare(data,{...data,points:points.slice(1)}).totals.removed,1);
assert.equal(compare({...data,points:points.slice(1)},data).totals.added,1);
const gap=compare(data,{...data,points:points.filter((_,i)=>i!==1)});
assert.equal(gap.coverage[0].after.gaps[0].count,1);
assert.equal(compare(data,{...data,points:[{...points[0],value:0},...points.slice(1)]}).totals.revised,1);
assert.equal(compare(data,{...data,points:[{...points[0],value:null},...points.slice(1)]}).totals.removed,1);
assert.equal(compare(data,{...data,points:[{...points[0],status:"E"},...points.slice(1)]}).totals.status,1);
for (const field of ["unit","schema","license","method"]) {
  const next=structuredClone(data);
  next.meta[pilot[0].code][field]=null;
  assert.equal(compare(data,next).validation,"blocked-for-review");
}
assert.throws(()=>parseApi(format(rows,{pages:2})));
assert.throws(()=>parseApi(format(rows,{sourceid:4})));
assert.throws(()=>parseApi(format(rows,{lastupdated:"2024-02-30"})));
assert.throws(()=>parseApi(format([...rows,rows[0]])),/duplicate/);
assert.throws(()=>parseApi(format(rows.slice(3))),/incomplete-coverage/);
for (const patch of [{countryiso3code:"WLD"},{date:"1900"},{unit:"EUR"},{date:"2023.5"},
  {indicator:{id:"SP.POP.TOTL",value:"<script>"}},{value:-1},{value:"=1+1"},{obs_status:"<svg>"}]) {
  assert.throws(()=>parseApi(format([{...rows[0],...patch},...rows.slice(1)])));
}
assert.throws(()=>parseApi(Buffer.alloc(1024*1024+1)),/oversized/);
assert.throws(()=>parseApi(Buffer.from("not json")));
for(const status of [302,404,429,503]) await assert.rejects(acquire(async()=>new Response(null,{status})));
await assert.rejects(acquire(async()=>new Response("HTML")));
await assert.rejects(acquire(async()=>new Response(Buffer.alloc(1048577),{headers:{"Content-Type":"application/json"}})));
const received=await acquire(async(target,options)=>{
  assert.equal(target,url);
  assert.equal(new URL(target).origin,"https://api.worldbank.org");
  assert.equal(options.redirect,"error");
  assert.ok(options.signal);
  return new Response(bytes,{headers:{"Content-Type":"application/json"}});
});
assert.equal(digest(received),digest(bytes));
await assert.rejects(workspace("../data"));
const bad=spawnSync(process.execPath,["scripts/data-tools/audit.js","replay","../data"],{encoding:"utf8"});
assert.notEqual(bad.status,0);
assert.match(bad.stderr,/usage/);
console.log("WDI inspection OK · bounded acquisition, real profile values, metadata, identities and negative cases");
