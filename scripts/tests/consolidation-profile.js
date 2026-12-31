// One-off diagnostic for PR 60, run after the official checkpoint, outside acceptance.
import { launchPerformanceBrowser, PERFORMANCE_PROFILES, performanceEnvironment } from "../lib/browser-performance.js";
import { createLocalSmokeServer } from "../localSmokeServer.js";
const server = createLocalSmokeServer();
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const browser = await launchPerformanceBrowser();
console.log("probe-env", JSON.stringify(performanceEnvironment()));
try {
  for (const profile of PERFORMANCE_PROFILES) {
    const { viewport, isMobile, cpuSlowdown } = profile;
    for (let i = 0; i < 3; i++) for (const map of i % 2 ? [false, true] : [true, false]) {
      const ctx = await browser.newContext({ viewport, isMobile, hasTouch:isMobile, deviceScaleFactor:1, serviceWorkers:"block" });
      try {
        const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
        await cdp.send("Network.setCacheDisabled", {cacheDisabled:true});
        await cdp.send("Emulation.setCPUThrottlingRate", {rate:cpuSlowdown});
        await page.addInitScript(() => {
          localStorage.setItem("geo-risk-intro-seen","true");
          performance.setResourceTimingBufferSize(1500);
          window.costs = [];
          new PerformanceObserver(list => costs.push(...list.getEntries().map(e=>e.duration))).observe({type:"longtask"});
        });
        await page.goto("http://127.0.0.1:"+server.address().port+"/?"+(map?"performance-measurement=1":"view=data"));
        if (map) await page.waitForFunction(()=>typeof viewer !== "undefined" && viewer?.scene?.canvas &&
          countryLayers.has("ARG") && countryLayers.has("ESP") && !document.body.classList.contains("globe-loading"));
        else await page.locator("body.workspace-lite #workspace-tools-label").waitFor();
        const sample = await page.evaluate(async map=>{
          const scene = map ? viewer.scene : null, gl = scene?.context?._gl;
          const ext = gl?.getExtension("WEBGL_debug_renderer_info");
          const ready = performance.now(), startupMax = Math.max(0,...costs);
          costs.length = 0;
          let frames = 0;
          const off = scene?.postRender.addEventListener(()=>frames++);
          await new Promise(resolve=>{
            function tick(){
              if(performance.now()-ready>=4000) return resolve();
              if(scene){
                if(scene.mode===Cesium.SceneMode.SCENE2D) viewer.camera.moveRight(60000);
                else viewer.camera.rotateRight(.003);
                scene.requestRender();
              }
              requestAnimationFrame(tick);
            }
            tick();
          });
          off?.();
          const ms = performance.now()-ready;
          const resources = performance.getEntriesByType("resource");
          return {ready,ms,frames,fps:map?frames*1000/ms:null,scale:map?viewer.resolutionScale:null,
            renderer:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):null,
            labels:map?labelMode:null,tiles:scene?.globe.tilesLoaded,
            requests:resources.length,bytes:resources.reduce((n,r)=>n+r.transferSize,0),
            geometry:resources.filter(r=>r.name.includes(".geo.json")).map(r=>[r.duration,r.transferSize]),
            engine:resources.find(r=>r.name.includes("/cesium/engine.js"))?.duration,
            deferred:resources.filter(r=>/app-(analytics|regions|relations|learning|research)/.test(r.name)).length,
            startupMax,activeMax:Math.max(0,...costs)};
        },map);
        console.log("probe-230", JSON.stringify({i,map,isMobile,...sample}));
      } finally { await ctx.close(); }
    }
  }
} finally { await browser.close(); server.close(); }
