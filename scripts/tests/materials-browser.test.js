import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { chromium, expect } from "@playwright/test";
import { createLocalSmokeServer } from "../localSmokeServer.js";
import { launchProjectBrowser } from "../lib/browser-launch.js";

const server=createLocalSmokeServer();
server.prependListener("request",req=>{
  if (req.url.startsWith("/GeoRisk/")) req.url=req.url.slice("/GeoRisk".length);
  if (req.url.startsWith("/?")) req.url="/index.html"+req.url.slice(1);
});
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
const browser=await launchProjectBrowser(chromium);
const folder="tmp/materials";
await fs.mkdir(folder,{recursive:true});
const research=JSON.stringify({version:2,projects:[{id:"existing",title:"Mercosur",description:"",
  created:"2026-01-01T00:00:00.000Z",updated:"2026-01-01T00:00:00.000Z",notes:[],reports:[],pins:[],comparisons:[],collections:[{id:"private",title:"Private",references:[{kind:"country",id:"CHL",label:"PRIVATE-LABEL"}]}]}]});
const learning=JSON.stringify({version:1,history:[],active:{ids:["capital:ARG"],answers:[],mode:"practice",date:123,feedback:false}});
try {
  for (const mobile of [false,true]) {
    const base=mobile?"/GeoRisk/":"/";
    const url="http://127.0.0.1:"+server.address().port+base+"?view=data";
    const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:920},
      isMobile:mobile,reducedMotion:"reduce",colorScheme:mobile?"light":"dark"});
    const failures=[];
    const requests=[];
    const pending=new Set();
    page.on("pageerror",error=>failures.push(error.message));
    page.on("request",request=>{
      if(request.url().includes("app-materials")) pending.add(request);
      requests.push(new URL(request.url()).pathname);
    });
    for (const event of ["requestfinished","requestfailed"]) page.on(event,req=>pending.delete(req));
    await page.addInitScript(({learning,research})=>{
      if (!localStorage.getItem("geo-risk-intro-seen")) {
        localStorage.setItem("geo-risk-intro-seen","true");
        localStorage.setItem("geo-risk-research",research);
        localStorage.setItem("geo-risk-learning",learning);
        localStorage.setItem("geo-risk-language","es");
        localStorage.setItem("geo-risk-appearance","system");
      }
      window.teacherTasks=[];
      new PerformanceObserver(list=>window.teacherTasks.push(...list.getEntries().map(e=>e.duration))).observe({type:"longtask"});
    },{learning,research});
    const root=page.locator("#teacher");
    const act=action=>root.locator('[data-teach="'+action+'"]');
    const field=name=>root.locator('[name="'+name+'"]');
    const enter=action=>act(action).press("Enter");
    const learn=async()=>{
      await page.locator("body.workspace-lite #workspace-tools-label").press("Enter");
      await page.locator('[data-workspace="learning"]').press("Enter");
      await page.locator('[data-learn="teacher"]').waitFor();
    };
    const now=()=>page.evaluate(()=>performance.now());
    const open=async()=>{
      const start=await now();
      await page.locator('[data-learn="teacher"]').press("Enter");
      await act("new").waitFor();
      return Math.round(await now()-start);
    };
    const sample=()=>page.evaluate(()=>({dom:document.querySelectorAll("*").length,heap:performance.memory?.usedJSHeapSize,
      tasks:window.teacherTasks,bytes:performance.getEntriesByType("resource").filter(e=>e.name.includes("app-teacher"))
        .reduce((sum,e)=>sum+e.encodedBodySize,0)}));
    const capture=async name=>{
      await page.locator(".product-modal-dialog:visible").evaluate(el=>el.scrollTop=0);
      await page.screenshot({path:folder+"/"+name+(mobile?"-mobile":"")+".png"});
    };
    await page.goto(url);
    await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
    await learn();
    assert.ok(!requests.some(url=>url.includes("app-teacher")));

    await open();
    await enter("template:2");
    await enter("save");
    await expect(root.locator("[data-notice]")).toContainText("guardada");
    await enter("library");
    assert.ok(!requests.some(path=>path.includes("app-materials")));
    const mat=k=>root.locator('[data-mat="'+k+'"]');
    const run=k=>mat(k).press("Enter");
    const start=async()=>{await enter("materials");await mat("new").waitFor();};
    const measure=async fn=>{
      const time=await now();
      await fn();
      return Math.round(await now()-time);
    };
    const state=()=>page.evaluate(()=>({dom:document.querySelectorAll("*").length,heap:performance.memory?.usedJSHeapSize,
      tasks:window.teacherTasks}));
    const preserved=()=>page.evaluate(()=>["geo-risk-learning","geo-risk-research","geo-risk-lessons"].map(k=>localStorage.getItem(k)));
    const original=await preserved();
    await page.evaluate(()=>{performance.clearResourceTimings();window.teacherTasks=[];});
    const before=await state();
    const openMs=await measure(start);
    await expect(root.locator("h3")).toBeFocused();
    await capture("library");
    const loaded=await page.evaluate(()=>performance.getEntriesByType("resource").map(r=>[new URL(r.name).pathname,r.encodedBodySize,r.transferSize]));
    assert.equal(loaded.filter(([url])=>url.includes("app-materials")).length,3);
    await run("from");
    await expect(field("title")).toHaveValue("Economía comparada");
    await run("use");
    await root.locator("summary").press("Enter");
    await field("notes").fill("PRIVATE-NOTES");
    await field("guidance").fill("TEACHER-ONLY");
    await run("down:0");
    await expect(mat("hide:1")).toBeFocused();
    await run("up:1");
    await run("hide:2");
    await run("show:concepts");
    await run("save");
    await expect(root.locator("[data-notice]")).toContainText("guardado");
    await capture("editor");
    await run("share");
    const review=await root.locator("pre").textContent();
    assert.ok(!review.includes("PRIVATE") && review.includes("country:CHL"));
    const file=page.waitForEvent("download");
    await run("download");
    const raw=await fs.readFile(await (await file).path(),"utf8");
    assert.equal(raw,review);
    await run("edit");
    await run("library");
    const payload=JSON.parse(raw);
    payload.material.title='<img src=x onerror=alert(1)>';
    await field("file").setInputFiles({name:"file.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(payload))});
    await expect(field("title")).toHaveValue(payload.material.title);
    await run("save");
    await run("library");
    await expect(root.locator("img")).toHaveCount(0);
    await run("copy:1");
    await run("save");
    await run("library");
    page.once("dialog",d=>d.accept());
    await run("delete:2");
    await expect(mat("open:2")).toHaveCount(0);
    const generateMs=await measure(()=>run("plan:1"));
    await run("save");
    await run("tour");
    const navigationMs=await measure(async()=>{await run("next");await run("prev");});
    await expect(root).toContainText("1810");
    await capture("route");
    await run("edit");
    await run("library");
    const clean=await state();
    const repeats=[];
    for(let i=0;i<3;i++) {await run("home");repeats.push(await measure(start));}
    const last=await state();
    assert.equal(last.dom,clean.dom);
    assert.equal(pending.size,0);
    await page.context().setOffline(true);
    await page.reload();
    await learn();await open();await start();
    await run("open:2");await run("tour");await run("next");
    await expect(root).toContainText("1815");
    await run("edit");
    await run("share");
    const offline=page.waitForEvent("download");
    await run("download");
    assert.ok((await offline).suggestedFilename().endsWith(".json"));
    await run("edit");await run("library");
    const examples=[["open:0","student"],["open:0","teacher"],["plan:3","student"],["plan:3","answers"],
      ["plan:2","student"],["plan:4","student"],["plan:0","sources"]];
    const timings=[];
    for(const [action,view] of examples) {
      await run(action);
      const previewMs=await measure(()=>run("preview:"+view));
      const article=root.locator("article");
      await expect(article).toBeVisible();
      await expect(article).not.toContainText("PRIVATE");
      if(view==="student") await expect(article.locator("strong")).toHaveCount(0);
      if(action==="open:0" && view==="teacher") await expect(article).toContainText("TEACHER-ONLY");
      if(action==="open:0" && view==="student") await expect(article).not.toContainText("TEACHER-ONLY");
      if(view==="answers") await expect(article.locator("strong")).toHaveCount(2);
      if(view==="sources") await expect(article.locator("a").first()).toBeVisible();
      if(action==="plan:3" && view==="student") {
        await expect(article.locator("figure")).toHaveCount(1);
        await expect(article).toContainText("2023");
        await capture("workbook");
      }
      if(action==="plan:4") await expect(article).toContainText("Unión Europea");
      if(!mobile) for(const paper of ["A4","Letter"]) {
        await field("paper").selectOption(paper);
        const printMs=await measure(async()=>{
          await page.emulateMedia({media:"print"});
          await expect(mat("print")).toBeHidden();
          await expect(page.locator("#product-modal")).toHaveCSS("position","static");
        });
        const name=action.replace(":","-")+"-"+view+"-"+paper;
        const pdf=await page.pdf({preferCSSPageSize:true,tagged:true,path:folder+"/"+name+".pdf"});
        const boxes=[...pdf.toString("latin1").matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)];
        const [w,h]=paper==="A4"?[595,842]:[612,792];
        assert.ok(boxes.length && boxes.every(([,x,y])=>Math.abs(x-w)<2 && Math.abs(y-h)<2));
        assert.ok(pdf.includes(Buffer.from("/ToUnicode")));
        timings.push([name,previewMs,printMs,boxes.length]);
        await page.emulateMedia({media:"screen"});
      }
      if(mobile) timings.push([action,view,previewMs]);
      await run("edit");await run("library");
    }
    console.log(JSON.stringify({base,loaded,before,openMs,generateMs,navigationMs,clean,repeats,last,pending:pending.size,timings}));
    await run("new");
    await field("title").fill("Ejercicio");
    await field("goals").fill("Elegir una actividad");
    await run("add");
    await run("save");
    await expect(root.locator("[data-notice]")).toContainText("guardado");
    await page.setViewportSize({width:320,height:600});
    assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.deepEqual(await preserved(),original);
    assert.ok(!requests.some(path=>path.includes("/vendor/cesium/")||path.includes("/vendor/exports/")));
    await page.evaluate(()=>localStorage.setItem("geo-risk-language","en"));
    assert.ok(await page.evaluate(async()=>{
      for(const name of await caches.keys()) {
        const cache=await caches.open(name);
        const req=(await cache.keys()).find(r=>r.url.includes("/history/catalog.json"));
        if(req) return cache.delete(req);
      }
      return false;
    }));
    await page.reload();await learn();await open();await start();await run("open:2");
    await expect(root.locator("[data-notice]")).toContainText("missing");
    await page.context().setOffline(false);
    await page.reload();await learn();await open();await start();await run("open:2");
    await run("tour");
    await expect(root).toContainText("1810");
    assert.deepEqual(failures,[]);
    await page.close();
  }
  console.log("Materials browser OK");
} finally {
  await browser.close();
  server.close();
}
