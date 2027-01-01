import {readFileSync} from "node:fs";
import vm from "node:vm";
import {buildNetwork,query} from "../../app-relations.js";

const read=name=>JSON.parse(readFileSync("data/"+name+".json","utf8"));
export function audit(){
  const profiles=read("countries_full"),atlas=read("history/catalog"),trade=read("countries/trade/ARG-BRA");
  const context={window:{}};
  vm.runInNewContext(readFileSync("app-compare-ui.js","utf8"),context);
  const evidence=context.window.GeoRiskCompareUI.getBilateralEvidence(["ARG","BRA"]);
  const index=buildNetwork(profiles,atlas,evidence,trade);
  const legacy=[],seen=new Set();
  function record(from,to,type,consumer,details={}){
    const item={from,to,type,consumer,availability:"public",direction:"profile reference",method:"recorded",
      source:null,start:null,end:null,status:"unknown",unit:null,quality:"unresolved",...details};
    const key=JSON.stringify([from,to,type,item.start,item.end]);
    item.duplicate=seen.has(key);
    seen.add(key);legacy.push(item);
  }
  for(const [code,c] of Object.entries(profiles)){
    for(const o of c.politics.organizations||[]) record(code,o.id||o.name||o,"institution","country, bilateral, search",{
      source:o.source||null,start:o.startOn||o.startYear||null,end:o.endOn||o.endYear||null,status:o.status||"unknown",
      quality:o.id==="EU"?"dated":"unresolved",asOf:o.verifiedOn||null});
    for(const [type,values] of Object.entries(c.politics.relations||{})){
      for(const target of [values].flat().filter(Boolean)) record(code,target,type,"country, radar, search");
    }
    for(const cft of c.conflicts||[]) record(code,cft.name,"conflict context","military, timeline",{
      start:cft.startYear||null,end:cft.endYear||null,source:cft.sourceUrl||null,quality:"context only"});
  }
  for(const [kind,start,title,,,,,source] of evidence) record("ARG","BRA",kind,"bilateral, reports",{source,start,title,quality:"document",direction:"pair"});
  for(const event of atlas.events) for(const id of [...event.countries,...event.entities])
    record(id,event.id,"history","atlas, education",{source:event.sources,start:event.date.start,end:event.date.end||null,quality:"context only"});
  for(const e of atlas.entities) for(const s of read("history/"+e.id).successors)
    record(e.id,s.country||s.entity,"transition","atlas",{source:s.source,quality:"curated",direction:"directed"});
  for(const r of trade.rows) for(const [i,flow] of ["exports","imports"].entries()){
    record(i?"BRA":"ARG",i?"ARG":"BRA",flow,"bilateral, reports",{source:trade.url,start:r.year,
      direction:"directed",quality:r.states[i],unit:trade.unit,value:r[flow],reporter:"ARG"});
  }
  const count=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,r=>r[key])).map(([k,v])=>[k,v.length]));
  const rows=index.records,docs=rows.filter(r=>r.method==="document");
  const active=new Set(docs.flatMap(r=>[r.from,r.to]));
  const profileIds=Object.keys(profiles);
  const summary={
    before:{profiles:profileIds.length,byType:count(legacy,"type"),byQuality:count(legacy,"quality"),duplicates:legacy.filter(r=>r.duplicate).length,
      sourcedOrigins:new Set(legacy.filter(r=>r.source).map(r=>r.from)).size,
      withSource:legacy.filter(r=>r.source).length,withDate:legacy.filter(r=>r.start).length,
      byDirection:count(legacy,"direction"),byStatus:count(legacy,"status"),
      datedMemberships:legacy.filter(r=>r.type==="institution"&&r.quality==="dated").length,
      bilateralDocuments:evidence.length,bilateralPairs:1,tradeFlows:4,
      conflictMentions:legacy.filter(r=>r.type==="conflict context").length},
    after:{entities:index.entities.size,documentedEntities:active.size,profiles:profileIds.filter(k=>active.has(k)).length,
      byType:count(rows,"type"),byDirection:count(rows,"direction"),byStatus:count(rows,"status"),
      withSource:rows.filter(r=>r.sources.length).length,withDate:rows.filter(r=>r.start).length,
      withSnapshot:rows.filter(r=>r.asOf).length,documented:docs.length,derived:rows.length-docs.length,
      excludedUnresolved:legacy.filter(r=>r.quality==="unresolved").length,tradePairs:1,
      examples:[["ARG","BRA"],["FRA","DEU"],["USA","CAN"],["JPN","KOR"],["GBR","DEU"]].map(ids=>({
        ids,shared:query(index,ids,{type:"shared"}).map(r=>r.to)}))}
  };
  return {summary,legacy,entities:[...index.entities.values()],records:rows};
}
if(process.argv[1]?.replaceAll("\\","/").endsWith("/data-tools/relations.js")){
  const result=audit();
  console.log(JSON.stringify(process.argv.includes("--full")?result:result.summary,null,2));
}
