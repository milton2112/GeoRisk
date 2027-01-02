import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import {chromium,expect} from "@playwright/test";
import {launchProjectBrowser} from "../lib/browser-launch.js";
import {createLocalSmokeServer} from "../localSmokeServer.js";
const handler=createLocalSmokeServer().listeners("request")[0];
let hold=false,release;
const server=http.createServer((req,res)=>{
  req.url=req.url.replace(/^\/GeoRisk\//,"/");
  if(hold&&req.url.startsWith("/data/history/evolution.json")){
    release=()=>{if(!res.destroyed)void handler(req,res);};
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
      p.on("console",m=>{if(m.type()==="warning"&&m.text().startsWith("History"))console.log(m.text());});
      await p.addInitScript(en=>{
        localStorage.setItem("geo-risk-intro-seen","true");
        localStorage.setItem("geo-risk-language",en?"en":"es");
        localStorage.setItem("geo-risk-appearance",en?"light":"dark");
        Object.defineProperty(navigator,"connection",{value:{saveData:true}});
      },en);
      await p.goto("http://127.0.0.1:"+server.address().port+prefix+"?view=data");
      const panel=p.locator("#evolution"),field=k=>panel.locator('[name="'+k+'"]');
      const press=k=>panel.locator('[data-evo="'+k+'"]').first().press("Enter");
      const apply=()=>panel.locator('[type="submit"]').press("Enter");
      const close=()=>p.locator("#product-modal-close").press("Enter");
      const open=async()=>{
        await p.locator("body.workspace-lite #open-history-atlas-button").press("Enter");
        await p.locator("[data-evolution]").press("Enter");
      };
      const download=async k=>{
        const file=p.waitForEvent("download");await press(k);
        return fs.readFile(await (await file).path(),"utf8");
      };
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      await p.evaluate(()=>{
        const read=window.fetch;
        window.fetch=(url,op)=>{
          if(String(url).includes("/history/evolution.json"))window.evolutionSignal=op.signal;
          return read(url,op);
        };
      });
      assert.ok(!requests.some(r=>r.includes("evolution")));
      hold=true;
      await open();
      await expect.poll(()=>typeof release).toBe("function");
      await close();
      assert.ok(await p.evaluate(()=>window.evolutionSignal.aborted));
      hold=false;release();release=null;
      await expect(panel).toHaveCount(0);
      await open();
      await expect(panel.locator("tbody tr")).toHaveCount(14);
      await expect(panel.locator("[role=status]")).toBeFocused();
      const layout=await panel.evaluate(n=>[n.clientWidth,n.scrollWidth,...[...n.querySelectorAll("*")].filter(x=>x.getBoundingClientRect().right>n.getBoundingClientRect().right+1).slice(0,5).map(x=>[x.tagName,x.className,x.offsetWidth])]);
      assert.ok(layout[1]<=layout[0]+1,JSON.stringify(layout));
      await field("query").fill("Ceskoslovensko");await apply();
      await expect(panel.locator('[data-record^="link:"]')).toHaveCount(2);
      await press("entity");
      await field("second").selectOption("german-democratic-republic");
      await field("unit").selectOption("range");await field("start").fill("1989");await field("end").fill("1992");await apply();
      const data=JSON.parse(await download("json"));
      assert.equal(data.entities.length,2);assert.equal(data.events.length,4);
      assert.equal(data.links.length,3);assert.equal(data.territories[0].geometry,null);
      assert.ok(!JSON.stringify(data).includes('"notes"'));
      assert.match(await download("csv"),/un-succession/);
      await field("category").selectOption("dissolution");await apply();
      await expect(panel.locator("tbody tr")).toHaveCount(1);
      if(!en){
        await panel.locator('[data-record="link:czechoslovakia-cze"] [data-evo=save]').press("Enter");
        const form=name=>p.getByRole("form",{name,exact:true});
        const create=form("Crear investigación");
        await create.locator('[name="title"]').fill("Historia");
        await create.locator('[type="submit"]').click();
        await form("Guardar configuración").locator('[type="submit"]').click();
        await p.locator('[data-research-action="restore"]').first().click();
        await expect(panel.locator('[data-record="link:czechoslovakia-cze"]')).toBeFocused();
      }
      await close();
      await p.evaluate(()=>{document.querySelector("#map-search-input").value="history: UNTAET";return searchMap();});
      await expect(panel.locator("tbody tr")).toHaveCount(2);
      await close();
      await ctx.setOffline(true);await p.reload();await open();
      await expect(panel.locator("tbody tr")).toHaveCount(14);
      await close();
      await p.evaluate(async()=>{
        for(const name of await caches.keys()){
          const cache=await caches.open(name);
          for(const req of await cache.keys())if(req.url.includes("/history/evolution.json"))await cache.delete(req);
        }
      });
      await open();
      await expect(panel.locator("[role=status]")).toContainText(en?"unavailable":"no disponible");
      await ctx.setOffline(false);
      await panel.locator("button").press("Enter");
      await expect(panel.locator("tbody tr")).toHaveCount(14);
      assert.ok(!requests.some(r=>r.includes("/vendor/cesium/")));
      assert.deepEqual(errors,[]);
      console.log("Evolution OK",prefix);
    }finally{await ctx.close();}
  }
}finally{release?.();await browser.close();server.close();}
