import assert from "node:assert/strict";
import fs from "node:fs";
import { formatReportCell, reportSeries } from "../../app-research-report.js";
import { compareSeries } from "../../app-series-compare.js";
import { indicators } from "../../app-country-series.js";
import { tradeAsSeries, tradeIndicators } from "../../app-trade-ui.js";

for (const language of ["es-AR", "en-US"]) {
  const formatter = new Intl.NumberFormat(language);
  assert.equal(formatReportCell(2025, formatter, "—", true), "2025");
  assert.equal(formatReportCell(2025, formatter, "—"), language === "en-US" ? "2,025" : "2.025");
  assert.equal(formatReportCell(null, formatter, "—", true), "—");
}

const read = file => JSON.parse(fs.readFileSync(new URL(`../../data/countries/${file}.json`, import.meta.url), "utf8"));
const codes = ["ARG", "BRA", "CHL"];
const data = { compareSeries, indicators: { ...indicators, ...tradeIndicators },
  series: new Map(codes.map(code => [code, [...read(`series/${code}`).series, ...tradeAsSeries(read(`trade/${code}`))]])) };
const config = { codes, sections: ["statistics", "trade"], indicators: ["SP.POP.TOTL", "MERCH.BALANCE"], first: 2020, last: 2023 };
const saved = [{ context: { kind: "historical", codes: ["BRA", "ARG", "CHL"], indicator: "SP.POP.TOTL", first: 2021,
  last: 2023, base: 2021, mode: "index" } }];
const [trade, population] = reportSeries(config, saved, data, "es");
assert.deepEqual(population.codes, saved[0].context.codes);
assert.deepEqual(population.rows[0].comparison, [100, 100, 100]);
assert.ok(population.values.every(row => row[5] === "100" && row[10].includes("2021")));
const argentina = read("trade/ARG").rows.find(row => row[0] === 2023);
const balance = trade.values.find(row => row[1] === "ARG" && row[3] === 2023);
assert.equal(balance[4], argentina[1] - argentina[2]);
assert.ok(balance[4] < 0 && balance[6].includes("TM.VAL.MRCH.CD.WT"));
assert.deepEqual(reportSeries({ ...config, sections: ["history"] }, saved, data, "es"), []);
