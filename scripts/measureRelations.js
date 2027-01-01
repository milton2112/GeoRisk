// Isolated microbenchmark. Never imported into the application.
import assert from "node:assert/strict";
import {audit} from "./data-tools/relations.js";
import {indexRecords,query} from "../app-relations.js";
const {entities,records}=audit();
const map=new Map(entities.map(e=>[e.id,e]));
const samples=7;
for(const copies of [1,80]){
  const rows=copies===1?records:Array.from({length:copies},(_,i)=>records.map(r=>({
    ...r,id:r.id.replace(":"+r.subtype+":",":"+r.subtype+i+":"),subtype:r.subtype+i
  }))).flat();
  const series={};
  function measure(key,n,fn){
    const start=performance.now();
    for(let j=0;j<n;j++)fn();
    (series[key]??=[]).push((performance.now()-start)/n);
  }
  let idx;
  for(let i=0;i<samples;i++){
    measure("build",1,()=>{idx=indexRecords(map,rows);});
    for(const id of ["ARG","NATO","czechoslovakia"]){
      const linear=()=>rows.filter(r=>r.from===id||r.to===id);
      const indexed=()=>query(idx,[id]);
      assert.deepEqual(indexed(),linear());
      for(const name of i%2?["indexed","linear"]:["linear","indexed"]){
        measure(name+id,100,name==="indexed"?indexed:linear);
      }
    }
    measure("fiveWithFilters",100,()=>query(idx,["FRA","DEU","ESP","GBR","ITA"],{type:"membership",status:"member",year:1993}));
  }
  for(const [k,a] of Object.entries(series)){
    a.sort((x,y)=>x-y);
    console.log(rows.length,k,"ms min/median/max",...[a[0],a[3],a[6]].map(v=>v.toFixed(5)));
  }
}
