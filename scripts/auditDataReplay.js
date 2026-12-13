import { execFileSync } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { compareDataReplay, checkReplayBaseline } from "./compareDataReplay.js";

const [destination, mode, ...extra] = process.argv.slice(2);
if (!destination || extra.length || (mode && mode !== "--inventory")) {
  throw new Error("Uso: npm run audit:data-replay -- <informe-nuevo.json> [--inventory]");
}
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const head = git("rev-parse", "HEAD");
const baseline = JSON.parse(await fs.readFile("reports/data-replay-baseline.json", "utf8"));
const stages = JSON.parse(await fs.readFile("package.json", "utf8")).scripts["build:data"].split(" && ");
const entries = stages.map(stage => /^node (scripts\/[A-Za-z0-9_-]+\.js)$/.exec(stage)?.[1]);
if (entries.some(entry => !entry)) throw new Error("Hay una etapa del generador sin identificar");
const inputs = ["scripts/lib", ...entries, "scripts/compareDataReplay.js", "scripts/auditDataReplay.js", "package.json", "package-lock.json"];
if (git("status", "--porcelain", "--untracked-files=all", "--", "data", "assets", ...inputs)) {
  throw new Error("Confirmá las entradas y el generador en Git antes de la reconstrucción");
}
const object = file => git("rev-parse", `${head}:${file}`);
const provenance = {
  curatedBase: git("rev-parse", `${baseline.curatedBase}^{commit}`),
  curatedTree: object("data"),
  rawTree: object("data/raw"),
  assetsTree: object("assets"),
  lockfile: object("package-lock.json"),
  pipeline: entries.map(file => ({ file, blob: object(file) })),
  libraries: object("scripts/lib"),
  comparator: object("scripts/compareDataReplay.js"),
  runner: object("scripts/auditDataReplay.js"),
  node: process.version
};
if (!mode) {
  if (baseline.version !== 2) throw new Error("La verificación requiere una referencia versionada con procedencia");
  checkReplayBaseline({ filesCompared: baseline.filesCompared, files: [], provenance }, baseline);
}

const prefix = "georisk-data-replay-";
const workspace = await fs.mkdtemp(path.join(os.tmpdir(), prefix));
try {
  const archive = path.join(workspace, "input.tar");
  git("archive", "--format=tar", `--output=${archive}`, head, "data", "assets");
  execFileSync("tar", ["-xf", archive, "-C", workspace], { stdio: "inherit", timeout: 120_000 });
  for (const file of entries) {
    execFileSync(process.execPath, [path.resolve(file)], { cwd: workspace, stdio: "inherit", timeout: 120_000 });
  }
  const report = { revision: head, provenance, ...await compareDataReplay("data", path.join(workspace, "data"), { hashOutput: true }) };
  const reference = mode ? { ...baseline, version: 1 } : baseline;
  const comparison = checkReplayBaseline(report, reference);
  await fs.writeFile(destination, JSON.stringify({ ...report, comparison }, null, 2) + "\n", { flag: "wx" });
  console.log(`${report.filesCompared} archivos comparados; ${comparison.resolved} divergencias reconciliadas; ${comparison.unexpected.length} nuevas`);
  if (comparison.unexpected.length) process.exitCode = 1;
} finally {
  if (path.dirname(workspace) !== path.resolve(os.tmpdir()) || !path.basename(workspace).startsWith(prefix)) {
    throw new Error("Directorio temporal inesperado");
  }
  await fs.rm(workspace, { recursive: true, force: true });
}
