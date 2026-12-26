import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { cpus, platform, totalmem, freemem } from 'node:os';
import { chromium } from '@playwright/test';
import { createLocalSmokeServer } from './localSmokeServer.js';

const server = createLocalSmokeServer({ root: 'dist/public' });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
const channel = process.env.CI ? 'chromium' : 'chrome';
const browser = await chromium.launch({ channel, headless: true,
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const report = { revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding:'utf8' }).trim(),
  run:process.env.GITHUB_RUN_ID || null, channel, browser:browser.version(), platform:platform(), cpu:cpus()[0].model,
  cores:cpus().length, node:process.version, free:freemem(), bytesOfRam:totalmem(), viewport:[1000,720], motion:'reduce', saveData:false,
  cache:'fresh context and no service worker; same page for the two active windows', network:'loopback; external basemap blocked', samples:[] };
const factors = ['control','resolution','geometry','labels','dpr','mobile','hiddenLayer'];
const exportReport = () => fs.writeFile('reports/map-experiments.json', JSON.stringify(report,null,2)+'\n');
try {
  for (let trial=0; trial<5; trial++) {
    const order = factors.map((_, index)=>factors[(index+trial)%factors.length]);
    if (trial%2) order.reverse();
    for (const factor of order) {
      const mobile = factor==="mobile";
      const context = await browser.newContext({ viewport:mobile?{width:390,height:844}:{width:1000,height:720}, isMobile:mobile, hasTouch:mobile, deviceScaleFactor:factor==="dpr"?2:1, reducedMotion:'reduce', serviceWorkers:'block' });
      try {
        const page = await context.newPage();
        await page.route('https://services.arcgisonline.com/**', route=>route.abort());
        await page.route('https://tile.openstreetmap.org/**', route=>route.abort());
        await page.addInitScript(mode=>{
          window.probe={tasks:[],gl:[],workers:[]};
          new PerformanceObserver(list=>probe.tasks.push(...list.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask'});
          const get=HTMLCanvasElement.prototype.getContext;
          HTMLCanvasElement.prototype.getContext=function(type,...args){
            const t=performance.now(),ctx=get.call(this,type,...args);
            if(type.includes("webgl")) probe.gl.push([t,performance.now()-t]);
            return ctx;
          };
          window.Worker=class extends Worker {
            constructor(...args){
              super(...args);
              const pair=[performance.now()];
              probe.workers.push(pair);
              this.addEventListener('message',()=>pair.push(performance.now()),{once:true});
            }
          };
          localStorage.setItem('geo-risk-intro-seen','true');
          localStorage.setItem('geo-risk-label-mode',mode);
        },factor==='labels'?'none':'countries');
        let geometryBytes;
        await page.route(/\/data\/world_countries_simplified\.geo\.json(?:\?|$)/,async route=>{
          const response = factor==='geometry' ? await route.fetch({url:`${origin}/data/world_countries.geo.json`}) : await route.fetch();
          geometryBytes = (await response.body()).length;
          await route.fulfill({response});
        });
        await page.route(/\/vendor\/cesium\/engine\.js(?:\?|$)/,async route=>{
          const response=await route.fetch();
          const body='probe.engineStart=performance.now();\n'+await response.text()+'\nprobe.engineEnd=performance.now();';
          await route.fulfill({response,body});
        });
        await page.route(/\/script\.js(?:\?|$)/,async route=>{
          const response=await route.fetch();
          const source=await response.text();
          const body=source.replace('viewer = new Cesium.Viewer','probe.viewerStart=performance.now(); viewer = new Cesium.Viewer')
            .replace('viewer.scene.useDepthPicking = false;', `probe.viewerEnd=performance.now();
              const first=viewer.scene.postRender.addEventListener(()=>{probe.firstFrame=performance.now();first();});
              viewer.scene.useDepthPicking = false;`);
          await route.fulfill({response,body:body.replace('function renderMapLabels() {',`
            function renderMapLabels(){
              const t=performance.now();
              try {return measuredLabels();}
              finally {probe.labelsMs=(probe.labelsMs||0)+performance.now()-t;}
            }
            function measuredLabels() {`)});
        });
        await page.goto(`${origin}/index.html`,{waitUntil:'domcontentloaded'});
        await page.waitForFunction(()=>!document.body.classList.contains('globe-loading')&&countryLayers.has('ARG')&&bootMetrics.completedAt>0);
        const session = await context.newCDPSession(page);
        await session.send('HeapProfiler.collectGarbage');
        const heap = (await session.send('Runtime.getHeapUsage')).usedSize;
        const observation = await page.evaluate(async variant=>{
          const scene=viewer.scene;
          const gl=scene.canvas.getContext('webgl2')||scene.canvas.getContext('webgl');
          const extension=gl.getExtension('WEBGL_debug_renderer_info');
          const renderer=extension&&gl.getParameter(extension.UNMASKED_RENDERER_WEBGL);
          if (!renderer?.includes('SwiftShader')) throw new Error('Expected a live SwiftShader context');
          const engine=performance.getEntriesByType('resource').find(e=>e.name.includes('/cesium/engine.js'));
          const startup={probe,steps:bootMetrics.steps,ready:bootMetrics.completedAt,visibility:document.visibilityState,
            screen:[screen.width,screen.height],viewport:[innerWidth,innerHeight],saveData:navigator.connection?.saveData,
            engine:engine&&[engine.startTime,engine.responseEnd,engine.transferSize],layers:viewer.imageryLayers.length};
          viewer.imageryLayers.removeAll(true);
          if(variant==='hiddenLayer') activeGeoJsonDataSource.show=false;
          const scale=variant==='resolution'?0.38:0.6;
          viewer.resolutionScale=scale;
          viewer.forceResize();
          const restore=scene.preUpdate.addEventListener(()=>{
            if (viewer.resolutionScale!==scale) {
              viewer.resolutionScale=scale;
              viewer.forceResize();
            }
          });
          const position=()=>viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(-60,-30,11000000)});
          const readyMs=Math.round(bootMetrics.completedAt-bootMetrics.startedAt);
          const pixels=()=>[scene.canvas.width,scene.canvas.height];
          const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          const capture=async moving=>{
            position();
            await settle();
            isCameraNavigating=false;
            renderMapLabels();
            const start=performance.now(), times=[];
            const off=scene.postRender.addEventListener(()=>times.push(performance.now()));
            let distance=0;
            const elapsed=await new Promise(resolve=>{
              const frame=now=>{
                const duration=now-start;
                const next=Math.min(duration/1500,1);
                if (moving) viewer.camera.rotateRight((next-distance)*0.025);
                distance=next;
                scene.requestRender();
                if (next<1) requestAnimationFrame(frame);
                else resolve(duration);
              };
              requestAnimationFrame(frame);
            });
            off();
            return {start,elapsed,frames:times.length,fps:times.length/elapsed*1000,labelsVisible:labelEntities.filter(label=>label.show).length,
              gapsMs:times.slice(1).map((time,index)=>time-times[index])};
          };
          const longTasks=[];
          const observer=new PerformanceObserver(list=>longTasks.push(...list.getEntries().map(task=>({time:task.startTime,ms:task.duration}))));
          observer.observe({type:'longtask'});
          try {
            const initialPixels=pixels();
            const demand=[];
            const observe=async (name,action)=>{
              let frames=0,requests=0;
              const off=scene.postRender.addEventListener(()=>frames++);
              const original=scene.requestRender;
              scene.requestRender=function(...args){requests++;return original.apply(this,args);};
              const start=performance.now();
              try {
                await action();
                await new Promise(r=>setTimeout(r,700));
                demand.push({name,frames,requests,ms:performance.now()-start});
              } finally {off();scene.requestRender=original;}
            };
            await settle();
            await observe('idle',()=>{});
            await observe('select',()=>openCountryByCode('ARG'));
            await observe('close',()=>closeCountryModal());
            await observe('resize',()=>viewer.forceResize());
            await observe('settled',()=>{});
            const fixed=await capture(false);
            const moving=await capture(true);
            await settle();
            return {startup,demand,renderer,readyMs,pixels:initialPixels,afterPixels:pixels(),dpr:devicePixelRatio,sceneMode:currentMapMode,
              geometryEntities:activeGeoJsonDataSource.entities.values.length, labelsTotal:labelEntities.length, fixed,moving,longTasks,
              transferBytes:performance.getEntriesByType('resource').reduce((total,item)=>total+item.transferSize,0)};
          } finally {observer.disconnect();restore();}
        },factor);
        assert.ok(geometryBytes>0);
        assert.ok(observation.startup.probe.firstFrame && observation.startup.probe.engineEnd);
        assert.ok(observation.fixed.frames>0&&observation.moving.frames>0);
        assert.deepEqual(observation.pixels,observation.afterPixels);
        const sample={trial,factor,geometryBytes,heap,...observation};
        report.samples.push(sample);
        console.log(trial,factor,sample.readyMs);
      } finally { await context.close(); }
    }
  }
  assert.equal(report.samples.length,5*factors.length);
  const control=report.samples.find(sample=>sample.factor==='control');
  assert.ok(report.samples.filter(sample=>sample.factor==='resolution').every(sample=>sample.pixels[0]<control.pixels[0]));
  assert.ok(report.samples.filter(sample=>sample.factor==='geometry').every(sample=>sample.geometryBytes>control.geometryBytes));
  assert.ok(report.samples.filter(sample=>sample.factor==='labels').every(sample=>sample.labelsTotal===0));
  assert.ok(control.fixed.labelsVisible>0);
  report.status='passed';
} catch (error) {
  report.status='failed';
  report.error=error.message;
  throw error;
} finally {
  await exportReport();
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
