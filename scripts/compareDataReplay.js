import fs from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

const countryCode = /^[A-Z]{3}$/;
const objects = value => value !== null && typeof value === "object" && !Array.isArray(value);
const keyText = value => value.normalize("NFKD").toLowerCase().replace(/\p{Mark}|[^\p{Letter}\p{Number}]/gu, "");

function identity(row) {
  if (!objects(row)) return null;
  const name = row.name ?? row.title ?? row.event;
  const id = row.id ?? row.code;
  if (id == null && typeof name !== "string") return null;
  return JSON.stringify([row.country ?? null, row.source === "history.events" ? row.source : null, id ?? keyText(name)]);
}

function keyedRows(rows) {
  const grouped = new Map();
  for (const row of rows) {
    const key = identity(row);
    if (key === null) return null;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(row);
  }
  return grouped;
}

function category(file, field, before, after) {
  if (file === "country_weights.json" && field === "generatedAt" &&
      [before, after].every(value => typeof value === "string" && Number.isFinite(Date.parse(value)))) return "build-timestamp";
  if (field.endsWith("$order")) return "order";
  if (/source|provenance|license|reference/i.test(field)) return "source";
  if (/alias/i.test(field)) return "alias";
  if (/curation|^curad|campaign|parentConflict|hierarchy/i.test(field)) return "curation";
  if (/metadata|updated|generatedAt/i.test(field)) return "metadata";
  return "content";
}

export function compareReplayFile(file, original, replay) {
  const changes = [];
  const country = /(?:^|\/)([A-Z]{3})\.json$/.exec(file)?.[1] ?? null;
  function emit(field, context, before, after) {
    changes.push({ ...context, field, category: category(file, field, before, after),
      kind: before === undefined ? "added" : after === undefined ? "removed" : "changed", before, after });
  }
  function walk(before, after, segments, context) {
    if (isDeepStrictEqual(before, after)) return;
    const field = segments.join(".") || "$file";
    if (objects(before) && objects(after)) {
      for (const key of [...new Set([...Object.keys(before), ...Object.keys(after)])].sort()) {
        const next = countryCode.test(key) && !segments.length ? { ...context, country: key } : context;
        walk(Object.hasOwn(before, key) ? before[key] : undefined, Object.hasOwn(after, key) ? after[key] : undefined,
          [...segments, key], next);
      }
      return;
    }
    if (Array.isArray(before) && Array.isArray(after)) {
      const left = keyedRows(before);
      const right = keyedRows(after);
      if (left && right) {
        const a = before.map(identity);
        const b = after.map(identity);
        if (isDeepStrictEqual([...a].sort(), [...b].sort()) && !isDeepStrictEqual(a, b)) emit(`${field}.$order`, context, a, b);
        for (const key of new Set([...left.keys(), ...right.keys()])) {
          const x = left.get(key) || [];
          const y = right.get(key) || [];
          // Cancel exact matches before pairing remaining occurrences of a duplicate key.
          const unmatched = x.filter(row => {
            const match = y.findIndex(item => isDeepStrictEqual(row, item));
            if (match < 0) return true;
            y.splice(match, 1);
            return false;
          });
          for (let i = 0; i < Math.max(unmatched.length, y.length); i++) {
            const row = unmatched[i] ?? y[i];
            const type = /timeline|history\.events/i.test(file + field) ? "event" : /conflict/i.test(file + field) ? "conflict" : "record";
            const name = row.title ?? row.name ?? row.event ?? null;
            walk(unmatched[i], y[i], [...segments, `[${key}:${i + 1}]`], {
              ...context, country: row.country ?? context.country, id: row.id ?? row.code ?? context.id, [type]: name
            });
          }
        }
        return;
      }
    }
    emit(field, context, before, after);
  }
  walk(original, replay, [], { country });
  return changes;
}

async function jsonFiles(root, relative = "") {
  const result = [];
  for (const entry of await fs.readdir(path.join(root, relative), { withFileTypes: true })) {
    const next = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory() && next !== "raw") result.push(...await jsonFiles(root, next));
    else if (entry.isFile() && entry.name.endsWith(".json")) result.push(next);
  }
  return result;
}

export async function compareDataReplay(curated, replay, { hashOutput = false } = {}) {
  const a = new Set(await jsonFiles(curated));
  const b = new Set(await jsonFiles(replay));
  const files = [];
  const output = hashOutput ? createHash("sha256") : null;
  const parse = source => source === undefined ? undefined : JSON.parse(source.replace(/^\uFEFF/, ""));
  for (const file of [...new Set([...a, ...b])].sort()) {
    const left = a.has(file) ? await fs.readFile(path.join(curated, file), "utf8") : undefined;
    const right = b.has(file) ? await fs.readFile(path.join(replay, file), "utf8") : undefined;
    if (output && right !== undefined) {
      const weights = file === "country_weights.json" ? parse(right) : null;
      if (objects(weights) && category(file, "generatedAt", weights.generatedAt, weights.generatedAt) === "build-timestamp") {
        delete weights.generatedAt;
        output.update(JSON.stringify([file, weights]));
      } else {
        output.update(JSON.stringify([file, right]));
      }
    }
    if (left === right) continue;
    const changes = compareReplayFile(file, parse(left), parse(right));
    files.push({ file, changes, formatOnly: !changes.length });
  }
  return { filesCompared: new Set([...a, ...b]).size, files, ...(output && { outputHash: output.digest("hex") }) };
}

function sortedJson(value) {
  if (Array.isArray(value)) return value.map(sortedJson);
  if (!objects(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, sortedJson(value[key])]));
}

export function replayDifferenceFingerprints(report) {
  return report.files.flatMap(({ file, changes }) => changes
    .filter(change => change.category !== "build-timestamp")
    .map(change => ({ file, field: change.field, fingerprint: createHash("sha256")
      .update(JSON.stringify([file, sortedJson(change)])).digest("hex") })));
}

export function checkReplayBaseline(report, baseline) {
  if (![1, 2].includes(baseline.version) || baseline.filesCompared !== report.filesCompared ||
      !Array.isArray(baseline.knownDifferences) || !baseline.knownDifferences.every(value => /^[a-f0-9]{64}$/.test(value))) {
    throw new Error("La referencia de reconstrucción no corresponde al alcance comparado");
  }
  if (baseline.version === 2 && (!objects(baseline.provenance) || !isDeepStrictEqual(baseline.provenance, report.provenance))) {
    throw new Error("La procedencia de la reconstrucción no coincide con la referencia");
  }
  const remaining = new Map();
  for (const hash of baseline.knownDifferences) remaining.set(hash, (remaining.get(hash) ?? 0) + 1);
  const unexpected = [];
  for (const entry of replayDifferenceFingerprints(report)) {
    const count = remaining.get(entry.fingerprint) ?? 0;
    if (count === 0) unexpected.push(entry);
    else remaining.set(entry.fingerprint, count - 1);
  }
  return { unexpected, resolved: [...remaining.values()].reduce((sum, count) => sum + count, 0) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [curated, replay, report, option, baselinePath, ...extra] = process.argv.slice(2);
  if (!curated || !replay || !report || extra.length || (option !== undefined && (option !== "--baseline" || !baselinePath))) {
    throw new Error("Uso: node scripts/compareDataReplay.js <datos-curados> <datos-replay> <informe-nuevo.json> [--baseline <referencia.json>]");
  }
  const summary = await compareDataReplay(curated, replay);
  await fs.writeFile(report, JSON.stringify(summary, null, 2) + "\n", { flag: "wx" });
  console.log(`${summary.filesCompared} archivos comparados, ${summary.files.filter(file => !file.formatOnly).length} con diferencias semánticas.`);
  if (baselinePath) {
    const result = checkReplayBaseline(summary, JSON.parse(await fs.readFile(baselinePath, "utf8")));
    console.log(`Referencia: ${result.resolved} diferencias reconciliadas; ${result.unexpected.length} diferencias nuevas.`);
    if (result.unexpected.length) {
      for (const { file, field } of result.unexpected.slice(0, 10)) console.error(`${file}: ${field}`);
      process.exitCode = 1;
    }
  }
}
