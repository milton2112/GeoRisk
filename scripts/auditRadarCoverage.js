import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";
import { launchProjectBrowser } from "./lib/browser-launch.js";
import { createLocalSmokeServer } from "./localSmokeServer.js";

const [destination, cutoffArg] = process.argv.slice(2);
const cutoff = Number(cutoffArg);
assert.ok(destination && Number.isInteger(cutoff) && cutoff > 1900, "Uso: node scripts/auditRadarCoverage.js <informe-nuevo.json> <año-mínimo-para-vigencia>");
const inputs = {
  conflictExposure: [["military", "conflictCount", "registros"]],
  militaryPressure: [["military", "active", "personas"]],
  rivalryPressure: [["relations", "currentRivals", "registros"], ["relations", "disputedTerritories", "registros"]],
  economicStress: [["economy", "inflation", "%"], ["economy", "gdpPerCapita", "USD corrientes por persona"]],
  diplomaticBuffer: [["politics", "organizations", "registros"], ["relations", "blocs", "registros"]]
};
const index = JSON.parse(await fs.readFile("data/countries_index.json", "utf8"));
const profiles = [];
for (const code of Object.keys(index)) {
  const { military, politics, economy, metadata } = JSON.parse(await fs.readFile(path.join("data/countries", `${code}.json`), "utf8"));
  profiles.push({ code, military, politics, economy, metadata });
}
const server = createLocalSmokeServer();
const browser = await launchProjectBrowser(chromium);
let scores;
try {
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const context = await browser.newContext({ serviceWorkers: "block", reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?view=data`);
  await page.locator("body.workspace-lite #map-search-input").waitFor();
  scores = await page.evaluate(rows => rows.map(country => getCountryRiskRadarComponents(country)), profiles);
} finally {
  await browser.close();
  if (server.listening) await new Promise(resolve => server.close(resolve));
}
const dimensions = Object.keys(inputs);
const rows = profiles.map((profile, position) => {
  const { metadata = {}, politics = {} } = profile;
  const values = scores[position];
  const observations = Object.fromEntries(dimensions.map(dimension => [dimension,
    inputs[dimension].map(([section, indicator, unit]) => {
      const parent = section === "relations" ? politics.relations : profile[section];
      const value = parent?.[indicator];
      const field = `${section === "relations" ? "politics.relations" : section}.${indicator}`;
      const estimated = metadata.quality?.estimatedFields?.includes(field) === true;
      const confirmed = metadata.quality?.confirmedFields?.includes(field) === true;
      const curated = metadata.quality?.curatedFields?.includes(field) === true;
      const year = Number.isInteger(parent?.[`${indicator}Year`]) ? parent[`${indicator}Year`] : null;
      const status = unit === "registros" && indicator !== "conflictCount"
        ? (Array.isArray(value) ? "usable" : value == null ? "missing" : "incompatible")
        : value == null ? "missing" : !Number.isFinite(value) || (indicator === "active" && value < 0) ||
          (indicator === "gdpPerCapita" && value <= 0) ? "incompatible" : "usable";
      const evidence = indicator === "active" ? parent?.activeObservation : null;
      const availability = estimated && ["economicStress", "militaryPressure"].includes(dimension) ? "estimate-excluded" : status;
      return { indicator: field, unit, value: Array.isArray(value) ? value.length : value ?? null, year, estimated,
        source: evidence?.source ?? null, url: evidence?.url ?? null, date: evidence?.date ?? null,
        method: evidence?.definition ?? (unit === "registros" ? "profile-count" : "profile-field"),
        absence: availability === "usable" ? null : availability,
        quality: evidence?.quality ?? (confirmed ? "confirmed" : curated ? "curated" : "unverified"),
        freshness: year === null ? "unknown" : year < cutoff ? "older-than-cutoff" : "at-or-after-cutoff",
        availability,
        sectionSources: metadata.sources?.[section] ?? [] };
    })]));
  return { code: profile.code, name: index[profile.code].name, scores: values, observations };
});
const count = key => scores.filter(row => Number.isFinite(row[key])).length;
const correlations = [];
for (const [i, first] of dimensions.entries()) {
  for (const second of dimensions.slice(i + 1)) {
    const pairs = scores.filter(row => Number.isFinite(row[first]) && Number.isFinite(row[second])).map(row => [row[first], row[second]]);
    const average = index => pairs.reduce((sum, pair) => sum + pair[index], 0) / pairs.length;
    const x = average(0), y = average(1);
    const cross = pairs.reduce((sum, [a,b]) => sum + (a-x)*(b-y), 0);
    const variation = index => pairs.reduce((sum, pair) => sum + (pair[index] - (index === 0 ? x : y)) ** 2, 0);
    const denominator = Math.sqrt(variation(0) * variation(1));
    correlations.push({ first, second, n: pairs.length, pearson: denominator > 0 ? cross / denominator : null });
  }
}
const missingByField = {};
for (const row of rows) for (const entry of Object.values(row.observations).flat()) {
  const totals = missingByField[entry.indicator] ??= {missing:0, incompatible:0, "estimate-excluded":0, unknownYear:0};
  if (entry.absence) totals[entry.absence]++;
  else if (!entry.year) totals.unknownYear++;
}
const report = { profiles: profiles.length, complete: count("risk"), missingByField, usable: Object.fromEntries(dimensions.map(key => [key, count(key)])),
  cutoff, note: "The cutoff is an audit label only. Section sources and present inputs do not establish field-level comparability. Correlations are descriptive and pairwise.", correlations, rows };
await fs.writeFile(destination, JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
console.log(JSON.stringify({ profiles: report.profiles, complete: report.complete, usable: report.usable }));
