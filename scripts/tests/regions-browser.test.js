import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import {chromium,expect} from "@playwright/test";
import {launchProjectBrowser} from "../lib/browser-launch.js";
import {createLocalSmokeServer} from "../localSmokeServer.js";
const handler=createLocalSmokeServer().listeners("request")[0];
// Keep the first batch in flight until the selection changes. Otherwise the
// number of completed downloads depends on machine speed and can evict the
// offline fixture from the bounded runtime cache before cancellation.
let hold=false;
const pending=[];
const server=http.createServer((req,res)=>{
  req.url=req.url.replace(/^\/GeoRisk\//,"/");
  if(hold && /^\/data\/countries\/(series|trade)\//.test(req.url)){
    pending.push(()=>{if(!res.destroyed)void handler(req,res);});
    return;
  }
  void handler(req,res);
});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
const browser=await launchProjectBrowser(chromium);
try{
  for(const prefix of ["/","/GeoRisk/"]){
    const en=prefix!=="/",ctx=await browser.newContext({viewport:{width:en?320:1280,height:850},reducedMotion:"reduce"});
    try{
      const p=await ctx.newPage(),requests=[],errors=[];
      p.setDefaultTimeout(10000);
      p.on("request",r=>requests.push(r.url()));
      p.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
      await p.addInitScript(en=>{
        localStorage.setItem("geo-risk-intro-seen","true");
        localStorage.setItem("geo-risk-language",en?"en":"es");
        localStorage.setItem("geo-risk-appearance",en?"light":"dark");
        Object.defineProperty(navigator,"connection",{value:{saveData:true}});
      },en);
      await p.goto("http://127.0.0.1:"+server.address().port+prefix+"?view=data");
      const panel=p.locator("#regions"),field=k=>panel.locator('[name="'+k+'"]');
      const press=k=>panel.locator('[data-region="'+k+'"]').press("Enter");
      const apply=()=>panel.locator('[type="submit"]').press("Enter");
      const ready=()=>panel.locator("[data-result] table").first().waitFor();
      const open=async()=>{
        await p.locator("body.workspace-lite #workspace-tools-label").press("Enter");
        await p.locator('[data-workspace="regions"]').press("Enter");
        await ready();
      };
      const download=async k=>{
        const file=p.waitForEvent("download");await press(k);
        return fs.readFile(await (await file).path(),"utf8");
      };
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      assert.ok(!requests.some(r=>r.includes("app-regions")));
      await open();await expect(field("g0")).toBeFocused();
      const layout=await panel.evaluate(n=>[n.clientWidth,n.scrollWidth,...[...n.querySelectorAll("*")].filter(x=>x.getBoundingClientRect().right>n.getBoundingClientRect().right+1).slice(0,4).map(x=>[x.tagName,x.className,x.offsetWidth])]);
      assert.ok(layout[1]<=layout[0]+1,JSON.stringify(layout));
      assert.ok(!requests.some(r=>/trade\/ARG\.json/.test(r)));
      await field("g1").selectOption("custom");await apply();
      await expect(panel.locator("[role=alert]")).not.toBeEmpty();
      await field("n1").fill("=Study");
      await field("search1").fill("ARG");
      await expect(panel.locator('[name=m1][value="ARG"]')).toBeVisible();
      await expect(panel.locator('[name=m1][value="FRA"]')).toBeHidden();
      await field("search1").fill("");
      for(const id of ["ARG","BRA","CHL","USA","FRA","DEU"])await panel.locator('[name=m1][value="'+id+'"]').check();
      await field("metric").last().check();
      await field("cohort").selectOption("common");
      await apply();await ready();
      const data=JSON.parse(await download("json"));
      assert.equal(data.results.length,2);
      assert.equal(data.overlap.union.length,9);
      assert.equal(data.overlap.shared.length,2);
      assert.equal(data.results[1].series.length,4);
      assert.ok(data.context.events.length);
      assert.ok(!JSON.stringify(data).includes('"notes"'));
      assert.match(await download("csv"),/"'=Study"/);
      await press("dossier");
      await expect(panel.locator("article h2")).toContainText("=Study");
      await p.emulateMedia({media:"print"});
      await expect(panel.locator("article table").first()).toBeVisible();
      await p.emulateMedia({media:"screen"});
      await press("close");
      if(!en){
        await press("save");
        const form=name=>p.getByRole("form",{name,exact:true});
        const create=form("Crear investigación");
        await create.locator('[name="title"]').fill("Regiones");
        await create.locator('[type="submit"]').click();
        await form("Guardar configuración").locator('[type="submit"]').click();
        await p.locator('[data-research-action="restore"]').first().click();
        await ready();await expect(field("n1")).toHaveValue("=Study");
        assert.equal(JSON.parse(await download("json")).selection.fingerprint,data.selection.fingerprint);
      }
      await p.evaluate(()=>{
        const original=window.fetch;
        window.batchSignals=[];
        window.fetch=(url,options)=>{
          if(String(url).includes("/data/countries/"))window.batchSignals.push(options.signal);
          return original(url,options);
        };
        window.endBatch=()=>{window.fetch=original;};
      });
      hold=true;
      try{
        await field("g0").selectOption("All");await apply();
        await expect.poll(()=>pending.length).toBeGreaterThan(0);
        await p.evaluate(()=>window.endBatch());
        await field("g0").selectOption("ASEAN");await apply();
        assert.ok(await p.evaluate(()=>window.batchSignals.some(signal=>signal.aborted)));
      }finally{
        hold=false;
        for(const send of pending.splice(0))send();
      }
      await ready();
      await expect(panel.locator("[data-result] h3").first()).toContainText("ASEAN");
      await field("g0").selectOption("M49-005");await apply();await ready();
      const partial=JSON.parse(await download("json"));
      assert.equal(partial.results[0].series[0].last.total,16);
      assert.equal(partial.results[0].series[0].last.profiles,14);
      await panel.locator("[data-result] > details > summary").press("Enter");
      await expect(panel.locator("[data-result] > details")).toContainText("INDEC");
      await p.locator("#product-modal-close").press("Enter");
      await p.reload();await open();
      await p.locator("#product-modal-close").press("Enter");
      await ctx.setOffline(true);
      await p.reload();await open();
      await press("dossier");
      await expect(panel.locator("article table").first()).toContainText("ARG");
      await press("close");
      assert.match(await download("csv"),/SP.POP.TOTL/);
      if(!en){
        await press("save");
        await p.locator('[data-research-action="restore"]').first().click();
        await ready();
        const restored=JSON.parse(await download("json"));
        assert.deepEqual(restored.results,data.results);
        assert.deepEqual(restored.context,data.context);
        assert.equal(restored.selection.fingerprint,data.selection.fingerprint);
      }
      // Evict just one consulted series in the isolated test origin.
      assert.ok(await p.evaluate(async()=>{
        const cache=await caches.open((await caches.keys()).find(k=>k.startsWith("geo-risk-runtime-")));
        const entry=(await cache.keys()).find(r=>new URL(r.url).pathname.endsWith("/countries/series/ARG.json"));
        return !!entry && cache.delete(entry);
      }));
      await p.reload();await open();
      if(!en){
        await press("save");
        await p.locator('[data-research-action="restore"]').first().click();
        await ready();
      }
      const notice=panel.locator("[role=status]").first();
      await expect(notice).toContainText(en?"Resources unavailable":"Faltan recursos");
      const incomplete=JSON.parse(await download("json"));
      assert.ok(incomplete.results[0].series[0].last.rows.some(row=>row.code==="ARG"&&row.reason==="resource"));
      await ctx.setOffline(false);
      await apply();await ready();
      await expect(notice).not.toContainText(en?"Resources unavailable":"Faltan recursos");
      const recovered=JSON.parse(await download("json"));
      assert.ok(recovered.results[0].series[0].last.rows.some(row=>row.code==="ARG"&&Number.isFinite(row.value)));
      if(!en)assert.equal(recovered.selection.fingerprint,data.selection.fingerprint);
      await p.locator("#product-modal-close").press("Enter");
      assert.ok(!requests.some(r=>r.includes("/vendor/cesium/")));
      assert.deepEqual(errors,[]);
      console.log("Regional OK",prefix);
    }finally{await ctx.close();}
  }
}finally{await browser.close();server.close();}
