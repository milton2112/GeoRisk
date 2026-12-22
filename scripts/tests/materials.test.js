import assert from "node:assert/strict";
import fs from "node:fs";
import {generate,resources} from "../../app-learning.js";
import {templates as lessons} from "../../app-teacher-model.js";
import {catalogue,library,share,unpack,templates,fromLesson,lessonStamp,researchKeys} from "../../app-materials-model.js";
const read=k=>JSON.parse(fs.readFileSync("data/"+k+".json","utf8"));
const data=Object.fromEntries(resources.map(k=>[k,read(k)]));
const index=read("countries_index");
const build=(language,data)=>({t:(es,en)=>language==="es"?es:en,language,index,data,
  catalog:new Map(generate(index,data,language).map(a=>[a.id,a]))});
const api=build("es",data);
const all=catalogue(api,"es");
const plans=templates(api,all);
const english=build("en",data);
const others=templates(english,catalogue(english,"en"));
assert.equal(plans.length,5);
assert.equal(api.catalog.size,38);
for(const [i,plan] of plans.entries()) {
  const keys=p=>p.refs.map(r=>r.key);
  assert.deepEqual(keys(plan),keys(others[i]));
  assert.ok(keys(plan).every(k=>all.has(k)));
  const copy=unpack(share(plan),all);
  assert.notEqual(copy.uid,plan.uid);
  assert.deepEqual(copy.refs,plan.refs);
  for(const ref of plan.refs) assert.equal(ref.stamp,catalogue(english,"es").get(ref.key).stamp);
}
for(const id of ["tucuman-declaration","volkskammer-election"]) {
  const q=api.catalog.get("date:"+id);
  const d=data["history/catalog"].events.find(event=>event.id===id).date.start;
  assert.equal(q.options[q.answer[0]],[d.year,d.month,d.day].map(n=>String(n).padStart(2,"0")).join("-"));
}
const lesson={...lessons(api.t)[0],notes:"PRIVATE"};
const m=fromLesson(lesson,all,"es");
assert.equal(m.notes,"");
assert.equal(lessonStamp({...lesson,notes:"other"}),m.lessonStamp);
assert.notEqual(lessonStamp({...lesson,title:"other"}),m.lessonStamp);
m.notes="PRIVATE";
const raw=share(m);
for(const term of ["PRIVATE",lesson.id,m.uid,"results"]) assert.ok(!raw.includes(term));
assert.throws(()=>unpack(raw,new Map()));
assert.throws(()=>unpack(" ".repeat(400000),all));
assert.throws(()=>unpack('{"__proto__":{}}',all));
for(const invalid of [{notes:"x"},{uid:"x"},{sections:["intro","intro"]},{refs:[]},{minutes:0},
  {kind:"route"},{language:"x"},{refs:[...m.refs,m.refs[0]]},{refs:[{key:"country:QQQ",stamp:"ffffffff"}]}]) {
  const x=JSON.parse(raw); Object.assign(x.material,invalid);
  assert.throws(()=>unpack(JSON.stringify(x),all));
}
assert.throws(()=>unpack(raw.replace('"version": 1','"version": 9'),all));
assert.deepEqual(researchKeys(null,all),[]);
const altered=structuredClone(data);
altered["history/catalog"].events[1].provisional=true;
altered["countries/series/ARG"].series[0].unit="EUR";
const next=catalogue(build("es",altered),"es");
assert.ok(!next.has("event:may-revolution") && !next.has("series:SP.POP.TOTL"));
assert.ok(!next.has("activity:date:tucuman-declaration"));
assert.ok(!catalogue(build("es",{}),"es").has("event:assembly-1813"));
let value=null;
const open=()=>library(()=>value,v=>{value=v;return true;});
const store=open();
store.save(plans);
assert.deepEqual(open().open(),plans);
assert.throws(()=>store.save([...plans,plans[0]]));
assert.throws(()=>store.save(Array.from({length:13},()=>({...m,uid:crypto.randomUUID()}))));
assert.throws(()=>library(()=>value,()=>false).save([m]));
value='{"version":2}';
assert.throws(()=>store.save([m]),/changed/);
assert.throws(()=>open().open());
console.log("Materials model OK");
