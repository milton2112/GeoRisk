import assert from "node:assert/strict";
import fs from "node:fs";
import { generate, resources, evaluateAnswer } from "../../app-learning.js";
import { templates, candidates, sequence, lessonStore, shareLesson, importLesson } from "../../app-teacher-model.js";

const read = name=>JSON.parse(fs.readFileSync("data/"+name+".json","utf8"));
const data=Object.fromEntries(resources.map(path=>[path,read(path)]));
const index=read("countries_index");
const catalog=new Map(generate(index,data,"es").map(row=>[row.id,row]));
const plans=templates(es=>es);
assert.equal(plans.length,4);
for (const plan of plans) {
  assert.ok(plan.ids.every(key=>catalog.has(key)));
  assert.deepEqual(sequence(plan),plan.ids);
  const settings={...plan,shuffle:true,seed:"1986",notes:"privado"};
  const shared=shareLesson(settings);
  assert.ok(!shared.includes("privado") && !shared.includes("notes"));
  const imported=importLesson(shared,catalog,index);
  assert.notEqual(imported.id,plan.id);
  assert.deepEqual(sequence(imported),sequence(settings));
  assert.deepEqual(sequence(settings).sort(),[...plan.ids].sort());
  for (const invalid of [{minutes:0},{ids:[]},{ids:[plan.ids[0],plan.ids[0]]},{notes:"leak"},
    {ids:["not-known"]},{codes:["QQQ"]},{results:[true]},{level:"unknown"},{shuffle:"false"}]) {
    const value=JSON.parse(shared);
    Object.assign(value.lesson,invalid);
    assert.throws(()=>importLesson(JSON.stringify(value),catalog,index));
  }
  assert.throws(()=>importLesson(shared,new Map(),index));
  assert.throws(()=>importLesson(shared.replace('"version": 1','"version": 2'),catalog,index));
}
assert.throws(()=>importLesson(" ".repeat(400000),catalog,index));
assert.throws(()=>importLesson('{"__proto__":{}}',catalog,index));
assert.ok(evaluateAnswer(catalog.get("concept:gdp-pc"),["pc"]));
assert.ok(evaluateAnswer(catalog.get("regions:ARG:BRA:ESP:PRT"),["cross"]));
assert.ok(evaluateAnswer(catalog.get("state:gdr-foundation"),["german-democratic-republic"]));
assert.deepEqual(candidates({...plans[0],level:"3",ids:[]},catalog,index).map(i=>i.id),["regions:ARG:BRA:ESP:PRT"]);
let raw=null;
const create=()=>lessonStore(()=>raw,next=>{ raw=next; return true; });
const store=create();
assert.deepEqual(store.open(),[]);
store.save(plans);
assert.deepEqual(create().open(),plans);
assert.throws(()=>store.save([...plans,plans[0]]));
const next=create();
next.save(plans.slice(1));
assert.throws(()=>store.save(plans),/changed/);
const full=lessonStore(()=>raw,()=>false);
assert.throws(()=>full.save(plans),/storage/);
raw='{"version":99,"lessons":[]}';
assert.throws(()=>create().open());
console.log("Teacher library, templates, deterministic order, filters, privacy and validation OK");
