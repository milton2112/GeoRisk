import fs from "node:fs/promises";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { readWdiIndicator } from "../lib/country-series.js";
import { isCountrySeries } from "../../app-country-series.js";
import { entity, pilot, registry } from "./catalog.js";
import { url, acquire, bounded, check, compare, describe, digest, observation, panel, parseApi, workspace } from "./inspect.js";

const [mode = "local", id, ...extra] = process.argv.slice(2);
check(!extra.length && (mode === "replay" ? /^wdi-[A-Za-z0-9]{6}$/.test(id) :
  ["local","fetch"].includes(mode) && !id), "usage: node scripts/data-tools/audit.js [local|fetch|replay wdi-XXXXXX]");
const read = async f=>JSON.parse(await fs.readFile(f,"utf8"));
const dir = ".cache";
const out = await workspace("wdi");
const write = (name,data)=>fs.writeFile(path.join(out,name),typeof data==="string" || Buffer.isBuffer(data) ?
  data : JSON.stringify(data,null,2)+"\n",{flag:"wx"});
console.log(out);
const revision = execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim();
const index = await read("data/countries_index.json");
const history = await read("data/history/catalog.json");
const eu = (await read("data/raw/organization-memberships.json"))[0];
const profiles = new Set(Object.keys(index));
const historical = new Set(history.entities.map(x=>x.id));
const entities = [...profiles,...historical].map(code=>({code,kind:entity(code,profiles,historical)}));
const allowed = new Set(entities.filter(x=>["iso3","territory","disputed"].includes(x.kind)).map(x=>x.code));
const hashes = await read("scripts/data-tools/snapshots.json");
const files = registry.flatMap(x=>x.files).sort();
assert.deepEqual(files,Object.keys(hashes).sort());
assert.deepEqual(files,(await fs.readdir("data/raw")).sort());
assert.equal(new Set(registry.map(x=>x.id)).size,registry.length);
const observations = [], published = [], updates = {}, releases = {};
for (const source of registry) {
  if (source.id==="eu-membership") Object.assign(source,{url:eu.source,reference:eu.verifiedOn,roster:eu.rosterSource});
  if (source.id==="history") source.references = history.sources;
  if (source.id==="military") source.observedExample = (await read("data/raw/military.json")).NZL.activeObservation;
  if (source.url) check(new URL(source.url).protocol==="https:", "url");
  for (const file of source.extra ?? []) check((await fs.stat(file)).isFile(),"missing-asset");
  source.snapshots = [];
  for (const file of source.files) {
    check(path.basename(file)===file && /^[a-z_\d-]+\.(csv|json)$/.test(file),"raw-path");
    const filename = "data/raw/"+file;
    const bytes = await bounded(filename);
    const canonical = file.startsWith("merchandise-") ? bytes : Buffer.from(bytes.toString("utf8").replaceAll("\r\n","\n"));
    check(digest(canonical)===hashes[file], "integrity:"+file);
    source.snapshots.push({filename,bytes:bytes.length,sha256:digest(bytes),gitSha256:hashes[file]});
    if (source.format!=="CSV") continue;
    const code = source.indicators[0];
    const series = await readWdiIndicator(filename,code,allowed,{allowZero:true});
    const spec = pilot.find(x=>x.code===code);
    const rows = canonical.toString("utf8").trimEnd().split(/\r?\n/);
    const identifiers = rows.slice(5).map(line=>line.match(/","([A-Z0-9]{3})","[^"]+","[A-Z0-9.]+",/)?.[1]);
    const excluded = new Set(identifiers);
    check(!excluded.has(undefined) && excluded.size===identifiers.length,"raw-codes");
    if (spec) check(rows.slice(5).every(line=>line.includes('","'+spec.label+'","'+code+'",')),"csv-schema");
    for (const key of allowed) excluded.delete(key);
    source.excluded = [...excluded].map(k=>({code:k,kind:entity(k,profiles,historical)}));
    const years = new Set();
    let count=0, gaps=0;
    source.reference = series.values().next().value.updated;
    for (const [country,{points}] of series) {
      gaps += points.at(-1)[0]-points[0][0]+1-points.length;
      for (const [year,value] of points) {
        count++; years.add(year);
        if (spec) observations.push(observation(code,country,year,value));
      }
    }
    source.rawCoverage = {profiles:series.size,first:Math.min(...years),last:Math.max(...years),count,gaps,
      absent:[...profiles].filter(k=>!series.has(k))};
    if(spec) updates[code]=source.reference;
  }
}
let distributedBytes=0;
for (const country of profiles) {
  const bytes=await bounded("data/countries/series/"+country+".json");
  distributedBytes+=bytes.length;
  const value=JSON.parse(bytes);
  check(value.code===country && isCountrySeries(value,country), "distributed-schema");
  for (const {indicator,updated,points} of value.series) {
    check(!releases[indicator] || releases[indicator]===updated, "mixed-vintages");
    releases[indicator]=updated;
    for (const [year,n] of points) published.push(observation(indicator,country,year,n));
  }
}
const normalized = describe(observations,updates);
const local = compare(describe(published,releases),normalized);
const pilotFiles = registry.filter(s=>s.id.startsWith("wdi-")).flatMap(s=>s.snapshots);
const sizes = {raw:pilotFiles.reduce((n,s)=>n+s.bytes,0),normalizedJson:Buffer.byteLength(JSON.stringify(observations)),distributedBytes};
await write("inventory.json",{revision,registry,entities,sizes});
const report = {revision,mode,source:"WDI",generatedAt:new Date().toISOString(),sizes,
  before:{files:pilotFiles,updates,points:observations.length,meta:normalized.meta},publishedCheck:local,
  outputs:[],automaticAcceptance:false};
try {
  check(local.state==="unchanged" && local.validation==="consistent","distribution-drift");
  if (mode!=="local") {
    let bytes,proof;
    if (mode==="fetch") {
      bytes=await acquire();
      proof={url,acquired:new Date().toISOString(),sha256:digest(bytes)};
      await write("snapshot.json",bytes);
      await write("receipt.json",proof);
    } else {
      const root=path.join(dir,id);
      check(await fs.realpath(root)===path.resolve(root),"snapshot-path");
      bytes=await bounded(path.join(root,"snapshot.json"));
      proof=JSON.parse(await bounded(path.join(root,"receipt.json")));
      check(proof.url===url && proof.sha256===digest(bytes) && new Date(proof.acquired).toISOString()===proof.acquired,"receipt");
    }
    report.candidate=proof;
    const {updated,points,sourceId,unitsExplicit}=parseApi(bytes);
    report.candidate={url,sha256:proof.sha256,acquired:proof.acquired,sourceId,unitsExplicit,license:null};
    const fresh=describe(points,Object.fromEntries(pilot.map(s=>[s.code,updated])),true);
    const selection=panel(observations);
    report.scope="ARG/BRA 2015–2026, WDI source 2";
    report.proposal=compare(describe(selection,updates),fresh);
    report.candidate.updated=updated;
    report.candidate.points=points.length;
    report.candidate.methodologyVerified=false;
    report.affectedFiles=report.proposal.entities.map(code=>"data/countries/series/"+code+".json");
    for (const code of ["ARG","BRA"]) {
      const series=pilot.map(({code:indicator})=>({indicator,updated,points:points
        .filter(p=>p.code===code && p.dataset===indicator && p.value!==null)
        .map(p=>[p.year,p.value]).sort((a,b)=>a[0]-b[0])}));
      const preview={code,series};
      if (!isCountrySeries(preview,code)) {
        report.proposal.validation="blocked-for-review";
        report.proposal.warnings.push({code,flag:"consumer-incompatible"});
        continue;
      }
      const name=code+".preview.json";
      await write(name,preview);
      report.outputs.push({name,sha256:digest(await bounded(path.join(out,name)))});
    }
    report.impact="Revisar comparador, informes, respuestas y materiales. No sustituir los CSV con este panel parcial.";
  }
} catch (error) {
  const message = error.name==="TimeoutError" ? "timeout" : error.message;
  report.error = ["unavailable","invalid-response","timeout","schema","unit-change","incomplete-coverage","invalid-date","oversized",
    "invalid-key","invalid-value","duplicate","receipt","distribution-drift"].includes(message) ? message : "acquisition-or-format-error";
  process.exitCode=1;
}
const result=report.proposal || local;
const summary=report.error ? mode+" · "+report.error+" · sin comparación válida" :
  [mode,result.state,result.validation,JSON.stringify(result.totals)].join(" · ");
await write("inspection.json",report);
await write("review.md",["# Inspección WDI",summary,report.scope || "Perfiles locales",report.impact || "",
  ...result.coverage.map(r=>r.dataset+" · "+r.before.observations+" → "+r.after.observations+" observaciones"),
  "Advertencias registradas "+result.warnings.length,"Consultar inspection.json antes de considerar una actualización."].join("\n\n")+"\n");
console.log(summary);
