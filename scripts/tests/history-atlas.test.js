import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { atlanticIndependenceEvents, buildAtlasEvents, compareAtlasPeriods, filterAtlasEvents, periodBounds, shiftAtlasPeriod,
  searchHistoricalEntities, validAtlasDate, validHistoryCatalogue, validHistoryEntity } from "../../app-history-atlas.js";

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
assert.deepEqual(periodBounds("century", -2), [-200, -101]);
assert.deepEqual(periodBounds("century", 1), [1, 100]);
assert.deepEqual(periodBounds("century", 2), [101, 200]);
assert.deepEqual(periodBounds("decade", -1), [-10, -1]);
assert.deepEqual(periodBounds("decade", 1), [1, 9]);
assert.deepEqual(periodBounds("century", -100), [-9999, -9901]);
assert.equal(periodBounds("century", 101), null);
assert.ok(validAtlasDate({ kind: "point", start: { year: 1600, month: 2, day: 29 } }));
assert.equal(validAtlasDate({ kind: "point", start: { year: 1700, month: 2, day: 29 } }), false);
assert.equal(validAtlasDate({ kind: "point", start: { year: 1810, month: 1, day: 367 } }), false);
assert.equal(validAtlasDate({ kind: "point", start: { year: 1810, day: 3 } }), false);
assert.equal(validAtlasDate({ kind: "point", start: { year: 0 } }), false);
assert.ok(validAtlasDate({ kind: "point", start: { year: -44, month: 3, day: 15, approximate: true } }));
assert.equal(validAtlasDate({ kind: "interval", start: { year: 1900, month: 7 }, end: { year: 1900, month: 4 } }), false);
assert.ok(validAtlasDate({ kind: "disputed", start: { year: -2 }, end: { year: 2 } }));
assert.ok(validAtlasDate({ kind: "unknown" }));
const mixed = buildAtlasEvents([
  { title: "Undated", country: "ARG", year: null },
  { title: "Known year", country: "ARG", year: 1783 }
]);
assert.deepEqual(mixed.map(event => event.year), [1783, null]);
assert.equal(filterAtlasEvents(mixed, countries, {}).length, 2);
assert.deepEqual(compareAtlasPeriods(mixed, [-1, 1], [1783, 1783]).second.map(event => event.title), ["Known year"]);
assert.equal(filterAtlasEvents(mixed, countries, { bounds: [-1, 1] }).length, 0);

const catalogue = await load("history/catalog");
assert.ok(validHistoryCatalogue(catalogue));
for (const { url } of Object.values(catalogue.sources)) {
  const parsed = new URL(url);
  assert.equal(parsed.protocol, "https:");
  assert.ok(!parsed.username && !parsed.password);
}
const details = new Map(await Promise.all(catalogue.entities.map(async entity => [entity.id, await load(`history/${entity.id}`)])));
for (const [id, detail] of details) {
  assert.ok(validHistoryEntity(detail, id, catalogue), id);
  assert.ok(catalogue.events.some(event => event.entities.includes(id)), id);
  for (const pair of [["predecessors", "successors"], ["successors", "predecessors"]]) {
    for (const edge of detail[pair[0]]) {
      if (edge.entity) assert.ok(details.get(edge.entity)[pair[1]].some(item =>
        item.entity === id && item.kind === edge.kind && item.source === edge.source));
      else assert.ok(Object.hasOwn(countries, edge.country));
    }
  }
  for (const link of detail.territories) assert.ok(Object.hasOwn(countries, link.country));
}
const withCurated = buildAtlasEvents(index, catalogue.events);
const withoutDuplicate = withCurated.filter(event => event.countries.includes("ARG") &&
  event.year === 1810 && event.title === "Revolución de Mayo");
assert.equal(withoutDuplicate.length, 1);
assert.deepEqual(withoutDuplicate[0].date.start, { year: 1810, month: 5, day: 25 });
for (const event of catalogue.events) {
  if (event.legacy) {
    const [country, year, title] = event.legacy;
    assert.equal(index.filter(row => row.country === country && row.year === year && row.title === title).length, 1);
  }
  assert.ok(event.countries.every(code => Object.hasOwn(countries, code)));
}
for (const route of catalogue.routes) {
  const order = withCurated.filter(event => route.events.includes(event.id)).map(event => event.id);
  assert.deepEqual(order, route.events);
}
assert.equal(atlanticIndependenceEvents(withCurated).at(-1).id, "treaty-paris-1783");
assert.equal(searchHistoricalEntities(catalogue.entities, "  rio de la plata ").length, 2);
assert.deepEqual(searchHistoricalEntities(catalogue.entities, "east germany").map(entity => entity.id), ["german-democratic-republic"]);
assert.deepEqual(searchHistoricalEntities(catalogue.entities, "Ceskoslovensko").map(entity => entity.id), ["czechoslovakia"]);
assert.equal(searchHistoricalEntities(catalogue.entities, "xyz").length, 0);
console.log("history-atlas.test.js ok: periods, interval overlap, real rows and linked country matching");
