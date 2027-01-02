import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import {chromium,expect} from "@playwright/test";
import {launchProjectBrowser} from "../lib/browser-launch.js";
import {createLocalSmokeServer} from "../localSmokeServer.js";
import {validContext} from "../../app-research-store.js";
import {installCountryRendererObserver} from "../lib/browser-country-renderer.js";
const handler=createLocalSmokeServer().listeners("request")[0];
const server=http.createServer((req,res)=>{
  req.url=req.url.replace(/^\/GeoRisk\//,"/");
  void handler(req,res);
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await launchProjectBrowser(chromium);
try{
  for(const prefix of ["/","/GeoRisk/"]){
    const lite=prefix!=="/",ctx=await browser.newContext({viewport:{width:lite?320:1280,height:850},reducedMotion:"reduce"});
    try{
      const p=await ctx.newPage(),requests=[],errors=[];
      p.on("pageerror",e=>errors.push(e.message));
      p.on("request",r=>requests.push(r.url()));
      if(!lite)await p.addInitScript(installCountryRendererObserver);
      await p.addInitScript(en=>{
        localStorage.setItem("geo-risk-intro-seen","true");
        localStorage.setItem("geo-risk-language",en?"en":"es");
        localStorage.setItem("geo-risk-appearance",en?"light":"dark");
        Object.defineProperty(navigator,"connection",{value:{saveData:true}});
      },lite);
      await p.goto("http://127.0.0.1:"+server.address().port+prefix+(lite?"?view=data":"index.html?critical-e2e=1"),{waitUntil:"domcontentloaded"});
      if(!lite)await p.waitForFunction(()=>window.__countryRendererProbe?.status==="passed"&&!document.body.classList.contains("globe-loading"),null,{timeout:45000});
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      const open=async()=>{await p.evaluate(()=>openEvolution());await p.locator("[data-evo=maps]").press("Enter");};
      const maps=p.locator("[data-maps]"),press=k=>maps.locator("[data-hb="+k+"]").press("Enter");
      const key=k=>p.locator("#historic-key [data-hb="+k+"]").press("Enter");
      const status=maps.locator("[data-availability]");
      assert.ok(!requests.some(u=>/historical-map|history-geometry|history\/maps/.test(u)));
      await open();
      await expect(status).toContainText("1930");
      assert.ok(!requests.some(u=>u.includes("/maps/hb-")));
      assert.ok(await maps.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      await press("next");await expect(status).toContainText("1960");
      await press("prev");
      await maps.locator("[data-year=b]").fill("1993");await maps.locator("[data-year=b]").press("Tab");
      await expect(status).toContainText(lite?"No geometry":"Sin geometría");
      await maps.locator("[data-cut=b]").selectOption("hb-slovakia-1994");
      await expect(status).toContainText("1994");
      const download=p.waitForEvent("download");await press("json");
      const data=JSON.parse(await fs.readFile(await (await download).path(),"utf8"));
      assert.ok(validContext(data.context));
      assert.ok(!/coordinates|notes/.test(JSON.stringify(data)));
      await p.locator("[data-evo=map-event]").first().press("Enter");
      await expect(maps).toContainText(lite?"No verified":"Sin ubicación");
      await open();await expect(status).toContainText("1930");
      if(lite){
        await expect(maps.locator("[data-hb=globe]")).toBeDisabled();
        assert.ok(!requests.some(u=>u.includes("/vendor/cesium/")));
      }else{
        await press("save");
        const form=name=>p.getByRole("form",{name,exact:true});
        const create=form("Crear investigación");
        await create.locator('[name="title"]').fill("Atlas");
        await create.locator('[type="submit"]').click();
        await form("Guardar configuración").locator('[type="submit"]').click();
        await p.locator('[data-research-action="restore"]').first().click();
        await expect(status).toContainText("1930");
        await press("globe");
        await expect(p.locator("#historic-key")).toHaveAttribute("data-ready","hb-czechoslovakia-1930",{timeout:20000});
        assert.ok(await p.evaluate(()=>!activeGeoJsonDataSource.show&&!viewer.imageryLayers.get(0).show));
        await key("swap");await key("swap");await key("swap");
        await expect(p.locator("#historic-key")).toHaveAttribute("data-ready","hb-czechoslovakia-1960",{timeout:20000});
        await key("table");
        assert.ok(await p.evaluate(()=>activeGeoJsonDataSource.show&&viewer.dataSources.length===1));
        await press("globe");
        await p.evaluate(()=>viewer.scene.canvas.dispatchEvent(new Event("webglcontextlost")));
        await expect(status).toContainText("WebGL");
      }
      const result=await p.evaluate(async()=>{
        const {loadFeature}=await import("./app-historical-map.js");
        const index=await (await fetch("./data/history/maps/index.json")).json();
        const r=index.records[0],s=new AbortController(),read=window.fetch;
        window.testRead=()=>loadFeature(r,s.signal);
        await window.testRead();
        const failures=[];
        try{
          for(const code of [404,502,503,504,200,0]){
            window.fetch=async()=>code?new Response(new Uint8Array(r.bytes),{status:code}):Promise.reject(Error("interrupted"));
            try{await window.testRead();}catch(e){failures.push(e.message);}
          }
          const job=new AbortController();
          window.fetch=(_,opts)=>new Promise((resolve,reject)=>opts.signal.addEventListener("abort",()=>reject(opts.signal.reason)));
          const pending=loadFeature(r,job.signal);job.abort();
          try{await pending;}catch(e){failures.push(e.name);}
        }finally{window.fetch=read;}
        return failures;
      });
      assert.deepEqual(result,["HTTP 404","HTTP 502","HTTP 503","HTTP 504","SHA-256","interrupted","AbortError"]);
      await ctx.setOffline(true);
      await open();await expect(status).toContainText("1930");
      assert.equal(await p.evaluate(async()=>(await window.testRead()).id),"hb-czechoslovakia-1930");
      await p.evaluate(async()=>{
        for(const name of await caches.keys()){
          const cache=await caches.open(name);
          for(const req of await cache.keys())if(req.url.includes("hb-czechoslovakia-1930.json"))await cache.delete(req);
        }
      });
      assert.equal(await p.evaluate(()=>window.testRead().then(()=>true,()=>false)),false);
      await ctx.setOffline(false);
      assert.equal(await p.evaluate(async()=>(await window.testRead()).id),"hb-czechoslovakia-1930");
      assert.deepEqual(errors,[]);
      console.log("Historical maps OK",prefix);
    }finally{await ctx.close();}
  }
}finally{await browser.close();server.close();}
