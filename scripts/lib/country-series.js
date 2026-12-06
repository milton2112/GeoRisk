import fs from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import csvParser from "csv-parser";
import { writeJsonIfChanged } from "./resilient-fs.js";

const inputs = [
  ["population.csv", "SP.POP.TOTL"],
  ["worldbank_gdp.csv", "NY.GDP.MKTP.CD"],
  ["gdp_per_capita.csv", "NY.GDP.PCAP.CD"],
  ["life_expectancy.csv", "SP.DYN.LE00.IN"]
];

export async function readWdiIndicator(file, indicator, allowedCodes, { allowZero = false } = {}) {
  const bytes = await fs.readFile(file);
  const header = bytes.toString("utf8", 0, 1024);
  const updated = /^"Last Updated Date","(\d{4}-\d{2}-\d{2})"/m.exec(header)?.[1];
  if (!updated || !header.includes('"Data Source","World Development Indicators"')) throw new Error(`Unexpected WDI metadata: ${file}`);
  const countries = new Map();
  const seen = new Set();
  const rows = Readable.from([bytes]).pipe(csvParser({ skipLines: 4 }));
  for await (const row of rows) {
    const code = row["Country Code"];
    if (row["Indicator Code"] !== indicator || !allowedCodes.has(code)) continue;
    if (seen.has(code)) throw new Error(`Duplicate series ${indicator}/${code}`);
    seen.add(code);
    const points = Object.keys(row).filter(key => /^\d{4}$/.test(key))
      .sort().flatMap(year => {
        const raw = row[year]?.trim();
        if (!raw) return [];
        const value = Number(raw);
        if (!Number.isFinite(value) || value < 0) throw new Error(`Invalid ${indicator}/${code}/${year}`);
        return allowZero || value > 0 ? [[Number(year), value]] : [];
      });
    if (points.length) countries.set(code, { indicator, updated, points });
  }
  if (!countries.size) throw new Error(`No profile data in ${file} for ${indicator}`);
  return countries;
}

const auditedFields = ["general.officialName", "general.capital", "general.geography.areaKm2", "general.cities", "general.subdivisions",
  "general.languages", "general.currency", "general.symbols", "history.year", "general.population", "economy.gdp", "economy.gdpPerCapita",
  "economy.inflation", "economy.exports", "economy.industries", "politics.system", "general.stateStructure", "politics.organizations", "politics.relations"];

function auditProfile(country, series) {
  const estimated = new Set(country.metadata?.quality?.estimatedFields || []);
  const fields = { missing: [], zero: [], estimated: [], withoutSectionSource: [] };
  for (const field of auditedFields) {
    const names = field.split(".");
    const [section] = names;
    const value = names.reduce((parent, key) => parent?.[key], country);
    const present = typeof value === "number" ? Number.isFinite(value) : typeof value === "object" && value !== null
      ? Object.keys(value).length > 0 : typeof value === "string" && Boolean(value.trim());
    if (!present) fields.missing.push(field);
    if (value === 0) fields.zero.push(field);
    if (estimated.has(field)) fields.estimated.push(field);
    if (!country.metadata?.sources?.[section]?.length) fields.withoutSectionSource.push(field);
  }
  return { ...fields, profileUpdated: country.metadata?.updatedAt || null, series: Object.fromEntries(series.map(({ indicator, updated, points }) => [indicator, {
    updated, firstYear: points[0][0], lastYear: points.at(-1)[0], observations: points.length,
    gaps: points.at(-1)[0] - points[0][0] + 1 - points.length
  }])) };
}

function compareLatestSharedObservation(series) {
  const entries = inputs.slice(0, 3).map(([, indicator]) => series.find(item => item.indicator === indicator));
  if (entries.some(entry => !entry)) return null;
  const [population, gdp, perCapita] = entries.map(item => new Map(item.points));
  for (const [year, value] of [...perCapita].reverse()) {
    if (!population.has(year) || !gdp.has(year)) continue;
    const difference = Math.abs(gdp.get(year) / population.get(year) - value) / value;
    return difference > 0.02 ? { year, relativeDifference: difference } : null;
  }
  return null;
}

export async function buildCountrySeries(countries, dataDir, reportsDir) {
  const codes = Object.keys(countries).sort();
  const allowedCodes = new Set(codes);
  const catalogues = await Promise.all(inputs.map(([file, indicator]) => readWdiIndicator(path.join(dataDir, "raw", file), indicator, allowedCodes)));
  const target = path.join(dataDir, "countries", "series");
  await fs.mkdir(target, { recursive: true });
  const profiles = {};
  const differences = {};
  for (const code of codes) {
    const series = catalogues.map(catalogue => catalogue.get(code)).filter(Boolean);
    await writeJsonIfChanged(path.join(target, `${code}.json`), { code, series }, { spaces: 0 });
    profiles[code] = auditProfile(countries[code], series);
    const discrepancy = compareLatestSharedObservation(series);
    if (discrepancy) differences[code] = discrepancy;
  }
  const indicatorCoverage = Object.fromEntries(inputs.map(([, id], i) => [id, catalogues[i].size]));
  const fieldSummary = Object.fromEntries(auditedFields.map(field => [field, Object.fromEntries(
    ["missing", "zero", "estimated", "withoutSectionSource"].map(status => [status, Object.values(profiles).filter(profile => profile[status].includes(field)).length])
  )]));
  await writeJsonIfChanged(path.join(reportsDir, "country-series-coverage.json"), {
    profilesAudited: codes.length, indicatorCoverage, fieldSummary,
    indicatorComparison: { definition: "Latest shared WDI year with GDP/population more than 2% away from reported GDP per capita; review only.", differences },
    fieldStatusDefinition: "Presence, zero and explicit estimates are separate flags; section source does not establish field-level provenance. Series years and WDI release dates are separate.",
    profiles
  }, { spaces: 2 });
  console.log("WDI country series:", JSON.stringify(indicatorCoverage));
}
