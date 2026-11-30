import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { atlanticIndependenceEvents, buildAtlasEvents, compareAtlasPeriods, filterAtlasEvents, periodBounds, shiftAtlasPeriod } from "../../app-history-atlas.js";

const load = name => readFile(new URL(`../../data/${name}.json`, import.meta.url), "utf8").then(JSON.parse);
const [index, countries] = await Promise.all([load("timeline_index"), load("countries_index")]);
const events = buildAtlasEvents(index);
assert.deepEqual(periodBounds("century", 19), [1801, 1900]);
assert.deepEqual(periodBounds("century", -1), [-100, -1]);
assert.deepEqual(periodBounds("decade", 1943), [1940, 1949]);
assert.equal(periodBounds("year", "0"), null);
assert.deepEqual(periodBounds("range", "-3", "5"), [-3, 5]);
assert.equal(periodBounds("range", "1783", "1782"), null);
assert.equal(periodBounds("range", "1783", ""), null);
assert.equal(periodBounds("range", "-5", "0"), null);
assert.ok(events.length > 1000 && events.length < index.length);
assert.ok(events.every((item, i) => i === 0 || item.year >= events[i - 1].year));
const filtered = filterAtlasEvents(events, countries, { bounds: periodBounds("year", 1783), country: "USA", continent: "America", category: "conflict" });
const florida = filtered.find(item => item.title.includes("Alliance y el Sybil"));
assert.ok(florida && florida.countries.includes("GBR"), "the existing dated record retains both geographic references");
assert.ok(filtered.every(item => item.year <= 1783 && item.endYear >= 1783 && item.countries.includes("USA")));
assert.equal(filterAtlasEvents(events, countries, { country: "USA", continent: "Europe" }).length, 0, "country and continent must apply on the same reference");
assert.ok(filterAtlasEvents(events, countries, { bounds: periodBounds("century", -1) }).some(item => item.year === -57));
assert.ok(filterAtlasEvents(events, countries, { bounds: [1789, 1789], country: "FRA", category: "event" })
  .some(item => item.title === "Revolución francesa" && item.type === "revolucion"));
const overlapping = compareAtlasPeriods(events, [1783, 1783], [1783, 1810]);
assert.ok(overlapping.both.includes(florida));
assert.equal(overlapping.first.length, 0, "the first interval lies entirely inside the second");
assert.ok(overlapping.second.every(event => event.year > 1783 && event.year <= 1810));
const spanning = { year: 1900, endYear: 1945 };
assert.deepEqual(compareAtlasPeriods([spanning], [1900, 1900], [1945, 1945]).both, [spanning]);
for (const unit of ["year", "century", "decade"]) {
  assert.equal(shiftAtlasPeriod(unit, -1, 1), 1);
  assert.ok(shiftAtlasPeriod(unit, 1, -1) < 0);
}
assert.equal(shiftAtlasPeriod("decade", 1943, 1), 1950);
assert.equal(shiftAtlasPeriod("year", 9999, 1), null);
assert.equal(shiftAtlasPeriod("range", 1800, 1), null);
assert.deepEqual(atlanticIndependenceEvents(events).map(event => event.year), [1775, 1776, 1783]);
console.log("history-atlas.test.js ok: periods, interval overlap, real rows and linked country matching");
