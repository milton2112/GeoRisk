import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { readWdiIndicator } from "../lib/country-series.js";
import { isCountrySeries, seriesYears } from "../../app-country-series.js";

const codes = Object.keys(JSON.parse(await fs.readFile("data/countries_index.json", "utf8")));
const source = await readWdiIndicator("data/raw/population.csv", "SP.POP.TOTL", new Set(["ARG"]));
for (const code of codes) {
  const data = JSON.parse(await fs.readFile(`data/countries/series/${code}.json`, "utf8"));
  assert.ok(isCountrySeries(data, code), `country series ${code}`);
  if (code === "ARG") assert.deepEqual(data.series[0], source.get(code));
}
assert.equal(isCountrySeries({ code: "ARG", series: [{ indicator: "SP.POP.TOTL", updated: "2026-02-24", points: [[2020, 0]] }] }, "ARG"), false);
assert.deepEqual(seriesYears([[2019, 100], [2021, 110]], 3), [[2019, 100], [2020, null], [2021, 110]]);
assert.deepEqual(seriesYears([[2019, 100], [2021, 110]], 2), [[2020, null], [2021, 110]]);
console.log(`country-series.test.js ok: ${codes.length} profiles, WDI provenance and missing-year gaps`);
