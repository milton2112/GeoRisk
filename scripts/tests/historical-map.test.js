import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {digest} from "../data-tools/inspect.js";
import {experiment} from "../data-tools/map-experiment.js";
import {inspectGeometry} from "../../app-history-geometry.js";
import {coverage,comparable,restore} from "../../app-historical-map.js";
import {validContext} from "../../app-research-store.js";
const ring=(x,y,s)=>[[x,y],[x+s,y],[x+s,y+s],[x,y+s],[x,y]];
const shell=ring(0,0,10),hole=ring(1,1,6).reverse();
const multi=(...coordinates)=>({type:"MultiPolygon",coordinates});
const valid=multi([shell,hole],[ring(2,2,1)],[ring(12,12,1)]);
assert.deepEqual(inspectGeometry(valid),{components:3,holes:1,bbox:[0,0,13,13],vertices:20});
assert.deepEqual(experiment(valid,.01).geometry,valid);
for(const g of [multi(),multi([]),multi([shell],[shell]),multi([shell],[ring(3,3,1)]),
  multi([shell,ring(12,12,1).reverse()]),multi([shell,hole,ring(2,2,1).reverse()]),
  multi([hole]),multi([ring(0,84,2)]),multi([ring(179,0,2)]),multi([ring(NaN,0,3)]),
  multi([ring(0,0,0)]),multi([shell.slice(1)]),multi([[[0,0],[2,3],[0,2],[4,0],[0,0]]]),
  multi([[[-179,0],[179,0],[179,1],[-179,0]]]),multi([Array(1201).fill([0,0])])])assert.throws(()=>inspectGeometry(g));
const raw=id=>readFileSync("data/history/maps/"+id+".json");
const index=JSON.parse(raw("index")),{records}=index;
assert.ok(readFileSync("app-historical-map.js","utf8").includes(digest(raw("index"))));
assert.equal(new Set(records.map(r=>r.id)).size,5);
for(const r of records){
  const f=JSON.parse(raw(r.id));
  assert.equal(f.properties.sha256,r.raw);
  assert.equal(f.properties.license,"GPL-3.0");
  assert.equal(f.properties.year,r.year);
  assert.equal(f.id,r.id);
  assert.equal(digest(raw(r.id)),r.hash);
  assert.deepEqual(experiment(f.geometry,0).drift,0);
  assert.ok(experiment(f.geometry,.005).max<=.005);
}
const [a,b]=records,meta={...index,method:"compiled",uncertainty:"unknown"};
assert.ok(comparable({...meta,...a},{...meta,...b}));
for(const k of ["type","edition","source","subject","method","resolution","uncertainty","precision","crs","lod"])
  assert.ok(!comparable({...meta,...a},{...meta,...b,[k]:"changed"}));
assert.deepEqual(coverage(records,["czechoslovakia"],[1930,1960]),[a,b]);
assert.equal(coverage(records,[],[1994,1994]).length,3);
for(const y of [1929,1945,1993,1995])assert.equal(coverage(records,[],[y,y]).length,0);
assert.equal(coverage(records,["untag"],null).length,0);
const ref=r=>({entity:r.subject,map:r.id,year:r.year,hash:r.hash});
const ctx={kind:"cartography",version:1,source:"historical-basemaps",edition:index.edition,type:index.type,
  active:"a",warning:"annual-only",a:ref(a),b:ref(b)};
const check=c=>restore(index,c,new Set([a.subject]));
assert.ok(validContext(ctx));assert.equal(check(ctx),"");
assert.equal(check({...ctx,version:2}),"version");
assert.equal(check({...ctx,edition:"0".repeat(40)}),"edition");
assert.equal(check({...ctx,a:ref(b),b:{...ref(a),map:"gone"}}),"missing");
assert.ok(!validContext({...ctx,a:{...ctx.a,map:"../file"}}));
assert.ok(!validContext({...ctx,geometry:valid}));
console.log("Historical map topology, temporal coverage, provenance and references OK");
