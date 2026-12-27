import { chromium } from '@playwright/test';
import { createLocalSmokeServer } from './localSmokeServer.js';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const reference = '8d78a37357193c9029fbb4bff4a7eac0367d9984';
const sources = {
  baseline:execFileSync('git',['show',reference+':app-search.js'],{encoding:'utf8'}),
  candidate:readFileSync('app-search.js','utf8')
};
const server=createLocalSmokeServer({root:'dist/public'});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:process.env.CI?'chromium':'chrome'});
try {
  const rows=[];
  for(const width of [1440,390]) {
    let expected;
    for(let i=0;i<5;i++) {
      const order=Object.keys(sources);
      if(i%2) order.reverse();
      for(const key of order) {
        const context=await browser.newContext({viewport:{width,height:width===390?844:980},
          isMobile:width===390,reducedMotion:'reduce',serviceWorkers:'block'});
        try {
          const page=await context.newPage();
          await page.addInitScript(()=>localStorage.setItem('geo-risk-intro-seen','true'));
          let loaded=false;
          await page.route(/\/app-search\.js(?:\?|$)/,route=>{
            loaded=true;
            return route.fulfill({contentType:'application/javascript',body:sources[key]});
          });
          await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?view=data',{waitUntil:'domcontentloaded'});
          await page.waitForFunction(()=>window.GeoRiskUiPolish && countriesData?.USA);
          const {results,...sample}=await page.evaluate(async()=>{
            await ensureDeferredUiModule("search");
            await ensureSearchIndexReady();
            const queries=['a','br','estados unidos','Côte','francia','naciones unidas','zzzz','perú','Brasil'];
            const results=[],times=[];
            for(const q of queries){
              const start=performance.now();
              const items=renderSuggestions(q);
              document.querySelector('#search-suggestions').getBoundingClientRect();
              times.push(performance.now()-start);
              results.push(items.map(x=>[x.value,x.score,x.type]));
            }
            return {results,times,count:suggestionItems.length,dpr:devicePixelRatio,visible:document.visibilityState,
              saveData:navigator.connection?.saveData,screen:[screen.width,screen.height]};
          });
          assert.ok(loaded && sample.count>0 && results.flat().length>0);
          expected??=results;
          assert.deepEqual(results,expected);
          rows.push({key,i,width,...sample});
        } finally {await context.close();}
      }
    }
  }
  console.log(JSON.stringify({reference,browser:browser.version(),rows}));
} finally {await browser.close();server.close();}
