import {chromium} from '@playwright/test';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createLocalSmokeServer} from './localSmokeServer.js';

const reference='8d78a37357193c9029fbb4bff4a7eac0367d9984';
const script=execFileSync('git',['show',reference+':script.js'],{encoding:'utf8'});
const old=script.slice(script.indexOf('function buildConflictGroups('),script.indexOf('function matchesConflictFilter('))
  .replace('function buildConflictGroups(', 'function referenceGroups(');
const candidate=readFileSync('script.js','utf8');
const countries=JSON.parse(readFileSync('data/countries_full.json','utf8'));
const server=createLocalSmokeServer({root:'dist/public'});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({serviceWorkers:'block',reducedMotion:'reduce'});
  await page.route(/\/script\.js(?:\?|$)/,route=>route.fulfill({contentType:'application/javascript',body:candidate+'\n'+old}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?view=data',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.GeoRiskUiPolish && countriesData?.USA);
  const result=await page.evaluate(async profiles=>{
    await loadRuntimeCuration();
    await ensureConflictAliasesLoaded();
    const rows=[];
    for(const [code,country] of Object.entries(profiles)){
      const items=getConflictsSinceFormation(country);
      const a=referenceGroups(items),b=buildConflictGroups(items);
      if(JSON.stringify(a)!==JSON.stringify(b)) throw Error(code);
      if(!['USA','GBR','FRA'].includes(code)) continue;
      const timings={baseline:[],candidate:[]};
      for(let i=0;i<5;i++){
        const calls=Object.entries({baseline:referenceGroups,candidate:buildConflictGroups});
        if(i%2) calls.reverse();
        for(const [key,fn] of calls){
          const start=performance.now();
          fn(items);
          timings[key].push(performance.now()-start);
        }
      }
      rows.push({code,count:items.length,timings});
    }
    return {profiles:Object.keys(profiles).length,rows};
  },countries);
  console.log(JSON.stringify({reference,browser:browser.version(),result}));
} finally {await browser.close();server.close();}
