import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { EXTRA_SAFE_CONFLICT_RENAMES, EXTRA_CURATED_CONFLICT_DETAIL_FIXES } from "../lib/conflict-curation-extra.js";
import { normalizeVisibleValue } from "../lib/visible-data-corrections.js";
import { overlapStatus } from "../data-tools/dyadic-overlap.js";
const activeYears = new Set([2011,2013]);
assert.equal(overlapStatus({},activeYears,2012,2012),"no-active-year");
assert.equal(overlapStatus({},activeYears,2012,2013),"ambiguous-overlap");
assert.equal(overlapStatus({},activeYears,undefined,2013),"outside-or-unknown");
assert.equal(overlapStatus({},activeYears,2026,2026),"outside-or-unknown");
assert.equal(overlapStatus({},undefined,2011,2011),"check-id");
import { checkReplayBaseline, compareReplayFile, replayDifferenceFingerprints } from "../compareDataReplay.js";

const { scripts } = JSON.parse(await fs.readFile(new URL("../../package.json", import.meta.url), "utf8"));
const golab = EXTRA_SAFE_CONFLICT_RENAMES["Batalla de Goląb"];
assert.equal(golab, EXTRA_SAFE_CONFLICT_RENAMES["Batalla de Gołąb"]);
assert.equal(EXTRA_CURATED_CONFLICT_DETAIL_FIXES[golab].region, "Polonia");
assert.equal(EXTRA_CURATED_CONFLICT_DETAIL_FIXES[golab].parent, "El Diluvio");
const observedActive = JSON.parse(await fs.readFile(new URL("../../data/raw/military.json", import.meta.url), "utf8")).NZL;
const nzProfile = JSON.parse(await fs.readFile(new URL("../../data/countries/NZL.json", import.meta.url), "utf8"));
for (const key of ["active", "activeYear", "activeObservation"]) assert.deepEqual(nzProfile.military[key], observedActive[key]);
assert.equal(nzProfile.military.reserve, undefined);
const source = "https://example.test/raw/source";
const replayEntry = { name: "Conflicto afgano-iraní de 2021", source, startYear: 2021 };
const curatedEntry = { ...replayEntry, name: "Conflicto afgano-Iraní de 2021" };
assert.deepEqual(normalizeVisibleValue(replayEntry), curatedEntry);
assert.deepEqual(normalizeVisibleValue(curatedEntry), curatedEntry);
const joybar = { name: "Batalla de Joybar", startYear: 2011, endYear: 2011, region: "Kapisa, Afganistán",
  war: "Guerra de Afganistán", chronology: [{ year: 2001, event: "Inicio registrado del conflicto o acción militar." }] };
const correctedJoybar = { ...joybar, chronology: [{ ...joybar.chronology[0], year: 2011 }] };
assert.deepEqual(normalizeVisibleValue(joybar), correctedJoybar);
assert.deepEqual(normalizeVisibleValue(correctedJoybar), correctedJoybar);
for (const entry of [{ ...joybar, name: "Otro episodio" }, { ...joybar, region: "Otra región" },
  { ...joybar, chronology: [{ year: 2001, event: "Inicio documentado en una fuente." }] }]) {
  assert.deepEqual(normalizeVisibleValue(entry), entry);
}
const timelineEntry = { country: "IRN", source: "military.conflicts", year: 2021, title: replayEntry.name };
const khaz = { ...joybar, name: "Batalla de Khaz Oruzgan", region: "Uruzgan, Afganistán", startYear: 2008, endYear: 2008,
  chronology: [{ ...joybar.chronology[0], year: 2010 }] };
const correctedKhaz = { ...khaz, chronology: [{ ...khaz.chronology[0], year: 2008 }] };
assert.deepEqual(normalizeVisibleValue(khaz), correctedKhaz);
assert.deepEqual(normalizeVisibleValue(correctedKhaz), correctedKhaz);
for (const [record, old, area, url] of [
  [correctedJoybar, 2001, "Asia", "https://www.defense.gouv.fr/de/node/6167"],
  [correctedKhaz, 2010, "Oceania", "https://www.awm.gov.au/visit/exhibitions/against-all-odds/troy-simmonds"]
]) {
  const source = { ...record, hierarchySources: [{ url }],
    cause: `Acción militar de ${old} vinculada a Conflicto regional de ${area}, centrada en control territorial, rutas, posiciones o fuerzas en ${area}.` };
  const result = normalizeVisibleValue(source);
  assert.match(result.cause, /requiere verificación/);
  assert.deepEqual(normalizeVisibleValue(result), result);
  const replay = `Acción militar de ${record.startYear} vinculada a ${record.war}, centrada en control territorial, rutas, posiciones o fuerzas en ${record.region}.`;
  assert.equal(normalizeVisibleValue({ ...source, cause: replay }).cause, result.cause);
  for (const change of [{ hierarchySources: [] }, { war: "Otra" }, { endYear: 2020 }, { cause: "Texto editorial" }]) {
    const other = { ...source, ...change };
    assert.equal(normalizeVisibleValue(other).cause, other.cause);
  }
}
for (const entry of [{ ...khaz, region: "Kapisa, Afganistán" }, { ...khaz, endYear: 2009 },
  { ...khaz, chronology: [...khaz.chronology, { event: "Evento independiente", year: 2011 }] }]) {
  assert.deepEqual(normalizeVisibleValue(entry), entry);
}
const junon = { ...joybar, name: "Combate naval de la Junon contra la Fox (1778)",
  region: "Atlántico frente a Brest, Francia", war: "Guerra de Independencia de Estados Unidos",
  startYear: 1778, endYear: 1778, chronology: [{ ...joybar.chronology[0], year: 1809 }] };
const correctedJunon = { ...junon, chronology: [{ ...junon.chronology[0], year: 1778 }] };
assert.deepEqual(normalizeVisibleValue(junon), correctedJunon);
assert.deepEqual(normalizeVisibleValue(correctedJunon), correctedJunon);
const closure = year => [`Cierre o arreglo posterior pendiente de curaduría específica (${year})`];
for (const [record, obsolete] of [[correctedJoybar, 2001], [correctedKhaz, 2010], [correctedJunon, 1809]]) {
  const stale = { ...record, treaties: closure(obsolete) };
  const expected = { ...record, treaties: closure(record.endYear) };
  assert.deepEqual(normalizeVisibleValue(stale), expected);
  assert.deepEqual(normalizeVisibleValue(expected), expected);
  for (const other of [{ ...stale, name: "Otro episodio" }, { ...stale, endYear: record.endYear + 1 },
    { ...stale, treaties: [...stale.treaties, "Tratado documentado"] }]) {
    assert.deepEqual(normalizeVisibleValue(other), other);
  }
}
for (const entry of [{ ...junon, endYear: 1779 }, { ...junon, war: joybar.war }, { ...junon, region: joybar.region },
  { ...junon, chronology: [{ year: 1809, event: "Otro registro documentado" }] }]) {
  assert.deepEqual(normalizeVisibleValue(entry), entry);
}
const aggregate = JSON.parse(await fs.readFile(new URL("../../data/countries_full.json", import.meta.url), "utf8"));
for (const [country, sample] of [["AFG", correctedJoybar], ["FRA", correctedJoybar], ["USA", correctedJoybar],
  ["FRA", correctedJunon], ["AUS", correctedKhaz], ["USA", correctedKhaz]]) {
  for (const rows of [aggregate[country].conflicts, aggregate[country].military.conflicts]) {
    assert.deepEqual(rows.filter(row => row.name === sample.name).map(row => row.chronology), [sample.chronology]);
  }
}
{
  const attack = aggregate.USA.conflicts.find(row => row.name === "Ataque a Pearl Harbor");
  assert.equal(attack.startYear, 1941);
  assert.equal(attack.endYear, 1941);
  assert.match(attack.datePrecision, /7 de diciembre de 1941/);
  assert.equal(attack.hierarchySources[0].url, "https://www.history.navy.mil/pearlharbor");
  const marker = ["Cierre o arreglo posterior pendiente de curaduría específica (1941)"];
  const cleaned = normalizeVisibleValue({ ...attack, treaties: marker });
  assert.deepEqual(cleaned.treaties, []);
  assert.deepEqual(normalizeVisibleValue(cleaned), cleaned);
  assert.deepEqual(normalizeVisibleValue({ ...attack, name:"Otro", treaties:marker }).treaties, marker);
  assert.deepEqual(normalizeVisibleValue({ ...attack, treaties:["Acuerdo documentado"] }).treaties, ["Acuerdo documentado"]);
  for (const [code,name] of [["FRA","Batalla de Vinh"],["SYR","Operación Batalla por la Restauración de la Dignidad"]]) {
    const provisional = aggregate[code].conflicts.find(row=>row.name===name);
    assert.ok(provisional && provisional.startYear == null);
  }
}
for (const [codes, name, year, old] of [
  [["CHL","PER"], "Combate de Buenavista", 1880, 1838],
  [["CHL","PER"], "Combate de El Manzano", 1880, 1838],
  [["KOR","PRK","USA"], "Batalla de Cheonpyeong", 1950, 1951],
  [["FRA","TUN"], "Batalla de la borne 233", 1961, 1973],
  [["MAR"], "Ofensiva de Esmara-Tifariti", 1984, 1983]
]) {
  for (const code of codes) for (const parent of [aggregate[code], aggregate[code].military]) {
    const row = parent.conflicts.find(entry => entry.name === name);
    assert.equal(row.chronology[0].year, year);
    assert.equal(row.treaties[0], `Cierre o arreglo posterior pendiente de curaduría específica (${year})`);
    const stale = { ...row, chronology: [{ ...row.chronology[0], year: old }],
      treaties: [row.treaties[0].replace(String(year), String(old))] };
    assert.deepEqual(normalizeVisibleValue(stale), row);
    assert.deepEqual(normalizeVisibleValue(row), row);
    for (const variant of [{ region: "Otra" }, { hierarchySources: [] }, { endYear: year + 1 },
      { chronology: [{ event: "Referencia previa", year: old }], treaties: ["Referencia original"] }]) {
      const preserved = { ...stale, ...variant };
      assert.deepEqual(normalizeVisibleValue(preserved), preserved);
    }
  }
}
const replayRows = [{ ...timelineEntry, year: 2022 }, { ...timelineEntry, title: curatedEntry.name }];
const curatedRows = [{ ...timelineEntry, title: curatedEntry.name }, { ...timelineEntry, title: curatedEntry.name, year: 2023 }];
const [changedYear, changedName] = compareReplayFile("timeline_index.json", curatedRows, replayRows).sort((a, b) => b.field.localeCompare(a.field));
assert.equal(changedYear.country, "IRN");
assert.ok(changedYear.field.endsWith(".year"));
assert.equal(changedYear.before, 2023);
assert.equal(changedName.after, replayEntry.name);
const timestamps = compareReplayFile("country_weights.json", { generatedAt: "2026-12-01T00:00:00Z" }, { generatedAt: "2026-12-02T00:00:00Z" });
assert.equal(timestamps[0].category, "build-timestamp");
const replayReport = changes => ({ filesCompared: 2, files: [
  { file: "timeline_index.json", changes }, { file: "country_weights.json", changes: timestamps }
] });
const known = { version: 1, filesCompared: 2,
  knownDifferences: replayDifferenceFingerprints(replayReport([changedYear])).map(entry => entry.fingerprint) };
assert.deepEqual(checkReplayBaseline(replayReport([changedYear]), known), { unexpected: [], resolved: 0 });
assert.deepEqual(checkReplayBaseline(replayReport([]), known), { unexpected: [], resolved: 1 });
assert.equal(checkReplayBaseline(replayReport([changedYear, changedYear]), known).unexpected.length, 1);
assert.equal(checkReplayBaseline(replayReport([{ ...changedYear, after: 2024 }]), known).unexpected.length, 1);
assert.throws(() => checkReplayBaseline(replayReport([]), { ...known, filesCompared: 3 }), /alcance/);
const provenance = { rawTree: "raw-1", assetsTree: "assets-1", node: "v22.21.0" };
const pinned = { ...known, version: 2, provenance };
assert.deepEqual(checkReplayBaseline({ ...replayReport([]), provenance }, pinned), { unexpected: [], resolved: 1 });
for (const key of Object.keys(provenance)) {
  assert.throws(() => checkReplayBaseline({ ...replayReport([]), provenance: { ...provenance, [key]: "otro" } }, pinned), /procedencia/);
}
assert.throws(() => checkReplayBaseline(replayReport([]), pinned), /procedencia/);
for (const name of ["build:data", "fix:conflicts"]) {
  const commands = scripts[name].split(" && ");
  const compact = commands.indexOf("node scripts/compactStartupIndex.js");
  const indexes = commands.indexOf("node scripts/buildDataIndexes.js");
  for (const command of ["node scripts/applyConflictAutofix.js", "node scripts/applyVisibleDataCorrections.js", "node scripts/buildDataIndexes.js"]) {
    assert.equal(commands.filter(step => step === command).length, 1, name + ": required stage exactly once");
  }
  assert.ok(compact >= 0, name + " must refresh light country metrics, not wait for release measurement");
  assert.equal(commands.filter(command => command === "node scripts/compactStartupIndex.js").length, 1);
  assert.ok(compact > commands.indexOf("node scripts/applyConflictAutofix.js"));
  assert.ok(compact > commands.indexOf("node scripts/applyVisibleDataCorrections.js"));
  assert.ok(indexes > compact, "public profiles and search follow the same curated input");
}
const root = await fs.mkdtemp(path.join(os.tmpdir(), "georisk-data-pipeline-"));
const dataDir = path.join(root, "data");
const inputPath = path.join(dataDir, "countries_full.json");
const outputPath = path.join(dataDir, "countries_index.json");
const fixture = { TST: { name: "Test", continent: "Asia", military: { conflicts: [{ name: "A" }] } } };
const run = () => execFileSync(process.execPath, [fileURLToPath(new URL("../compactStartupIndex.js", import.meta.url))], {
  cwd: root, encoding: "utf8", timeout: 10000, stdio: "pipe"
});
try {
  await fs.mkdir(dataDir);
  await fs.writeFile(inputPath, JSON.stringify(fixture));
  run();
  assert.equal(JSON.parse(await fs.readFile(outputPath, "utf8")).TST.military.conflictCount, 1);
  fixture.TST.military.conflicts.push({ name: "B" });
  await fs.writeFile(inputPath, JSON.stringify(fixture));
  run();
  const compactBytes = await fs.readFile(outputPath, "utf8");
  assert.equal(JSON.parse(compactBytes).TST.military.conflictCount, 2, "newly curated counts update");
  const oldTime = new Date("2000-01-01T00:00:00Z");
  await fs.utimes(outputPath, oldTime, oldTime);
  const unchangedTime = (await fs.stat(outputPath)).mtimeMs;
  run();
  assert.equal(await fs.readFile(outputPath, "utf8"), compactBytes);
  assert.equal((await fs.stat(outputPath)).mtimeMs, unchangedTime, "unchanged compact output must not be rewritten");
  await fs.writeFile(outputPath, JSON.stringify(JSON.parse(compactBytes), null, 2));
  run();
  assert.equal(await fs.readFile(outputPath, "utf8"), compactBytes, "equivalent but verbose JSON is still compacted");
} finally {
  assert.equal(path.dirname(root), path.resolve(os.tmpdir()));
  assert.ok(path.basename(root).startsWith("georisk-data-pipeline-"));
  await fs.rm(root, { recursive: true, force: true });
}
console.log("data-pipeline.test.js ok: synchronized stages, updated counts and no identical writes");
