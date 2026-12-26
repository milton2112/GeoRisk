import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createLocalSmokeServer } from './localSmokeServer.js';

const directory = '.cache/cycle9b/panels';
await mkdir(directory, { recursive:true });
const server = createLocalSmokeServer({ root:'dist/public' });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ channel:'chrome' });
const results = [];

try {
  for (const mode of ['data', 'map']) {
    const context = await browser.newContext({ viewport:{width:1440,height:980}, reducedMotion:'reduce', serviceWorkers:'block' });
    const address = `http://127.0.0.1:${server.address().port}/index.html${mode === 'data' ? '?view=data' : ''}`;
    try {
      const page = await context.newPage();
      await page.route('https://services.arcgisonline.com/**', route => route.abort());
      await page.route('https://tile.openstreetmap.org/**', route => route.abort());
      await page.addInitScript(() => localStorage.setItem('geo-risk-intro-seen','true'));
      await page.goto(address, { waitUntil:'domcontentloaded' });
      await page.waitForFunction(mode => Boolean(window.GeoRiskUiPolish && countriesData?.USA &&
        (mode === 'data' ? document.body.classList.contains('workspace-lite') : viewer && bootMetrics.completedAt)), mode);
      await page.evaluate(()=>{
        window.counters={frames:0,requests:0,tasks:[]};
        new PerformanceObserver(list=>counters.tasks.push(...list.getEntries().map(t=>[t.startTime,t.duration]))).observe({type:'longtask'});
        if(viewer){
          viewer.scene.postRender.addEventListener(()=>counters.frames++);
          const original=viewer.scene.requestRender;
          viewer.scene.requestRender=function(...args){counters.requests++;return original.apply(this,args);};
        }
      });
      const press=key=>page.locator(key).first().press('Enter');
      const action=async(name,fn)=>{
        const read=()=>page.evaluate(()=>[performance.now(),counters.frames,counters.requests,document.querySelectorAll('*').length]);
        const before=await read();
        await fn();
        const after=await read();
        await page.waitForTimeout(450);
        const end=await read();
        const tasks=await page.evaluate(s=>counters.tasks.filter(([start])=>start>=s),before[0]);
        results.push({name,mode,ms:after[0]-before[0],frames:end[1]-before[1],requests:end[2]-before[2],nodes:end[3],tasks});
      };
      for(let i=0;i<5;i++){
        const code=['USA','GBR','FRA','USA','GBR'][i];
        await action(code,async()=>{
          await page.evaluate(c=>openCountryByCode(c),code);
          await page.waitForFunction(c=>currentPanelState.code===c&&!countriesData[c].metadata.isIndex,code);
        });
        for(const section of ['relations','military','general']) await action(section,()=>page.evaluate(s=>activateCountrySection('country-section-'+s),section));
        await press('#country-modal-close');
        await action('learning',()=>page.evaluate(()=>openLearning()));
        await action('teacher',()=>press('[data-learn="teacher"]'));
        await action('materials',()=>press('[data-teach="materials"]'));
        await page.locator('[data-mat="new"]').waitFor();
        await action('close',()=>page.evaluate(()=>closeProductModal()));
        await action('idle',async()=>{});
      }
      assert.equal(await page.evaluate(()=>Boolean(viewer)),mode==='map');
    } finally {await context.close();}
  }
} finally {
  await writeFile(directory+'/samples.json',JSON.stringify(results));
  await browser.close();
  server.close();
}
