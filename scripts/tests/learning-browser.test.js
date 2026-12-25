import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createLocalSmokeServer } from "../localSmokeServer.js";
import { launchProjectBrowser } from "../lib/browser-launch.js";

const browser=await launchProjectBrowser(chromium);
const server=createLocalSmokeServer();
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const url="http://127.0.0.1:"+server.address().port+"/?view=data";
try {
  for (const mobile of [false,true]) {
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:850},isMobile:mobile,reducedMotion:"reduce"});
    const errors=[];
    page.on("pageerror",error=>errors.push(error.message));
    page.setDefaultTimeout(10000);
    await page.addInitScript(()=>{
      localStorage.setItem("geo-risk-intro-seen","true");
      localStorage.setItem("geo-risk-research","preserve-fixture");
      window.tasks=[];
      new PerformanceObserver(list=>window.tasks.push(...list.getEntries().map(entry=>entry.duration))).observe({type:"longtask"});
    });
    await page.goto(url);
    await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    const root=page.locator("#learning");
    const button=action=>root.locator('[data-learn="'+action+'"]');
    const open=async()=>{
      await page.locator("#workspace-tools-label").press("Enter");
      await page.locator('[data-workspace="learning"]').press("Enter");
      await button("start").waitFor();
    };
    const close=async()=>{
      await page.locator("#product-modal-close").press("Enter");
      await expect(root).toHaveCount(0);
    };
    const sample=()=>page.evaluate(()=>({nodes:document.querySelectorAll("*").length,heap:performance.memory?.usedJSHeapSize,
      tasks:window.tasks,resources:performance.getEntriesByType("resource").filter(e=>e.name.includes("app-learning")).length,
      bytes:performance.getEntriesByType("resource").filter(e=>e.startTime>=performance.getEntriesByName("learning-open")[0]?.startTime)
        .reduce((sum,e)=>sum+e.encodedBodySize,0)}));
    const before=await sample();
    assert.equal(before.resources,0);
    await page.evaluate(()=>{ window.tasks=[]; performance.mark("learning-open"); });
    await open();
    const opened=await sample();
    const openMs=await page.evaluate(()=>performance.measure("learning-visible","learning-open").duration);
    await expect(root.locator("h3")).toBeFocused();
    assert.ok(await root.evaluate(node=>node.scrollWidth<=node.clientWidth+1));
    await root.locator('[name="count"]').selectOption("1");
    await button("start").press("Enter");
    await button("answer:BRA").press("Enter");
    await expect(root.getByRole("status")).toContainText("Buenos Aires");
    await button("country").press("Enter");
    await expect(page.locator("#country-panel-title")).toContainText("Argentina");
    await page.locator("#country-modal-close").press("Enter");
    await open();
    await button("continue").press("Enter");
    await button("next").press("Enter");
    await button("home").press("Enter");
    await root.locator('[name="mode"]').selectOption("review");
    await button("start").press("Enter");
    await button("answer:ARG").press("Enter");
    await page.evaluate(()=>localStorage.setItem("geo-risk-language","en"));
    await page.reload();
    await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
    await open();
    await button("continue").press("Enter");
    await expect(root.getByRole("status")).toContainText("Correct");
    await button("next").press("Enter");
    await button("home").click();
    await root.locator("summary").click();
    const download = page.waitForEvent("download");
    await button("export").click();
    const path = await (await download).path();
    page.once("dialog",dialog=>dialog.accept());
    await root.locator("#learn-import").setInputFiles(path);
    await expect(root.locator("details")).not.toHaveAttribute("open","");
    await expect(root.locator("ol li")).toHaveCount(2);
    await root.locator("summary").click();
    await root.locator("#learn-import").setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from("{")});
    await expect(root).toContainText("Incompatible");
    await expect(root.locator("ol li")).toHaveCount(2);
    await close();
    await page.context().setOffline(true);
    await page.reload();
    await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
    await open();
    await button("area:history").click();
    await root.locator('[name="level"]').selectOption("3");
    await root.locator('[name="count"]').selectOption("1");
    await button("start").click();
    for (const id of ["treaty-paris-1783","may-revolution","tucuman-declaration"]) await button("answer:"+id).click();
    await expect(root.getByRole("status")).toContainText("Correct");
    await button("next").click();
    await button("home").click();
    await root.locator('[name="mode"]').selectOption("exam");
    await root.locator('[name="area"]').selectOption("economy");
    await button("start").click();
    await button("answer:positive").click();
    await button("next").click();
    await expect(root.locator("ol li")).toHaveCount(1);
    await button("home").click();
    await root.locator('[name="mode"]').selectOption("theme");
    await root.locator('[name="area"]').selectOption("politics");
    await root.locator('[name="level"]').selectOption("2");
    await button("start").click();
    await button("answer:yes").click();
    await expect(root.getByRole("status")).toContainText("Correct");
    await button("next").click();
    await close();
    const clean=await sample();
    for(let i=0;i<3;i++) { await open(); await close(); }
    const after=await sample();
    assert.equal(after.nodes,clean.nodes);
    assert.equal(await page.evaluate(()=>localStorage.getItem("geo-risk-research")),"preserve-fixture");
    assert.equal(await page.evaluate(()=>performance.getEntriesByType("resource").some(e=>e.name.includes("/vendor/cesium/"))),false);
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({mobile,before,openMs,opened,clean,after}));
    await page.context().setOffline(false);
    await page.evaluate(()=>localStorage.setItem("geo-risk-learning",'{"version":99}'));
    await page.reload();
    await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
    await open();
    await expect(root.getByRole("alert")).toContainText("Memory only");
    await button("start").click();
    assert.equal(await page.evaluate(()=>localStorage.getItem("geo-risk-learning")),'{"version":99}');
    await button("home").click();
    await root.locator("summary").click();
    page.once("dialog",dialog=>dialog.accept());
    await button("reset").click();
    await page.evaluate(()=>{
      const original=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value) {
        if (key==="geo-risk-learning") throw new DOMException("Quota","QuotaExceededError");
        original.call(this,key,value);
      };
    });
    await button("start").click();
    await expect(root.getByRole("alert")).toContainText("Memory only");
    await close();
    assert.equal(await page.evaluate(()=>localStorage.getItem("geo-risk-research")),"preserve-fixture");
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
