import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { readWdiIndicator } from "../lib/country-series.js";
import { isCountrySeries, seriesYears } from "../../app-country-series.js";
import { compareSeries, lineSeriesPaths } from "../../app-series-compare.js";

const codes = Object.keys(JSON.parse(await fs.readFile("data/countries_index.json", "utf8")));
const source = await readWdiIndicator("data/raw/population.csv", "SP.POP.TOTL", new Set(["ARG"]));
const life = await readWdiIndicator("data/raw/life_expectancy.csv", "SP.DYN.LE00.IN", new Set(codes));
for (const code of codes) {
  const data = JSON.parse(await fs.readFile(`data/countries/series/${code}.json`, "utf8"));
  assert.ok(isCountrySeries(data, code), `country series ${code}`);
  if (code === "ARG") assert.deepEqual(data.series[0], source.get(code));
  assert.deepEqual(data.series.find(entry => entry.indicator === "SP.DYN.LE00.IN"), life.get(code));
}
assert.equal(life.size, 175);
assert.equal(isCountrySeries({ code: "ARG", series: [{ indicator: "SP.POP.TOTL", updated: "2026-02-24", points: [[2020, 0]] }] }, "ARG"), false);
assert.deepEqual(seriesYears([[2019, 100], [2021, 110]], 3), [[2019, 100], [2020, null], [2021, 110]]);
assert.deepEqual(seriesYears([[2019, 100], [2021, 110]], 2), [[2020, null], [2021, 110]]);
const sample = [{ points: [[2019, 10], [2020, 0], [2022, 40]] }, { points: [[2019, 50], [2020, 60], [2021, 70], [2022, 80]] }];
const compare = (mode, base = 2019, entries = sample) => compareSeries(entries, { first: 2019, last: 2022, base, mode });
assert.deepEqual(compare("level").rows.map(row => row.comparison), [[10, 50], [0, 60], [null, 70], [40, 80]]);
assert.deepEqual(compare("gap").rows.map(row => row.comparison), [[0, 40], [0, 60], [null, null], [0, 40]]);
assert.deepEqual(compare("annual").rows.map(row => row.comparison[0]), [null, -100, null, null]);
assert.deepEqual(compare("index").rows.map(row => row.comparison[0]), [100, 0, null, 400]);
assert.deepEqual(compare("cumulative").rows.at(-1).comparison, [300, 60]);
assert.deepEqual(compare("index", 2020).baseYears, [2019, 2022]);
assert.equal(compare("index", 2020).baseYear, 2019);
assert.equal(compare("index", 2020, [sample[0], undefined]).baseYear, null);
assert.deepEqual(compare("index", 2019, [sample[0], undefined]).rows.at(-1).comparison, [null, null]);
assert.equal(lineSeriesPaths(compare("level").rows, 2).paths[0].length, 2);
console.log(`country-series.test.js ok: ${codes.length} profiles, WDI provenance and missing-year gaps`);
