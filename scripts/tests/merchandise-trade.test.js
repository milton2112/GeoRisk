import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { buildMerchandiseTrade } from "../lib/merchandise-trade.js";
import { applyOrganizationMemberships } from "../lib/organization-memberships.js";
import { curateConflictEntry } from "../lib/conflict-batch-curation.js";
import { isMerchandiseTrade, isBilateralTrade, tradeAsSeries } from "../../app-trade-ui.js";

const read = async file => JSON.parse(await fs.readFile(file, "utf8"));
const codes = Object.keys(await read("data/countries_index.json"));
const temporary = await fs.mkdtemp(path.join(os.tmpdir(), "georisk-merchandise-"));
try {
  const raw = path.join(temporary, "raw");
  const reports = path.join(temporary, "reports");
  await fs.mkdir(raw);
  await fs.mkdir(reports);
  for (const input of ["merchandise-exports.csv", "merchandise-imports.csv", "indec-merchandise-arg-bra.json"]) {
    await fs.copyFile(path.join("data", "raw", input), path.join(raw, input));
  }
  await buildMerchandiseTrade(codes, temporary, reports);
  for (const code of [...codes, "ARG-BRA"]) {
    const relative = path.join("countries", "trade", `${code}.json`);
    assert.deepEqual(await fs.readFile(path.join(temporary, relative)), await fs.readFile(path.join("data", relative)), code);
    const payload = await read(path.join(temporary, relative));
    assert.ok(code === "ARG-BRA" ? isBilateralTrade(payload) : isMerchandiseTrade(payload, code), code);
  }
  const coverage = await read(path.join(reports, "merchandise-trade-coverage.json"));
  assert.equal(coverage.profiles, 183);
  assert.equal(coverage.observations, 3796);
  assert.equal(coverage.complete.length, 171);
  assert.equal(coverage.profilesWithBoth, 173);
  for (const code of ["ARG", "BOL", "BRA", "CHL", "CHN", "DEU", "FRA", "GBR", "IND", "JPN", "MEX", "PRY", "URY", "USA"]) {
    assert.ok(coverage.complete.includes(code), code);
  }
  const bilateral = await read(path.join(temporary, "countries", "trade", "ARG-BRA.json"));
  const row = bilateral.rows[1];
  assert.deepEqual([row.exports, row.imports, row.balance, ...row.states], [12760949, 18356845, -5595895, "estimated", "provisional"]);
  assert.equal(row.exportShare, 12760949 / 87076965 * 100);
  assert.equal(row.importShare, 18356845 / 75791119 * 100);
} finally {
  await fs.rm(temporary, { recursive: true, force: true });
}

assert.deepEqual(tradeAsSeries({ updated: ["2026-11-11", "2026-11-11"], rows: [[2020, null, 2], [2021, 0, 2], [2022, 2, 2]] })[2].points,
  [[2021, -2], [2022, 0]]);

const definitions = await read("data/raw/organization-memberships.json");
const profiles = await read("data/countries_full.json");
const memberIds = [];
for (const code of codes) {
  const full = profiles[code].politics.organizations.filter(entry => entry.id === "EU");
  const publicProfile = await read(`data/countries/${code}.json`);
  assert.deepEqual(publicProfile.politics.organizations.filter(entry => entry.id === "EU"), full, code);
  assert.ok(full.length <= 1, code);
  const member = full[0];
  if (member?.status === "current") memberIds.push(code);
  assert.equal(publicProfile.politics.relations.economicBlocs?.includes("Unión Europea") === true,
    member?.status === "current", code);
  assert.equal(publicProfile.politics.relations.blocs?.includes("Unión Europea") === true,
    member?.status === "current", code);
  if (member) assert.ok(member.source.startsWith("https://european-union.europa.eu/") && member.verifiedOn === definitions[0].verifiedOn, code);
}
assert.deepEqual(memberIds.sort(), "AUT BEL BGR CYP CZE DEU DNK ESP EST FIN FRA GRC HRV HUN IRL ITA LTU LUX LVA MLT NLD POL PRT ROU SVK SVN SWE".split(" "));
assert.equal(profiles.NLD.politics.organizations.find(row => row.id === "EU").predecessorSince, "1958-01-01");
const former = profiles.GBR.politics.organizations.find(row => row.id === "EU");
assert.deepEqual([former.status, former.startOn, former.predecessorSince, former.endOn],
  ["historical", "1993-11-01", "1973-01-01", "2020-01-31"]);
const before = JSON.stringify(profiles);
assert.equal(JSON.stringify(applyOrganizationMemberships(profiles, definitions)), before);

const bad = { name: "Batalla del Alto de la Alianza", startYear: 1880, parent: "Guerra del Pacífico",
  campaign: "Guerra del Pacífico de la Segunda Guerra Mundial", scale: "mundial" };
const fixed = curateConflictEntry(bad);
assert.equal(fixed.parent, bad.parent);
assert.equal(fixed.campaign, `Campana vinculada a ${bad.parent}`);
assert.equal(fixed.scale, "regional");
assert.equal(curateConflictEntry({ ...bad, name: "Batalla de Midway", startYear: 1942, parent: "Segunda Guerra Mundial" }).campaign, bad.campaign);
console.log("merchandise-trade.test.js ok: reproducible trade, membership integrity and Pacific War regression.");
