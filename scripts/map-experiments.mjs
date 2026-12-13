import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { cpus, platform, totalmem } from 'node:os';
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
  cores:cpus().length, bytesOfRam:totalmem(), viewport:[1000,720], motion:'reduce', saveData:false,
  cache:'fresh context and no service worker; same page for the two active windows', network:'loopback; external basemap blocked', samples:[] };
const factors = ['control','resolution','geometry','labels'];
const exportReport = () => fs.writeFile('reports/map-experiments.json', JSON.stringify(report,null,2)+'\n');
try {
  for (let trial=0; trial<5; trial++) {
    const order = factors.map((_, index)=>factors[(index+trial)%factors.length]);
    if (trial%2) order.reverse();
    for (const factor of order) {
      const context = await browser.newContext({ viewport:{width:1000,height:720}, deviceScaleFactor:1, reducedMotion:'reduce', serviceWorkers:'block' });
      try {
        const page = await context.newPage();
        await page.route('https://services.arcgisonline.com/**', route=>route.abort());
        await page.route('https://tile.openstreetmap.org/**', route=>route.abort());
        await page.addInitScript(mode=>{
          localStorage.setItem('geo-risk-intro-seen','true');
          localStorage.setItem('geo-risk-label-mode',mode);
        },factor==='labels'?'none':'countries');
        let geometryBytes;
        await page.route(/\/data\/world_countries_simplified\.geo\.json(?:\?|$)/,async route=>{
          const response = factor==='geometry' ? await route.fetch({url:`${origin}/data/world_countries.geo.json`}) : await route.fetch();
          geometryBytes = (await response.body()).length;
          await route.fulfill({response});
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
          viewer.imageryLayers.removeAll(true);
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
                const next=Math.min(duration/2600,1);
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
            const fixed=await capture(false);
            const moving=await capture(true);
            await settle();
            return {renderer,readyMs,pixels:initialPixels,afterPixels:pixels(),dpr:devicePixelRatio,sceneMode:currentMapMode,
              geometryEntities:activeGeoJsonDataSource.entities.values.length, labelsTotal:labelEntities.length, fixed,moving,longTasks,
              transferBytes:performance.getEntriesByType('resource').reduce((total,item)=>total+item.transferSize,0)};
          } finally {observer.disconnect();restore();}
        },factor);
        assert.ok(geometryBytes>0);
        assert.ok(observation.fixed.frames>0&&observation.moving.frames>0);
        assert.deepEqual(observation.pixels,observation.afterPixels);
        if (trial===0) {
          const screenshot = await page.evaluate(async variant => {
            const scene = viewer.scene;
            const scale = variant === 'resolution' ? 0.38 : 0.6;
            viewer.resolutionScale = scale;
            viewer.forceResize();
            const remove = scene.preUpdate.addEventListener(() => {
              if (viewer.resolutionScale !== scale) {
                viewer.resolutionScale = scale;
                viewer.forceResize();
              }
            });
            window.releaseScreenshotScale = remove;
            viewer.camera.setView({ destination: Cesium.Cartesian3.fromDegrees(-60,-30,11000000) });
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            isCameraNavigating = false;
            renderMapLabels();
            await new Promise(resolve => {
              const done = scene.postRender.addEventListener(() => { done(); resolve(); });
              scene.requestRender();
            });
            return { pixels:[scene.canvas.width,scene.canvas.height], labelsVisible:labelEntities.filter(label=>label.show).length,
              camera:Cesium.Cartesian3.clone(viewer.camera.positionWC) };
          }, factor);
          assert.deepEqual(screenshot.pixels, observation.pixels);
          observation.screenshot = screenshot;
          await page.screenshot({path:`reports/map-experiments-${factor}.png`});
          await page.evaluate(() => { window.releaseScreenshotScale(); delete window.releaseScreenshotScale; });
        }
        if (factor==='control'&&trial===0) {
          const layout=await page.evaluate(async()=>{
            const canvas=viewer.scene.canvas;
            const dimensions=()=>[canvas.width,canvas.height];
            const settled=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
            const events=[];
            const observe=new ResizeObserver(()=>events.push(dimensions()));
            observe.observe(canvas);
            await settled();
            const before=dimensions(), measures=[];
            const layoutStep=async (name, action) => {
              const eventStart=events.length;
              const started=performance.now();
              let frames=0;
              const stop=viewer.scene.postRender.addEventListener(()=>frames++);
              try { await action(); await settled(); }
              finally { stop(); }
              measures.push({name,pixels:dimensions(),observer:events.slice(eventStart),frames,elapsedMs:performance.now()-started});
            };
            try {
              await layoutStep('country-open',()=>openCountryByCode('ARG'));
              await layoutStep('country-close',()=>closeCountryModal());
              await layoutStep('tools-open',()=>document.querySelector('#map-toolbar > summary').click());
              await layoutStep('tools-close',()=>document.querySelector('#map-toolbar > summary').click());
              return {before,measures};
            } finally { observe.disconnect(); }
          });
          report.resize=layout;
        }
        const sample={trial,factor,geometryBytes,heap,...observation};
        report.samples.push(sample);
        console.log(JSON.stringify(sample));
      } finally { await context.close(); }
    }
  }
  assert.equal(report.samples.length,20);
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
