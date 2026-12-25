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
const folder="tmp/teacher";
await fs.mkdir(folder,{recursive:true});
const research=JSON.stringify({version:2,projects:[{id:"existing",title:"Mercosur",description:"",
  created:"2026-01-01T00:00:00.000Z",updated:"2026-01-01T00:00:00.000Z",notes:[],reports:[],pins:[],comparisons:[],collections:[]}]});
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
      if(request.url().includes("app-teacher")) pending.add(request);
      requests.push(new URL(request.url()).pathname);
    });
    for (const event of ["requestfinished","requestfailed"]) page.on(event,req=>pending.delete(req));
    await page.addInitScript(({learning,research})=>{
      if (!localStorage.getItem("geo-risk-intro-seen")) {
        localStorage.setItem("geo-risk-intro-seen","true");
        localStorage.setItem("geo-risk-research",research);
        localStorage.setItem("geo-risk-learning",learning);
        localStorage.setItem("geo-risk-language","es");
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
    await page.evaluate(()=>window.teacherTasks=[]);
    const before=await sample();
    const mark=requests.length;
    const openMs=await open();
    await expect(root.locator("h3")).toBeFocused();
    await capture("library");
    const first=await sample();
    console.log("Requests at lesson opening",requests.slice(mark));
    const loaded=requests.filter(url=>url.includes("app-teacher"));
    assert.equal(new Set(loaded).size,3);
    await enter("new");
    await field("title").fill("Argentina y Brasil");
    await field("goals").fill("Identificar las capitales");
    await field("area").selectOption("geo");
    await field("level").selectOption("1");
    await field("quantity").fill("20");
    await enter("batch");
    await expect(root.getByRole("status")).toContainText("Reducí");
    await field("quantity").fill("2");
    await enter("batch");
    await enter("down:0");
    await expect(act("remove:1")).toBeFocused();
    await enter("up:1");
    await enter("remove:1");
    await enter("add");
    await enter("save");
    await expect(root.getByRole("status")).toContainText("guardada");
    await enter("library");
    await enter("copy:0");
    await field("title").fill("Copia de práctica");
    await enter("save");
    await enter("library");
    page.once("dialog",d=>d.accept());
    await enter("delete:1");
    await expect(act("open:1")).toHaveCount(0);
    await enter("template:2");
    await field("title").fill("Economía comparada");
    await root.locator("summary").click();
    await field("notes").fill("NOTA-PRIVADA");
    await root.locator("summary").click();
    await enter("save");
    await capture("planner");
    await enter("share");
    await expect(root.locator("pre")).not.toContainText("NOTA-PRIVADA");
    const file=page.waitForEvent("download");
    await enter("download");
    const path=await (await file).path();
    const exported=JSON.parse(await fs.readFile(path,"utf8"));
    assert.ok(!Object.hasOwn(exported.lesson,"notes") && !Object.hasOwn(exported.lesson,"results"));
    await enter("edit");
    await enter("library");
    exported.lesson.title='<img src=x onerror=alert(1)>';
    await root.locator("[data-import-lesson]").setInputFiles({name:"class.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(exported))});
    await expect(field("title")).toHaveValue(exported.lesson.title);
    await expect(root.locator("img")).toHaveCount(0);
    await enter("save");
    await enter("library");
    await expect(act("open:2")).toBeVisible();
    await enter("open:1");
    const prep=await now();
    await enter("start");
    const prepareMs=Math.round(await now()-prep);
    await expect(root.locator("strong")).toHaveCount(0);
    await expect(root.locator("a, [data-teach=review]")).toHaveCount(0);
    await capture("assessment");
    for (let i=0;i<3;i++) {
      await expect(root.locator("a, strong")).toHaveCount(0);
      await enter("answer:0");
    }
    await enter("review");
    await expect(root.locator("strong")).toHaveCount(3);
    await enter("edit");
    await enter("slides");
    await expect(page.locator("body")).toHaveClass(/presentation-mode/);
    const slideTime=await now();
    await enter("forward");
    await enter("previous");
    const navigationMs=Math.round(await now()-slideTime);
    await capture("presentation");
    await enter("edit");
    await expect(field("title")).toHaveValue("Economía comparada");
    await expect(page.locator("body")).not.toHaveClass(/presentation-mode/);
    await enter("library");
    const clean=await sample();
    const repeats=[];
    for (let i=0;i<3;i++) { await enter("exit"); repeats.push(await open()); }
    const last=await sample();
    assert.equal(last.dom,clean.dom);
    assert.equal(pending.size,0);
    console.log(JSON.stringify({base,loaded,before,openMs,first,prepareMs,navigationMs,clean,repeats,last,pending:pending.size}));
    await page.evaluate(()=>localStorage.setItem("geo-risk-language","en"));
    await page.context().setOffline(true);
    await page.reload();
    await learn();
    await open();
    await expect(root.locator("h3")).toHaveText("Teaching workspace");
    await enter("open:1");
    await enter("slides");
    await enter("forward");
    await enter("edit");
    await enter("share");
    const offlineFile=page.waitForEvent("download");
    await enter("download");
    assert.ok((await offlineFile).suggestedFilename().endsWith(".json"));
    await enter("edit");
    await root.locator("summary").press("Enter");
    await field("description").fill("Offline");
    await enter("save");
    await expect(root.getByRole("status")).toContainText("saved");
    for (const kind of ["plan","questions","solutions","references"]) {
      await enter("preview:"+kind);
      const article=root.locator("article");
      await expect(article).not.toContainText("NOTA-PRIVADA");
      if (kind==="questions") await expect(article.locator("strong,a")).toHaveCount(0);
      if (kind==="solutions") await expect(article.locator("strong")).toHaveCount(3);
      if (!mobile) {
        for (const paper of ["A4","Letter"]) {
          await field("paper").selectOption(paper);
          await page.emulateMedia({media:"print"});
          await expect(page.locator("#product-modal")).toHaveCSS("position","static");
          await expect(act("print")).toBeHidden();
          const pdf=await page.pdf({preferCSSPageSize:true,tagged:true,path:folder+"/"+kind+"-"+paper+".pdf"});
          assert.ok(pdf.length>5000 && pdf.includes(Buffer.from("/ToUnicode")));
          const boxes=[...pdf.toString("latin1").matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)];
          const [w,h]=paper==="A4"?[595,842]:[612,792];
          assert.ok(boxes.length && boxes.every(([,x,y])=>Math.abs(x-w)<2 && Math.abs(y-h)<2));
          await page.emulateMedia({media:"screen"});
        }
      }
      await enter("edit");
    }
    await expect(field("notes")).toHaveValue("NOTA-PRIVADA");
    await page.setViewportSize({width:mobile?320:683,height:600});
    await page.addStyleTag({content:"html { font-size:200% !important; }"});
    assert.ok(await root.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.ok(!requests.some(path=>path.includes("/vendor/cesium/")));
    assert.ok(!requests.some(path=>path.includes("/vendor/exports/")));
    assert.deepEqual(await page.evaluate(()=>["geo-risk-learning","geo-risk-research"].map(key=>localStorage.getItem(key))),[learning,research]);
    assert.ok(await page.evaluate(async()=>{
      for(const name of await caches.keys()){
        const cache=await caches.open(name);
        const request=(await cache.keys()).find(req=>req.url.includes("/history/catalog.json"));
        if(request) return cache.delete(request);
      }
      return false;
    }));
    await page.reload();
    await learn();
    await open();
    await expect(act("template:1")).toContainText("0 / 3");
    await enter("template:1");
    await enter("start");
    await expect(root.locator("[data-notice]")).toContainText("unavailable");
    assert.deepEqual(failures,[]);
    await page.close();
  }
  console.log("Teacher browser checks passed at / and /GeoRisk/");
} finally {
  await browser.close();
  server.close();
}
