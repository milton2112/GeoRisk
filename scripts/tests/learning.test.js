import assert from "node:assert/strict";
import fs from "node:fs";
import { generate, resources } from "../../app-learning.js";
import { choose, empty, parseProgress, statistics } from "../../app-learning-progress.js";

const read = path => JSON.parse(fs.readFileSync("data/"+path+".json","utf8"));
const index = read("countries_index");
const data = Object.fromEntries(resources.map(path=>[path,read(path)]));
const start = performance.now();
const items = generate(index,data,"es");
const elapsed = performance.now()-start;
const english = generate(index,data,"en");
assert.deepEqual(items,generate(index,data,"es"));
assert.equal(new Set(items.map(row=>row.id)).size,items.length);
assert.equal(new Set(items.map(row=>row.type)).size,6);
assert.equal(new Set(items.map(row=>row.area)).size,4);
for (const [i,row] of items.entries()) {
  const other = english[i];
  assert.equal(row.id,other.id);
  assert.deepEqual(row.answer,other.answer);
  assert.notEqual(row.prompt,other.prompt);
  for (const item of [row,other]) {
    assert.ok(item.explanation && item.prompt && item.sources.length);
    assert.ok(item.codes.every(code=>index[code]));
    assert.ok(item.requires.every(path=>path==="countries_index" || data[path]));
    assert.ok(item.sources.every(([label,url])=>label && (url.startsWith("https://") || fs.existsSync(url))));
    assert.ok(item.answer.every(key=>Object.hasOwn(item.options,key)));
    assert.equal(new Set(Object.values(item.options)).size,Object.keys(item.options).length);
  }
}
const byId = id=>items.find(row=>row.id.startsWith(id));
assert.deepEqual(byId("EU:GBR").answer,["no"]);
assert.deepEqual(byId("EU:ESP").answer,["yes"]);
assert.deepEqual(byId("balance:ARG:2023").answer,["negative"]);
assert.deepEqual(byId("compare:SP.POP").answer,["BRA"]);
assert.ok(byId("order:czechoslovak").entities.includes("czechoslovakia"));
assert.ok(!items.some(row=>/assembly-1813|reunification|vinh|syria/i.test(row.id)));
for (const mutate of [
  (a,b)=>{ a.points=b.points; }, a=>{ a.points=[]; }, a=>{ a.points=[[2023,null]]; },
  a=>{ a.unit="EUR"; }, a=>{ a.provisional=true; }, a=>{ a.points=[[2022,1]]; }
]) {
  const altered=structuredClone(data);
  mutate(altered["countries/series/ARG"].series[0],altered["countries/series/BRA"].series[0]);
  assert.ok(!generate(index,altered,"en").some(item=>item.indicator==="SP.POP.TOTL"));
}
const uncertain=structuredClone(data);
uncertain["history/catalog"].events[0].date.start.approximate=true;
assert.ok(!generate(index,uncertain,"es").some(i=>i.id.includes("treaty-paris")));
const progress=empty();
const ids=choose(items,new Map(),{mode:"theme",topic:"capital",count:3});
progress.active={mode:"theme",date:1,ids,answers:[false,true],feedback:true};
assert.deepEqual(parseProgress(JSON.stringify(progress)),progress);
assert.deepEqual(choose(items,statistics(progress),{mode:"review",count:5}),[ids[0]]);
for (const bad of ["{", '{"version":2}',JSON.stringify({...progress,active:{...progress.active,answers:[1]}})]) {
  assert.throws(()=>parseProgress(bad));
}
console.log({elapsed,coverage:Object.fromEntries(["geo","history","economy","politics"].map(area=>
  [area,[1,2,3].map(level=>items.filter(item=>item.area===area && item.level===level).length)]))});
