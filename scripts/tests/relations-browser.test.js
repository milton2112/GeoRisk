import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import { chromium,expect } from "@playwright/test";
import { launchProjectBrowser } from "../lib/browser-launch.js";
import { createLocalSmokeServer } from "../localSmokeServer.js";

const handler=createLocalSmokeServer().listeners("request")[0];
const server=http.createServer((req,res)=>{
  req.url=req.url.replace(/^\/GeoRisk\//,"/");
  void handler(req,res);
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const browser=await launchProjectBrowser(chromium);
try {
  for(const prefix of ["/","/GeoRisk/"]){
    const en=prefix!=="/", width=en?320:1280;
    const ctx=await browser.newContext({viewport:{width,height:850},reducedMotion:"reduce"});
    try{
      const page=await ctx.newPage(),requests=[],errors=[];
      page.setDefaultTimeout(10000);
      page.on("request",r=>requests.push(new URL(r.url()).pathname));
      page.on("pageerror",e=>{errors.push(e.message);console.error(e.message);});
      await page.addInitScript(en=>{
        localStorage.setItem("geo-risk-intro-seen","true");
        localStorage.setItem("geo-risk-language",en?"en":"es");
        localStorage.setItem("geo-risk-appearance",en?"light":"dark");
        Object.defineProperty(navigator,"connection",{configurable:true,value:{saveData:true}});
      },en);
      const url="http://127.0.0.1:"+server.address().port+prefix+"?view=data";
      await page.goto(url);
      await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
      await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
      const net=page.locator("#relation-network");
      const field=k=>net.locator('[name="'+k+'"]');
      const press=k=>net.locator('[data-net="'+k+'"]').first().press("Enter");
      const open=async()=>{
        await page.locator("#workspace-tools-label").press("Enter");
        await page.locator('[data-workspace="network"]').press("Enter");
        await expect(field("entity")).toBeFocused();
      };
      assert.ok(!requests.some(r=>r.includes("app-relations")));
      await open();
      await expect(net.locator("h3")).toContainText("Argentina");
      await expect(net.locator('[role="status"]')).not.toContainText("INDEC");
      await expect(net.locator("ol")).toContainText("Mercosur");
      await field("type").selectOption("trade");
      await expect(net.locator("ol li")).toHaveCount(4);
      await field("year").fill("2025");
      await field("year").press("Enter");
      await expect(net.locator("ol li")).toHaveCount(2);
      const download=async key=>{
        const [file]=await Promise.all([page.waitForEvent("download"),press(key)]);
        return fs.readFile(await file.path(),"utf8");
      };
      const data=JSON.parse(await download("json"));
      assert.equal(data.records.length,2);
      assert.ok(data.records.every(r=>r.reporter==="ARG"&&r.start==="2025"));
      assert.ok(!JSON.stringify(data).includes("notes"));
      await press("reset");
      await press("visit:MERCOSUR");
      await expect(field("entity")).toHaveValue("MERCOSUR");
      await expect(net.locator("h3")).toBeFocused();
      assert.ok(await net.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
      await press("back");
      await expect(field("entity")).toHaveValue("ARG");
      if(!en){
        await press("pair");
        await page.locator('[data-bilateral-action="network"]').press("Enter");
        await expect(field("entity")).toHaveValue("ARG");
        await press("profile:ARG");
        await page.locator(".country-primary-actions").getByText("Volver a la red").press("Enter");
        await expect(field("entity")).toHaveValue("ARG");
        await field("type").selectOption("share");
        await press("save");
        const form=name=>page.getByRole("form",{name,exact:true});
        const create=form("Crear investigación");
        await create.locator('[name="title"]').fill("Red local");
        await create.locator('[type="submit"]').click();
        await form("Guardar configuración").locator('[type="submit"]').click();
        await page.locator('[data-research-action="restore"]').first().click();
        await expect(field("type")).toHaveValue("share");
        await expect(net.locator("ol li")).toHaveCount(4);
      }
      await page.locator("#product-modal-close").press("Enter");
      await expect(net).toHaveCount(0);
      await ctx.setOffline(true);
      await open();
      await field("type").selectOption("trade");
      await expect(net.locator("ol li")).toHaveCount(4);
      await ctx.setOffline(false);
      // Initial text/polish imports precede first worker control. Exercise a controlled visit
      // before testing a full offline navigation, as distinct from offline use in place.
      await page.reload();
      await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
      await page.waitForFunction(async()=> (await Promise.all(["app-text","app-ui-polish"].map(
        key=>caches.match("./"+key+".js?v="+APP_VERSION)))).every(Boolean));
      await ctx.setOffline(true);
      await page.reload();
      await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
      await open();
      await field("type").selectOption("trade");
      await expect(net.locator("ol li")).toHaveCount(4);
      assert.match(await download("csv"),/INDEC/);
      await field("entity").selectOption("NATO");
      await press("reset");
      await press("next");
      await expect(net.locator("ol li")).toHaveCount(8);
      await ctx.setOffline(false);
      assert.ok(!requests.some(p=>p.includes("/vendor/cesium/")));
      assert.deepEqual(errors,[]);
      console.log("Network OK",prefix,width);
    }finally{await ctx.close();}
  }
}finally{await browser.close();server.close();}
