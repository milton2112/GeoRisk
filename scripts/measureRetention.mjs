import assert from 'node:assert/strict';
import { createWriteStream } from 'node:fs';
import { finished } from 'node:stream/promises';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createLocalSmokeServer } from './localSmokeServer.js';

const directory = '.cache/cycle9b/retention';
await mkdir(directory, { recursive:true });
const server = createLocalSmokeServer({ root:'dist/public' });
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const browser = await chromium.launch({ channel:'chrome' });
const results = [];

async function snapshot(session, name) {
  const file = `${directory}/${name}.heapsnapshot`;
  const stream = createWriteStream(file);
  const chunk = ({ chunk }) => stream.write(chunk);
  const drained = finished(stream);
  session.on('HeapProfiler.addHeapSnapshotChunk', chunk);
  try { await session.send('HeapProfiler.takeHeapSnapshot', { captureNumericValue:false }); }
  finally { session.off('HeapProfiler.addHeapSnapshotChunk', chunk); stream.end(); await drained; }
  return file;
}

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
      const cdp = await context.newCDPSession(page);
      const rows = [], timings = [];
      const timed = async (name,action) => {
        const start = performance.now();
        await action();
        timings.push([name, Math.round(performance.now()-start)]);
      };
      const press = key => page.locator(key).first().press('Enter');
      const learn = async () => {
        await page.evaluate(() => openLearning());
        await page.locator('[data-learn="teacher"]').waitFor();
      };
      const close = () => page.evaluate(() => closeProductModal());
      const environment = await page.evaluate(()=>({dpr:devicePixelRatio, screen:[screen.width,screen.height],
        saveData:navigator.connection?.saveData, visible:document.visibilityState}));
      await cdp.send('DOM.enable');
      const collect = async step => {
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        await cdp.send('HeapProfiler.collectGarbage');
        const { usedSize } = await cdp.send('Runtime.getHeapUsage');
        const counters = await cdp.send('Memory.getDOMCounters');
        const detached = await cdp.send('DOM.getDetachedDomNodes').then(data => data.detachedNodes.map(entry => ({
          root:entry.treeNode.nodeName, retainedDescendants:entry.retainedNodeIds.length
        })), error => ({ unavailable:error.message }));
        return {step, storage:await page.evaluate(()=>JSON.stringify(localStorage).length), usedSize, counters, workers:page.workers().length, detached};
      };
      const visit = async code => {
        await page.evaluate(code => openCountryByCode(code), code);
        await page.waitForFunction(code => currentPanelState.code === code && !countriesData[code].metadata.isIndex, code);
        await page.locator('[data-country-nav="country-section-military"]').press('Enter');
        await page.locator('#country-section-military[open] :is([data-conflict-filter], [data-conflict-key])').first().waitFor({state:'attached'});
        await page.locator('[data-country-nav="country-section-general"]').press('Enter');
        await page.locator('#country-modal-close').press('Enter');
        assert.equal(await page.locator('#country-modal').isVisible(), false);
      };
      rows.push(await collect('ready'));
      for (let loop=0; loop<10; loop++) {
        for (const country of ['USA','GBR','FRA']) await timed(country,()=>visit(country));
        await timed('series',()=>page.evaluate(()=>openSeriesComparison(['USA','GBR','FRA','ARG','BRA'])));
        await close();
        await timed('research',()=>page.evaluate(()=>openResearch()));
        await close();
        await timed('learning', learn);
        await timed('activity',()=>press('[data-learn="start"]'));
        await close();
        await learn();
        await timed('teacher',async()=>{
          await press('[data-learn="teacher"]');
          await page.locator('[data-teach="new"]').waitFor();
        });
        await timed('materials',async()=>{
          await press('[data-teach="materials"]');
          await page.locator('[data-mat="new"]').waitFor();
        });
        await close();
        const measurement = await collect(`close-${loop+1}`);
        if (loop === 0 || loop === 9) measurement.snapshot = await snapshot(cdp, `${mode}-close-${loop+1}`);
        rows.push(measurement);
      }
      results.push({mode, environment, rows, timings});
      await writeFile(`${directory}/observations.json`, JSON.stringify({browser:browser.version(), viewport:[1440,980], results},null,2));
    } finally {await context.close();}
  }
} finally {await browser.close();await new Promise(resolve => server.close(resolve));}
