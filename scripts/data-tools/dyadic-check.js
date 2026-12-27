// Offline inspection only. Never import actors or casualties from the panel.
import {execFileSync} from "node:child_process";
import {readFile} from "node:fs/promises";
import {Readable} from "node:stream";
import csv from "csv-parser";
import {bounded, check, digest} from "./inspect.js";
import {overlapStatus} from "./dyadic-overlap.js";

const source = "https://ucdp.uu.se/downloads/dyadic/ucdp-dyadic-261-csv.zip";
const archive = await bounded(".cache/cycle9c/dyads.zip");
const sha256 = digest(archive);
check(sha256 === "1f89ca62c82819ecfcd8dd483826bc6760530118ddc63a191a9d4252a2174557", "unexpected edition");
const bytes = execFileSync("tar", ["-xOf",".cache/cycle9c/dyads.zip","Dyadic_v26_1.csv"], {maxBuffer:4*1024*1024,timeout:15000});
check(digest(await bounded(".cache/cycle9c/dyads.zip"))===sha256,"changed archive");
const read = async name => JSON.parse((await readFile("data/"+name+".json","utf8")).replace(/^\uFEFF/,""));
const previous = await read("conflict_dyadic_summary");
const panel = new Map(), seen = new Set();
for await (const row of Readable.from([bytes]).pipe(csv({strict:true,maxRowBytes:32768}))) {
  const {dyad_id:dyad, conflict_id:id, year, version} = row;
  const key = dyad+"/"+year;
  check(version==="26.1" && /^\d+$/.test(id) && /^\d+$/.test(dyad) && /^\d{4}$/.test(year) &&
    +year>=1946 && +year<=2025 && !seen.has(key),"invalid dyad-year");
  seen.add(key);
  if (!panel.has(id)) panel.set(id,new Set());
  panel.get(id).add(+year);
}
check(seen.size>0,"empty");
const rows = [];
for (const [code,country] of Object.entries(await read("countries_full"))) {
  for (const item of country.conflicts) {
    const id = item.dyadicConflictId;
    if (!id) continue;
    const prior = previous.conflicts.find(x=>x.conflictId===id);
    const start = item.startYear, end = item.endYear ?? (item.ongoing?2025:start);
    const years = panel.get(id);
    const status = overlapStatus(prior,years,start,end);
    rows.push({code,name:item.name,id,start,end,priorRange:prior && [prior.startYear,prior.endYear],status});
  }
}
const counts = Object.fromEntries(Object.entries(Object.groupBy(rows,x=>x.status)).map(([k,v])=>[k,v.length]));
console.log(JSON.stringify({source,license:"CC BY 4.0",version:"26.1",sha256,csvHash:digest(bytes),
  reference:previous.source,dyadYears:seen.size,ids:panel.size,counts,rows}));
