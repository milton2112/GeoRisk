import fs from "node:fs/promises";
import { checkReplayBaseline, replayDifferenceFingerprints } from "../compareDataReplay.js";
import { check, workspace } from "./inspect.js";

const [input, ...extra] = process.argv.slice(2);
check(input && !extra.length, "Uso: node scripts/data-tools/divergences.js informe-de-replay.json");
const report = JSON.parse(await fs.readFile(input,"utf8"));
const baseline = JSON.parse(await fs.readFile("reports/data-replay-baseline.json","utf8"));
const comparison = checkReplayBaseline(report,baseline);
check(!comparison.unexpected.length && !comparison.resolved && report.outputHash===baseline.referenceOutputHash,
  "Revisar cambios antes de clasificar una referencia distinta");
const rows = [], totals = {};
for (const {file,changes} of report.files) {
  const layer = file==="countries_full.json" ? "aggregate" : file==="country_weights.json" ? "bytes" :
    file.includes("countries/conflicts/") ? "detail" : file.startsWith("countries/") ? "profile" : "index";
  const [source,rule,impact] = {
    aggregate:["data/raw/conflicts.json + curaduría","buildDataset → applyConflictAutofix → applyVisibleDataCorrections","fichas, fragmentos e índices"],
    bytes:["perfiles y fragmentos","buildCountryWeights","auditorías internas, no pesos del radar"],
    profile:["countries_full","buildDataset y normalización visible","fichas y búsqueda"],
    detail:["countries_full y jerarquías","applyConflictAutofix y fragmentación","detalle de conflictos"],
    index:["countries_full y detalles","buildDataIndexes","atlas y consultas temporales"]
  }[layer];
  for (const change of changes) {
    const {field:path,category,kind,country,conflict,id}=change;
    const field = path.replace(/\[\[.*?\]:\d+\]/g,"");
    const group=category==="build-timestamp" ? "timestamp" : layer==="bytes" ? "derived-size" :
      category==="source" ? "provenance" : /chronology|year|date|treaties/i.test(field) ? "dates-and-agreements" :
      /name|alias/i.test(field) ? "aliases" : /parent|war|campaign|scale|hierarchy/i.test(field) ? "hierarchy" :
      /participants|relations|related/i.test(field) ? "relations" : /regions?|normaliz/i.test(field) ? "normalization" :
      /cause/.test(field) ? "cause-text" : category==="curation" ? "editorial" : "unclassified";
    const key=layer+"/"+group;
    totals[key]=(totals[key]||0)+1;
    rows.push({file,layer,entity:country || id || conflict || null, conflict,field:path,kind,category,group,source,rule,impact,
      status:group==="timestamp" ? "volatile" : "review",
      hypothesis:group==="derived-size" ? "Variación de bytes de entradas dependientes" :
        group==="cause-text" ? "Contrastar descripción generada y jerarquía editada" :
        group==="timestamp" ? "Hora de construcción" : null,
      fingerprint:replayDifferenceFingerprints({files:[{file,changes:[change]}]})[0]?.fingerprint ?? null});
  }
}
const output=(await workspace("analysis"))+"/differences.json";
await fs.writeFile(output,JSON.stringify({revision:report.revision,outputHash:report.outputHash,totals,rows},null,2)+"\n",{flag:"wx"});
console.log(output,rows.length,totals);
