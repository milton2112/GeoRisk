import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate,resources} from '../app-learning.js';
import {lessonStore,templates as lessons,sequence} from '../app-teacher-model.js';
import {catalogue,library,templates} from '../app-materials-model.js';
import {createResearchStore,newProject} from '../app-research-store.js';
import {compareSeries,lineSeriesPaths} from '../app-series-compare.js';

globalThis.window={};
await import('../app-compare-ui.js');
const read=name=>JSON.parse(readFileSync('data/'+name+'.json','utf8'));
const index=read('countries_index');
const data=Object.fromEntries(resources.map(key=>[key,read(key)]));
const activities=()=>generate(index,data,'es');
const catalog=new Map(activities().map(a=>[a.id,a]));
const api={index,data,catalog,language:'es',t:es=>es};
const plans=lessons(api.t);
const guides=templates(api,catalogue(api,'es'));
const measurements={};
function measure(key,fn) {
  measurements[key]=Array.from({length:10},()=>{
    const start=performance.now();
    for(let i=0;i<10;i++) fn();
    return (performance.now()-start)/10;
  });
}
const outputs={};
for(const [name,factory,count,make] of [
  ['research',createResearchStore,20,i=>newProject([], 'Caso '+i)],
  ['lessons',lessonStore,20,i=>({...plans[i%plans.length],id:crypto.randomUUID()})],
  ['materials',library,12,i=>({...guides[i%guides.length],uid:crypto.randomUUID()})]
]) {
  let raw=null;
  const store=factory(()=>raw,value=>{raw=value;return true;});
  const items=Array.from({length:count},(_,i)=>make(i));
  store.save(items);
  measure(name+'Open',store.open);
  measure(name+'Save',()=>store.save(items));
  assert.throws(()=>store.save([...items,make(count)]));
  assert.equal((name==='research'?store.open().projects:store.open()).length,count);
  outputs[name]={count,bytes:Buffer.byteLength(raw)};
}
measure('activities',activities);
measure('lessonsSequence',()=>plans.map(sequence));
measure('guides',()=>templates(api,catalogue(api,'es')));
const codes=['USA','GBR','FRA','ARG','BRA'];
const entries=codes.map(code=>read('countries/series/'+code).series.find(s=>s.indicator==='SP.POP.TOTL'));
for(const mode of ['level','annual','cumulative','index','gap']){
  const compare=()=>compareSeries(entries,{first:1960,last:2025,base:2000,mode});
  measure(mode,compare);
  const {rows}=compare();
  measure(mode+'Paths',()=>lineSeriesPaths(rows,5));
  const cells=rows.flatMap(r=>codes.map((code,i)=>[code,r.year,r.observed[i],r.comparison[i]]));
  measure(mode+'CsvCells',()=>window.GeoRiskCompareUI.serializeComparisonCsv(cells));
}
console.log(JSON.stringify({outputs,measurements}));
