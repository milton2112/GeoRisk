import { createHash } from "node:crypto";
import { readFile, lstat, realpath, mkdir, mkdtemp } from "node:fs/promises";
import path from "node:path";
import { pilot } from "./catalog.js";

export const digest = bytes => createHash("sha256").update(bytes).digest("hex");
const limit = 1024 * 1024;
export function check(ok, reason) {
  if (!ok) throw new Error(reason);
}
export async function bounded(file) {
  const info = await lstat(file);
  check(info.isFile() && info.size <= limit, "invalid-file");
  const bytes = await readFile(file);
  check(bytes.length === info.size, "changed-file");
  return bytes;
}
export async function workspace(prefix) {
  check(["wdi","analysis"].includes(prefix),"invalid-directory");
  await mkdir(".cache",{recursive:true});
  check(await realpath(".cache")===path.resolve(".cache"),"cache-path");
  return mkdtemp(path.join(".cache",prefix+"-"));
}
const codes = ["ARG","BRA"];
const first = 2015;
const last = 2026;
export const url = "https://api.worldbank.org/v2/country/ARG;BRA/indicator/" +
  pilot.map(row=>row.code).join(";") + "?source=2&date=2015:2026&format=json&per_page=200";

export async function acquire(request = fetch) {
  const response = await request(url, {redirect:"error", signal:AbortSignal.timeout(15000),
    headers:{Accept:"application/json"}});
  check(response.status !== 404 && response.status !== 503, "unavailable");
  check(response.status === 200 && /^application\/json\b/i.test(response.headers.get("content-type")) &&
    Number(response.headers.get("content-length")) <= limit, "invalid-response");
  const parts = [];
  let size = 0;
  for await (const chunk of response.body) {
    size += chunk.length;
    check(size <= limit, "oversized");
    parts.push(chunk);
  }
  return Buffer.concat(parts);
}

function date(value) {
  check(typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value) &&
    Date.parse(value) <= Date.now() && new Date(value).toISOString().startsWith(value), "invalid-date");
  return value;
}
export function observation(dataset, code, year, value, status = null) {
  const spec = pilot.find(x=>x.code === dataset);
  check(spec && /^[A-Z]{3}$/.test(code) && Number.isInteger(year) && year >= 1900 &&
    year <= new Date().getUTCFullYear(), "invalid-key");
  check(value === null || Number.isFinite(value) && value >= 0, "invalid-value");
  return {dataset,code,year,value,status,flag:value === null ? "missing" :
    value === 0 ? "zero-not-distributable" : value > spec.reviewAbove ? "review-range" : null};
}

export function parseApi(bytes) {
  check(bytes.length <= limit, "oversized");
  const payload = JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
  check(Array.isArray(payload) && payload.length === 2, "schema");
  const [meta, rows] = payload;
  check(meta?.pages === 1 && meta.page === 1 && [null,2,"2"].includes(meta.sourceid) &&
    Array.isArray(rows) && rows.length === meta.total && rows.length > 0 && rows.length <= 96, "schema");
  const updated = date(meta.lastupdated);
  const points = rows.map(row=>{
    const spec = pilot.find(x=>x.code === row?.indicator?.id);
    check(spec && row.indicator.value === spec.label && codes.includes(row.countryiso3code) &&
      row.country?.id === (row.countryiso3code === "ARG" ? "AR" : "BR") &&
      typeof row.date==="string" && /^\d{4}$/.test(row.date) && +row.date >= first && +row.date <= last &&
      typeof row.unit === "string" &&
      typeof row.obs_status === "string" && /^[A-Za-z0-9_-]{0,12}$/.test(row.obs_status), "schema");
    check(!row.unit || row.unit === spec.unit, "unit-change");
    return observation(spec.code,row.countryiso3code,+row.date,row.value,row.obs_status || null);
  });
  index(points);
  const scope = new Set(points.map(x=>x.dataset+"/"+x.code));
  check(scope.size===codes.length*pilot.length, "incomplete-coverage");
  return {updated,points,sourceId:meta.sourceid,unitsExplicit:rows.every(row=>Boolean(row.unit))};
}

function index(points) {
  const result = new Map();
  for (const item of points) {
    const key = [item.dataset,item.code,item.year].join("/");
    check(!result.has(key), "duplicate");
    result.set(key,item);
  }
  return result;
}
export function compare(previous, next) {
  const a = index(previous.points), b = index(next.points);
  const changes = [], warnings = [], coverage = [], metadata = [];
  const affected = new Set(), countries = new Set();
  for (const spec of pilot) {
    const dataset = spec.code;
    const old = previous.meta[dataset], fresh = next.meta[dataset];
    for (const field of ["updated","unit","license","schema","method"]) {
      if (old[field] !== fresh[field]) metadata.push({dataset,field,before:old[field],after:fresh[field]});
    }
    const count = points => {
      const rows = points.filter(x=>x.dataset === dataset && x.value !== null);
      const years = rows.map(x=>x.year);
      const spans = new Map();
      for (const {code,year} of rows) {
        const v=spans.get(code) || [year,year,0];
        spans.set(code,[Math.min(v[0],year),Math.max(v[1],year),v[2]+1]);
      }
      const gaps=[...spans].flatMap(([code,[start,end,n]])=>end-start+1===n ? [] : [{code,count:end-start+1-n}]);
      return {entities:[...spans.keys()].sort(), gaps, observations:rows.length,
        first:years.length ? Math.min(...years) : null,last:years.length ? Math.max(...years) : null};
    };
    coverage.push({dataset,before:count(previous.points),after:count(next.points)});
  }
  for (const key of new Set([...a.keys(),...b.keys()])) {
    const old = a.get(key), fresh = b.get(key);
    const {dataset,code,year} = fresh || old;
    if (fresh?.flag || fresh?.status) warnings.push({key,flag:fresh.flag,status:fresh.status});
    const before = old?.value ?? null, after = fresh?.value ?? null;
    if (before === after && (old?.status ?? null) === (fresh?.status ?? null)) continue;
    const kind = before === after ? "status" : before === null ? "added" : after === null ? "removed" : "revised";
    changes.push({dataset,code,year,kind,before,after,previousStatus:old?.status ?? null,status:fresh?.status ?? null});
    affected.add(dataset);
    countries.add(code);
  }
  const totals = Object.fromEntries(["added","revised","removed","status"].map(k=>[k,changes.filter(x=>x.kind===k).length]));
  const coverageChanged = coverage.some(x=>JSON.stringify(x.before)!==JSON.stringify(x.after));
  return {state:changes.length ? "observations-changed" : metadata.length ? "metadata-changed" : "unchanged",
    coverageChanged,newVersion:metadata.filter(x=>x.field==="updated" && x.after>x.before).map(x=>x.dataset),
    totals,changes,metadata,coverage,warnings,entities:[...countries].sort(),indicators:[...affected].sort(),
    consumerReview:changes.filter(x=>codes.includes(x.code) && x.year >= 2015 && x.year <= 2023),
    validation:metadata.some(x=>x.field !== "updated") || warnings.some(x=>x.flag && x.flag!=="missing") ?
      "blocked-for-review" : changes.length || metadata.length ? "review" : "consistent"};
}
export function panel(points) {
  return points.filter(x=>codes.includes(x.code) && x.year>=first && x.year<=last);
}
export function describe(points, updates, api = false) {
  return {points,meta:Object.fromEntries(pilot.map(spec=>[spec.code,{
    updated:date(updates[spec.code]),unit:spec.unit,license:api ? null : spec.license,
    schema:api ? "WDI v2 JSON" : "WDI CSV",method:"WDI source 2"
  }]))};
}
