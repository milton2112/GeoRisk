import assert from "node:assert/strict";
import fs from "node:fs";
import * as analytics from "../../app-analytics.js";
import {indicators} from "../../app-country-series.js";
import {tradeIndicators,tradeAsSeries} from "../../app-trade-ui.js";
import {study,overlap,distribution,groups,context} from "../../app-regions.js";
import {validContext,publicContextFragment} from "../../app-research-store.js";
import {audit} from "../data-tools/relations.js";
const {deepEqual,equal,ok}=assert;
const catalog=analytics.registry(indicators,tradeIndicators);
const [pop,gdp,pc,life]=catalog.map(i=>i.id);
const config={year:2024,base:2019,indicators:[pop,gdp,pc,life],cohort:"fixed"};
const member=(code,values)=>({code,series:values.map((x,i)=>({indicator:config.indicators[i],updated:"2026-02-24",points:[[2019,x],[2024,x]]}))});
const profiles=[member("ARG",[10,200,20,73]),member("BRA",[90,900,10,70]),member("CHL",[100,null,34,80])];
const group={members:["ARG","BRA","CHL","BRA"]};
const get=(cohort="fixed")=>study(group,profiles,catalog,analytics,{...config,cohort});
const [population,economy,perCapita,lifespan]=get().map(x=>x.last);
equal(population.value,200);
equal(population.total,3);
equal(population.largestShare,50);
equal(population.rows[0].share,5);
equal(economy.value,1100);
equal(economy.partial,true);
equal(perCapita.value,11);
equal(perCapita.numerator,1100);
equal(perCapita.denominator,100);
equal(perCapita.count,2);
equal(perCapita.coverage.toFixed(2),"66.67");
equal(lifespan.value,73);
equal(get("common")[0].last.value,100);
deepEqual(distribution([100,2,1,3]),{min:1,q1:1.75,median:2.5,q3:27.25,max:100,iqr:25.5});
equal(distribution([Infinity]),null);
equal(distribution([]),null);
deepEqual(overlap(["ARG","ARG","BRA"],["BRA","CHL"]),{shared:["BRA"],union:["ARG","BRA","CHL"],onlyA:["ARG"],onlyB:["CHL"]});
profiles[0].series[0].points[1][1]=0;
equal(get()[0].last.count,3);
equal(get()[2].last.value,10);
equal(get()[2].last.rows[0].reason,"denominator");
equal(get("available")[2].delta,null);
deepEqual(get("available")[2].left,["ARG"]);
profiles[1].series[1].unit="EUR";
equal(get()[2].last.value,null);
equal(get()[1].last.rows[1].reason,"incompatible");
delete profiles[1].series[1].unit;
profiles[1].series[0].points[1][1]=NaN;
equal(get()[0].last.count,2);
profiles[1].series[0].points[1][1]=180;
equal(get()[0].delta,80);
equal(get()[0].base100,140);
assert.throws(()=>get("other"));
const custom={kind:"regional",version:1,groups:[{id:"custom",members:group.members.slice(0,3),name:"Local"}],...config,
  fingerprint:"a".repeat(64),sections:["members"]};
ok(validContext(custom));
ok(!validContext({...custom,notes:"private"}));
ok(!validContext({...custom,groups:[{...custom.groups[0],members:group.members}]}));
ok(!validContext({...custom,groups:[{id:"EU",name:"",members:["ARG"]}]}));
equal(publicContextFragment(custom,"base",["base"]),null);

const read=path=>JSON.parse(fs.readFileSync("data/"+path+".json","utf8"));
const {entities,records}=audit();
const index={entities:new Map(entities.map(e=>[e.id,e])),records};
const countries=read("countries_index");
const list=groups(countries,index);
const find=id=>list.find(g=>g.id===id);
deepEqual(["EU","NATO","ASEAN","MERCOSUR","South","All"].map(k=>find(k).members.length),[27,32,11,5,12,183]);
ok(!find("EU").members.includes("GBR"));
ok(!find("MERCOSUR").members.includes("VEN"));
equal(overlap(find("EU").members,find("NATO").members).shared.length,23);
const events=context(index,["JPN","USA"]).events;
ok(events.some(e=>e.event.kind==="conflict"&&e.references.length===2));
const data=Object.keys(countries).map(code=>({code,series:read("countries/series/"+code).series,
  trade:analytics.tradeSeries(read("countries/trade/"+code),tradeAsSeries)}));
const pilots={};
for(const id of ["MERCOSUR","South","M49-005","ASEAN","EU","NATO","All"]){
 const start=performance.now();
 const result=study(find(id),data,catalog,analytics,{...config,indicators:catalog.map(i=>i.id),cohort:"available"});
 const runs=[performance.now()-start];
 for(let j=0;j<6;j++){
   const t=performance.now();
   study(find(id),data,catalog,analytics,{...config,indicators:catalog.map(i=>i.id),cohort:"available"});
   runs.push(performance.now()-t);
 }
 for(const {last} of result){
   ok(last.count<=last.total);
   if(last.method==="sumGDP/sumPopulation"&&last.count){
     const included=last.rows.filter(r=>!r.reason);
     const weighted=included.reduce((s,r)=>s+r.value*(r.denominator/last.denominator),0);
     ok(Math.abs(weighted-last.value)<1e-8);
   }
 }
 pilots[id]={runs,result};
}
equal(pilots.All.result[0].last.rows.find(r=>r.code==="GUF").reason,"missing");
equal(pilots.All.result[0].last.rows.find(r=>r.code==="PRI").reason,"territory");
const south=pilots["M49-005"].result[0].last;
deepEqual([south.total,south.profiles,south.count,south.partial],[16,14,12,true]);
equal(south.rows.find(r=>r.code==="BVT").reason,"profile");
equal(south.largestShare,undefined);
assert.throws(()=>study(group,profiles,[{id:"risk"}],analytics,{...config,indicators:["risk"]}));
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(pilots,null,2),{flag:"wx"});
console.log("Regional pilots OK",Object.fromEntries(Object.entries(pilots).map(([id,p])=>[id,p.result.map(x=>x.last.count)])));
