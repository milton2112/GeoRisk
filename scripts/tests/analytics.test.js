import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {registry,compatibility,transform,table,sensitivity,tradeSeries} from "../../app-analytics.js";
import {inventory,spearman} from "../data-tools/analytics.js";
import {indicators} from "../../app-country-series.js";
import {tradeIndicators,tradeAsSeries} from "../../app-trade-ui.js";
import {validContext,publicContextFragment} from "../../app-research-store.js";
const {equal,deepEqual,ok}=assert;
const catalog=registry(indicators,tradeIndicators);
equal(catalog.length,8);
const x={...catalog[1],edition:"2026-02-24",year:2024,value:0};
equal(compatibility(x,x),"compatible");
equal(compatibility(x,{...x,edition:"other"}),"warning");
equal(compatibility(x,{...x,year:null}),"unknown");
for(const field of ["currency","unit","id","source","method","geography","population","year"]){
  equal(compatibility(x,{...x,[field]:"other"}),"incompatible");
}
for(const [mode,v,base,result] of [["change",0,10,-100],["annual",12,10,20],["delta",-10,0,-10],
  ["base100",30,20,150],["base100",30,0,null],["change",10,-3,null],["raw",0,null,0],
  ["raw",NaN,0,null],["change",Number.MAX_VALUE,0.001,null],["raw",null,null,null]]){
  equal(transform(mode,v,base),result);
}
const rank=(n,u)=>transform("percentile",n,null,u);
equal(rank(2,[1,2,3]),50);
equal(rank(2,[1,2,3,1e18]).toFixed(2),"33.33");
equal(rank(2,[2,2,10]),25);
equal(rank(2,[2,2,2]),null);
equal(rank(2,[1,2]),null);
const pairs=Array.from({length:30},(_,i)=>[i,29-i]);
equal(spearman(pairs),-1);
equal(spearman(pairs.slice(1)),null);
equal(spearman(pairs.map(([i])=>[1,i])),null);
equal(spearman(pairs.map(([i])=>[i%5,i%5])),1);
const p={code:"ARG",trade:tradeSeries({updated:["2026","2026"],rows:[[2021,0,30],[2023,1,null],[2024,50,20]]},tradeAsSeries)};
const get=(i,mode,year=2024)=>table(catalog[i],[p],{year,base:2021,mode}).rows[0];
equal(get(7,"raw").value,70);
equal(get(6,"delta").result,60);
equal(get(6,"change").reason,"incompatible");
equal(get(4,"annual").result,4900);
equal(get(5,"annual").reason,"baseline");
equal(get(4,"change").reason,"denominator");
equal(get(4,"raw",2021).value,0);
equal(get(7,"raw",2023).result,null);
const sandbox={window:{}};
for(const f of ["app-risk-radar-ui.js","app-compare-ui.js"])vm.runInNewContext(fs.readFileSync(f,"utf8"),sandbox);
const radar=sandbox.window.GeoRiskRiskRadarUi;
const scores={conflictExposure:10,militaryPressure:20,rivalryPressure:30,economicStress:40,diplomaticBuffer:5,risk:17.85};
const ref=[28,18,20,18,35],profiles=[{code:"ARG",scores}];
const evaluate=w=>sensitivity(profiles,w,radar)[0];
ok(Math.abs(evaluate(ref).difference)<1e-10);
ok(Math.abs(evaluate([1,0,0,0,0]).experiment-11.9)<1e-10);
assert.match(sandbox.window.GeoRiskCompareUI.serializeComparisonCsv([["=1+1"]]),/"'=1\+1"/);
assert.throws(()=>evaluate([0,0,0,0,0]));
profiles[0].scores={...scores,militaryPressure:null,risk:null};
equal(evaluate([1,0,0,0,0]).experiment,null);
const c={kind:"analytics",version:1,codes:["ARG","BRA"],weights:ref,mode:"base100",year:2024,base:2019,indicators:[x.id]};
ok(validContext(JSON.parse(JSON.stringify(c))));
for(const bad of [{weights:[0,0,0,0,0]},{weights:[1,NaN,1,1,1]},{year:2018},{version:0},{codes:["ARG","ARG"]},{notes:"x"},{indicators:["=x"]}]){
  ok(!validContext({...c,...bad}));
}
equal(publicContextFragment(c,"base",["base"]),null);
const report=inventory();
equal(report.profiles,183);
deepEqual(report.indicatorsByYear.map(i=>i.coverage[2024]),[175,165,165,175,173,173,173,173]);
equal(report.association.n,165);
console.log("Analytics model OK",report.association.rho);
