import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { readWdiIndicator } from "./country-series.js";
import { writeJsonIfChanged } from "./resilient-fs.js";

const inputs = [
  ["exports", "TX.VAL.MRCH.CD.WT", "263f6b55e18544f579b2cc4a13ddb94ebfc5165d8285fc47495d3499b4a65a97"],
  ["imports", "TM.VAL.MRCH.CD.WT", "c5acda4829c3023198732d13e66df09ab0c744b863b3b47e8242be6e82f74ac5"]
];
const firstYear = 2015;
const lastYear = 2025;
const yearCount = lastYear - firstYear + 1;
const wdi = { source: "WTO via World Development Indicators", license: "CC BY 4.0", retrieved: "2026-12-04", currency: "USD", unit: "current USD" };
const indec = {
  source: "INDEC Informa, febrero de 2026, cuadro 3.1.6",
  url: "https://biblioteca.indec.gob.ar/bases/minde/indec_informa_02_26.pdf#page=39",
  license: "Creative Commons (atribución a INDEC según el aviso de la publicación)",
  scope: "merchandise excluding free zones",
  currency: "USD", unit: "thousands of current USD", exportsValuation: "FOB", importsValuation: "CIF"
};

export async function buildMerchandiseTrade(codes, dataDir, reportsDir) {
  const allowed = new Set(codes);
  const catalogues = await Promise.all(inputs.map(async ([flow, indicator, digest]) => {
    const file = path.join(dataDir, "raw", `merchandise-${flow}.csv`);
    if (createHash("sha256").update(await fs.readFile(file)).digest("hex") !== digest) {
      throw new Error(`Unexpected WDI snapshot for ${indicator}`);
    }
    return readWdiIndicator(file, indicator, allowed, { allowZero: true });
  }));
  const target = path.join(dataDir, "countries", "trade");
  await fs.mkdir(target, { recursive: true });
  const coverage = { profiles: codes.length, observations: 0, profilesWithBoth: 0, complete: [] };
  for (const code of [...codes].sort()) {
    const [exports, imports] = catalogues.map(catalogue => catalogue.get(code));
    const values = [exports, imports].map(entry => new Map(entry?.points));
    const rows = Array.from({ length: yearCount }, (_, offset) => {
      const year = firstYear + offset;
      return [year, ...values.map(series => series.get(year) ?? null)];
    });
    const paired = rows.filter(([, outbound, inbound]) => outbound !== null && inbound !== null).length;
    coverage.observations += rows.reduce((total, [, outbound, inbound]) => total + Number(outbound !== null) + Number(inbound !== null), 0);
    coverage.profilesWithBoth += Number(paired > 0);
    if (paired === yearCount) coverage.complete.push(code);
    await writeJsonIfChanged(path.join(target, `${code}.json`), {
      code, ...wdi, updated: [exports?.updated ?? null, imports?.updated ?? null], rows
    }, { spaces: 0 });
  }
  const raw = JSON.parse(await fs.readFile(path.join(dataDir, "raw", "indec-merchandise-arg-bra.json"), "utf8"));
  const bilateral = { reporter: "ARG", partner: "BRA", ...indec, originalSha256: raw.originalSha256, rows: [] };
  for (const year of Object.keys(raw.data.Brasil).sort()) {
    const { exports, imports, balance } = raw.data.Brasil[year];
    const totals = raw.data.Total[year];
    if (![exports, imports, balance, totals?.exports, totals?.imports].every(Number.isSafeInteger) ||
      exports < 0 || imports < 0 || totals.exports < exports || totals.imports < imports ||
      Math.abs(balance - (exports - imports)) > 1 ||
      !Array.isArray(raw.states[year]) || raw.states[year].length !== 2 ||
      !raw.states[year].every(state => ["estimated", "provisional"].includes(state))) {
      throw new Error(`Invalid INDEC table 3.1.6 row for ${year}`);
    }
    bilateral.rows.push({
      year: Number(year), exports, imports, balance, states: raw.states[year],
      exportShare: totals.exports ? exports / totals.exports * 100 : null,
      importShare: totals.imports ? imports / totals.imports * 100 : null
    });
  }
  await writeJsonIfChanged(path.join(target, "ARG-BRA.json"), bilateral, { spaces: 0 });
  await writeJsonIfChanged(path.join(reportsDir, "merchandise-trade-coverage.json"), {
    ...wdi, firstYear, lastYear, ...coverage, indicators: inputs.map(([, indicator]) => indicator)
  }, { spaces: 2 });
}
