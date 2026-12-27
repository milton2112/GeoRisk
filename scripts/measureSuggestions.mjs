import { runInThisContext } from 'node:vm';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { cpus, freemem, platform } from 'node:os';

const reference = '8d78a37357193c9029fbb4bff4a7eac0367d9984';
const load = source => {
  const window = {};
  runInThisContext('(window=>{'+source+'\n})')(window);
  return window.GeoRiskSearch;
};
const baseline = load(execFileSync('git', ['show', reference + ':app-search.js'], {encoding:'utf8'}));
const candidate = load(readFileSync('app-search.js','utf8'));
const index = JSON.parse(readFileSync('data/search_index.json','utf8'));
const queries = ['a','br','estados unidos','Côte','francia','naciones unidas','zzzz','perú','Brasil',''];
const report = {reference,node:process.version,platform:platform(),cpu:cpus()[0].model,free:freemem(),queries,results:[]};
for (const copies of [1,2,4]) {
  const make = () => baseline.buildAliasEntriesFromSearchIndex(Array(copies).fill(index).flat());
  global.gc();
  const initial = process.memoryUsage().heapUsed;
  const items = make();
  global.gc();
  const heapDelta = process.memoryUsage().heapUsed - initial;
  const run = api => queries.map(q=>api.rankSuggestions(items,q));
  assert.deepEqual(run(candidate),run(baseline));
  const samples = {baseline:[],candidate:[]};
  for(let i=0;i<10;i++) {
    const variants = Object.entries({baseline,candidate});
    if(i%2) variants.reverse();
    for(const [key,api] of variants) {
      global.gc();
      const start=performance.now();
      run(api);
      samples[key].push(performance.now()-start);
    }
  }
  report.results.push({copies,count:items.length,heapDelta,samples});
}
console.log(JSON.stringify(report));
