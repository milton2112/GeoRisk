import assert from "node:assert/strict";
import { MAX_BYTES, newProject, validContext, validProject, validReport, parseLibrary, decodeProject, encodeProject, decodeReport, createResearchStore,
  publicContextFragment, decodePublicContext } from "../../app-research-store.js";

const historical = { kind: "historical", codes: ["ARG", "BRA", "CHL"], indicator: "SP.POP.TOTL",
  first: 2000, last: 2023, base: 2000, mode: "index", view: "table" };
const contexts = [historical, { ...historical, kind: "trade", indicator: "MERCH.BALANCE", mode: "level" },
  { kind: "statistical", codes: ["ARG", "BRA"], benchmark: "continent" },
  { kind: "bilateral", codes: ["BRA", "ARG"] }, { kind: "radar", codes: ["ARG"], weights: [10, 0, 20, 30, 40] }];
assert.ok(contexts.every(validContext));
const allowedLayers = ["default", "gdp"];
const fragment = publicContextFragment(historical, "gdp", allowedLayers);
assert.deepEqual(decodePublicContext(fragment, allowedLayers), { version: 1, layer: "gdp", selection: historical });
assert.equal(publicContextFragment({ ...historical, title: "private" }, "gdp", allowedLayers), null);
assert.equal(publicContextFragment({ ...historical, indicator: "UNKNOWN.INDICATOR" }, "gdp", allowedLayers), null);
assert.equal(publicContextFragment(contexts.at(-1), "gdp", allowedLayers), null);
assert.equal(publicContextFragment(historical, "unknown", allowedLayers), null);
assert.equal(decodePublicContext(fragment + "x".repeat(1500), allowedLayers), null);
assert.equal(decodePublicContext("#context=%E0%A4%A", allowedLayers), null);
assert.equal(decodePublicContext(fragment.replace("%3A1", "%3A2"), allowedLayers), null);
assert.equal(validContext({ ...historical, codes: ["ARG", "ARG"] }), false);
assert.equal(validContext({ ...historical, first: 2025 }), false);
assert.equal(validContext({ ...contexts.at(-1), weights: [0, 0, 0, 0, 0] }), false);

const project = newProject([], "Cono Sur");
project.collections.push({ id: "countries", title: "Perfiles", references: [
  { kind: "country", id: "ARG", label: "Argentina" }, { kind: "country", id: "ZZZ", label: "Referencia retirada" }
] });
project.comparisons = contexts.map((context, index) => ({ id: `context-${index}`, context, title: context.kind }));
project.notes.push({ id: "note", body: "<em>Nota local</em>", target: { kind: "comparison", id: "context-0" } });
assert.ok(validProject(project));
assert.deepEqual(decodeProject(encodeProject(project)), { ...project, notes: [] });
assert.deepEqual(decodeProject(encodeProject(project, true)), project);
const { reports, pins, ...oldProject } = project;
assert.deepEqual(parseLibrary(JSON.stringify({ version: 1, projects: [oldProject] })).projects[0], project);
assert.deepEqual(decodeProject(JSON.stringify({ format: "georisk-research", version: 1, project: oldProject })), project);
const report = { title: "Economía", description: "", codes: ["ARG", "BRA"], sections: ["trade"],
  indicators: ["MERCH.BALANCE"], first: 2022, last: 2025, contextIds: [], table: true, chart: true };
assert.ok(validReport(report));
assert.equal(validReport({ ...report, privateNotes: true }), false);
assert.equal(validReport({ ...report, first: 1900 }), false);
assert.deepEqual(decodeReport(JSON.stringify({ format: "georisk-report", version: 1, config: report })), report);
assert.throws(() => decodeReport(JSON.stringify({ format: "georisk-report", version: 1, config: { ...report, rows: [] } })), /structure/);
assert.ok(validContext({ kind: "atlas", first: { unit: "century", start: 19, end: null }, second: null,
  continent: "", country: "ARG", category: "", route: "argentine-independence", group: "first" }));
assert.throws(() => newProject([project], " cono sur "), /name/);
assert.throws(() => decodeProject(encodeProject({ ...project, comparisons: [] }, true)), /structure/);
assert.throws(() => decodeProject('{"format":"georisk-research","version":3,"project":{}}'), /version/);
assert.throws(() => decodeProject('{"format":"georisk-research","version":1,"project":{"extra":true}}'), /structure/);
assert.throws(() => decodeProject("{"), /json/);
assert.throws(() => decodeProject("á".repeat(MAX_BYTES / 2 + 1)), /size/);

let raw = null;
let denied = false;
const read = () => raw;
const write = next => {
  if (denied) return false;
  raw = next;
  return true;
};
const store = createResearchStore(read, write);
const stale = createResearchStore(read, write);
assert.deepEqual(store.open().projects, []);
const saved = store.save([project]);
assert.throws(() => stale.save([]), /changed/);
denied = true;
assert.throws(() => store.save([]), /storage/);
assert.throws(() => store.save([project, project]), /structure/);
assert.deepEqual(parseLibrary(raw), saved);
assert.deepEqual(store.open(), saved);
raw = '{"version":3,"projects":[]}';
const future = createResearchStore(read, write);
assert.throws(() => future.open(), /version/);
assert.equal(future.backup(), raw);
assert.throws(() => createResearchStore(() => false, write).open(), /version/);
