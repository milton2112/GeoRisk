import {chromium} from "@playwright/test";
import {launchProjectBrowser} from "./lib/browser-launch.js";
import {createLocalSmokeServer} from "./localSmokeServer.js";
import * as atlas from "../app-history-atlas.js";
import {compile,select,snapshot,rows} from "../app-evolution.js";
import fs from "node:fs";
import assert from "node:assert/strict";

const read=k=>JSON.parse(fs.readFileSync("data/"+k+".json"));
const c=read("history/catalog"),details=new Map(c.entities.map(e=>[e.id,read("history/"+e.id)]));
const names=read("countries_index"),model=compile(atlas,c,details,read("history/evolution"),names);
const stats=all=>Object.fromEntries(Object.keys(all[0]).map(k=>{
  const [min,q1,median,q3,max]=all.map(r=>r[k]).sort((a,b)=>a-b);
  return [k,{min,median,iqr:q3-q1,max}];
}));
const samples=[];
for(const factor of [1,100,500]){
  const events=new Map(model.events);
  for(let i=1;i<factor;i++)for(const e of model.events.values()){
    const id=e.id+"-"+i;events.set(id,{...e,id});
  }
  const synthetic={...model,events},runs=[];
  for(let i=0;i<5;i++){
    const start=performance.now(),selection={query:"DDR",ids:[]};
    assert.ok(synthetic.terms.get("ddr").size);
    const a=performance.now(),view=select(synthetic,selection,[1989,1990],k=>names[k].name);
    const b=performance.now();
    assert.equal(view.events.length,3*factor);
    assert.equal(view.links.length,1);
    const out=JSON.stringify(rows(snapshot(synthetic,view,selection)));
    runs.push({alias:a-start,filterTimeline:b-a,export:performance.now()-b,chars:out.length});
  }
  console.log(JSON.stringify({events:events.size,runs,summary:stats(runs)}));
}
const server=createLocalSmokeServer();
const served=[];
server.prependListener("request",(req,res)=>{
  const finish=res.end;
  res.end=function(body,...args){
    if(body&&res.statusCode===200)served.push({url:req.url,bytes:Buffer.byteLength(body)});
    return finish.call(this,body,...args);
  };
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await launchProjectBrowser(chromium);
try{
  for(let i=0;i<5;i++){
    const ctx=await browser.newContext({viewport:{width:1280,height:850},reducedMotion:"reduce"});
    const p=await ctx.newPage(),pending=new Set();
    p.on("request",r=>pending.add(r));
    for(const e of ["requestfinished","requestfailed"])p.on(e,r=>pending.delete(r));
    await p.addInitScript(()=>{
      localStorage.setItem("geo-risk-intro-seen","true");
      Object.defineProperty(navigator,"connection",{value:{saveData:true}});
      window.tasks=[];new PerformanceObserver(l=>tasks.push(...l.getEntries().map(x=>x.duration))).observe({type:"longtask"});
    });
    await p.goto("http://127.0.0.1:"+server.address().port+"/?view=data");
    await p.locator("body.workspace-lite #open-history-atlas-button").waitFor();
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    served.length=0;
    await p.exposeFunction("coldBytes",()=>served.filter(r=>/^\/(app-(evolution|history-atlas|compare-ui|text|ui-polish)\.|data\/history\/)/.test(r.url)).reduce((n,r)=>n+r.bytes,0));
    const row=await p.evaluate(async()=>{
      performance.clearResourceTimings();tasks.length=0;
      const t=performance.now();await openEvolution();
      const a=performance.now(),files=performance.getEntriesByType("resource");
      const payload=await window.coldBytes();
      closeProductModal();const b=performance.now();await openEvolution();
      const f=document.querySelector("#evolution form"),c=performance.now();
      f.elements.query.value="Ceskoslovensko";f.requestSubmit();const d=performance.now();
      f.elements.start.value="1992";f.requestSubmit();const e=performance.now();
      const links=document.querySelectorAll("#evolution [data-record^='link:']").length;
      const g=performance.now();document.querySelector("#evolution [data-evo=entity]").click();
      const h=performance.now();closeProductModal();
      const j=performance.now();await openEvolution({ids:["czechoslovakia"],target:"link:czechoslovakia-cze"});
      const end=performance.now();
      if(links!==2||document.activeElement.dataset.record!=="link:czechoslovakia-cze")throw Error("restore");
      return {payload,cold:a-t,warm:c-b,search:d-c,period:e-d,links:g-e,profile:h-g,restore:end-j,
        requests:files.length,transfer:files.reduce((n,r)=>n+r.transferSize,0)};
    });
    const start=performance.now(),download=p.waitForEvent("download");
    await p.locator("[data-evo=csv]").click();await (await download).path();
    row.csv=performance.now()-start;
    row.longest=await p.evaluate(()=>Math.max(0,...tasks));row.pending=pending.size;
    samples.push(row);console.log(JSON.stringify(row));await ctx.close();
  }
  console.log(JSON.stringify(stats(samples)));
}finally{await browser.close();server.close();}
