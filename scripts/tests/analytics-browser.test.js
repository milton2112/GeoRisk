import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import {chromium,expect} from "@playwright/test";
import {launchProjectBrowser} from "../lib/browser-launch.js";
import {createLocalSmokeServer} from "../localSmokeServer.js";

const handler=createLocalSmokeServer().listeners("request")[0];
const server=http.createServer((req,res)=>{
  req.url=req.url.replace(/^\/GeoRisk\//,"/");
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
      const panel=p.locator("#analytics"),field=k=>panel.locator('[name="'+k+'"]');
      const press=k=>panel.locator('[data-analysis="'+k+'"]').press("Enter");
      const apply=()=>panel.locator('[type="submit"]').press("Enter");
      const ready=()=>panel.locator("table").first().waitFor();
      const open=async()=>{
        await p.locator("body.workspace-lite #workspace-tools-label").press("Enter");
        await p.locator('[data-workspace="analytics"]').press("Enter");
        await ready();
      };
      const download=async k=>{
        const file=p.waitForEvent("download");await press(k);
        return fs.readFile(await (await file).path(),"utf8");
      };
      await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
      assert.ok(!requests.some(r=>r.includes("app-analytics")));
      await open();
      await expect(field("c0")).toBeFocused();
      await expect(panel.locator("table")).toHaveCount(4);
      assert.ok(await panel.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      await field("c2").selectOption("ARG");
      await apply();await expect(panel.locator("[role=alert]")).not.toBeEmpty();
      await field("c2").selectOption("DEU");
      await field("c3").selectOption("FRA");
      await field("c4").selectOption("CHN");
      await field("indicator").last().check();
      await field("mode").selectOption("percentile");
      await panel.locator("form summary").press("Enter");
      for(let i=0;i<5;i++)await field("w"+i).fill("0");
      await apply();await expect(panel.locator("[role=alert]")).not.toBeEmpty();
      await expect(field("w0")).toBeFocused();
      await field("w0").fill("50");
      await apply();await ready();
      const json=JSON.parse(await download("json"));
      assert.equal(json.tables.length,4);
      assert.equal(json.tables[0].included,5);
      assert.equal(json.tables[3].included,5);
      assert.equal(json.selection.weights[0],50);
      assert.ok(json.scenarios.some(s=>Number.isFinite(s.reference)));
      assert.ok(!JSON.stringify(json).includes("notes"));
      if(!en){
        await press("save");
        const form=name=>p.getByRole("form",{name,exact:true});
        const create=form("Crear investigación");
        await create.locator('[name="title"]').fill("Análisis local");
        await create.locator('[type="submit"]').click();
        await form("Guardar configuración").locator('[type="submit"]').click();
        await p.locator('[data-research-action="restore"]').first().click();
        await ready();await expect(field("mode")).toHaveValue("percentile");
        await expect(field("w0")).toHaveValue("50");
      }
      await press("reset");await ready();
      await expect(field("w0")).toHaveValue("28");
      await field("year").fill("2025");await apply();await ready();
      await expect(panel.locator("table").first()).toContainText(en?"Year unavailable":"Sin dato del año");
      await press("network");
      await p.locator("#relation-network h3").waitFor();
      await p.locator("#product-modal-close").press("Enter");
      await p.reload();
      await p.locator("body.workspace-lite #workspace-tools-label").waitFor();
      await open();
      await p.locator("#product-modal-close").press("Enter");
      await p.waitForFunction(async()=> (await Promise.all(["app-text","app-ui-polish"].map(
        key=>caches.match("./"+key+".js?v="+APP_VERSION)))).every(Boolean));
      await ctx.setOffline(true);
      await p.reload();await open();
      assert.match(await download("csv"),/45696159/);
      await ctx.setOffline(false);
      await field("c1").selectOption("USA");await apply();
      await field("c1").selectOption("CAN");await apply();await ready();
      await expect(panel.locator("[role=status]")).toContainText("CAN");
      await p.locator("#product-modal-close").press("Enter");
      await expect(panel).toHaveCount(0);
      assert.ok(!requests.some(r=>r.includes("/vendor/cesium/")));
      assert.deepEqual(errors,[]);
      console.log("Analytics OK",prefix);
    }finally{await ctx.close();}
  }
}finally{await browser.close();server.close();}
