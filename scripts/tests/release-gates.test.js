import "./release-prepare-notes.test.js";
import "./release-prepare-preflight.test.js";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import nativeFs from "node:fs";
import fs from "fs-extra";
import path from "node:path";
import vm from "node:vm";
import { retryFileOperation } from "../lib/resilient-fs.js";
import { resolveNpmInvocation } from "../lib/npm-runner.js";
import { renderStaticHostingHeaders } from "../lib/browser-security-policy.js";
import "./map-engine-bundle.test.js";
import "./export-security.test.js";
import "./pages-deployment.test.js";
import "./release-status.test.js";
import "./browser-screenshot.test.js";
import "./browser-map-pick.test.js";
import "./browser-country-renderer.test.js";
import "./browser-launch.test.js";
import "./browser-tile-cache.test.js";
import "./browser-run-report.test.js";
import "./critical-browser-evidence.test.js";
import "./map-diagnostic.test.js";
import "./data-pipeline.test.js";
import "./release-tag.test.js";

// Run real deadlines after the imported synchronous CLI fixtures have finished.
await import("./npm-runner.test.js");
const projectRoot = process.cwd();
assert.equal(await fs.readFile(path.join(projectRoot, "dist/public/_headers"), "utf8"), renderStaticHostingHeaders(), "build must publish the shared browser security headers");
let transientAttempts = 0;
const recoveredFileOperation = await retryFileOperation(() => {
  transientAttempts += 1;
  if (transientAttempts < 3) {
    const error = new Error("OneDrive lock");
    error.code = "UNKNOWN";
    throw error;
  }
  return "ok";
}, { attempts: 3, delayMs: 10 });
assert.equal(recoveredFileOperation, "ok", "operaciones de release deben tolerar bloqueos transitorios");
assert.equal(transientAttempts, 3, "reintento debe detenerse al recuperarse");

const npmInvocation = resolveNpmInvocation({
  npmExecPath: path.join(projectRoot, "package.json"),
  nodePath: process.execPath
});
assert.equal(npmInvocation.command, process.execPath, "automatizaciones deben invocar npm desde el binario Node activo");
assert.deepEqual(npmInvocation.argsPrefix, [path.join(projectRoot, "package.json")], "automatizaciones deben resolver un cli de npm explicito");

const indexHtml = await fs.readFile(path.join(projectRoot, "index.html"), "utf8");
const script = await fs.readFile(path.join(projectRoot, "script.js"), "utf8");
const criticalStyle = await fs.readFile(path.join(projectRoot, "style.css"), "utf8");
const polishStyle = await fs.readFile(path.join(projectRoot, "style-polish.css"), "utf8");
const sw = await fs.readFile(path.join(projectRoot, "sw.js"), "utf8");
const packageJson = await fs.readJson(path.join(projectRoot, "package.json"));
const changelog = await fs.readFile(path.join(projectRoot, "CHANGELOG.md"), "utf8");
const uiPolish = await fs.readFile(path.join(projectRoot, "app-ui-polish.js"), "utf8");
const bootScheduler = await fs.readFile(path.join(projectRoot, "app-boot-scheduler.js"), "utf8");
const appMap = await fs.readFile(path.join(projectRoot, "app-map.js"), "utf8");
const appSearch = await fs.readFile(path.join(projectRoot, "app-search.js"), "utf8");
const appQuiz = await fs.readFile(path.join(projectRoot, "app-quiz-ui.js"), "utf8");
const appCountryPanel = await fs.readFile(path.join(projectRoot, "app-country-panel.js"), "utf8");
const appText = await fs.readFile(path.join(projectRoot, "app-text.js"), "utf8");
const timelineConflicts = await fs.readFile(path.join(projectRoot, "app-timeline-conflicts.js"), "utf8");
const cleanLocal = await fs.readFile(path.join(projectRoot, "scripts/cleanLocal.js"), "utf8");
const cleanStorage = await fs.readFile(path.join(projectRoot, "scripts/cleanStorage.js"), "utf8");
const npmRunner = await fs.readFile(path.join(projectRoot, "scripts/lib/npm-runner.js"), "utf8");
const releaseChecklist = await fs.readFile(path.join(projectRoot, "scripts/releaseChecklist.js"), "utf8");
const prepushCheck = await fs.readFile(path.join(projectRoot, "scripts/prepushCheck.js"), "utf8");
const prepareRelease = await fs.readFile(path.join(projectRoot, "scripts/prepareRelease.js"), "utf8");
const performanceSnapshot = await fs.readFile(path.join(projectRoot, "scripts/performanceSnapshot.js"), "utf8");
const dataAutomationAudit = await fs.readFile(path.join(projectRoot, "scripts/dataAutomationAudit.js"), "utf8");
const projectDoctor = await fs.readFile(path.join(projectRoot, "scripts/projectDoctor.js"), "utf8");
const maintenanceQuick = await fs.readFile(path.join(projectRoot, "scripts/maintenanceQuick.js"), "utf8");
const releaseStatus = await fs.readFile(path.join(projectRoot, "scripts/releaseStatus.js"), "utf8");
const releaseArtifacts = await fs.readFile(path.join(projectRoot, "scripts/auditReleaseArtifacts.js"), "utf8");
const featureHealth = await fs.readFile(path.join(projectRoot, "scripts/auditFeatureHealth.js"), "utf8");
const buildDataIndexes = await fs.readFile(path.join(projectRoot, "scripts/buildDataIndexes.js"), "utf8");
const buildDataset = await fs.readFile(path.join(projectRoot, "scripts/buildDataset.js"), "utf8");
const conflictAutofix = await fs.readFile(path.join(projectRoot, "scripts/applyConflictAutofix.js"), "utf8");
const criticalBrowserE2E = await fs.readFile(path.join(projectRoot, "scripts/tests/critical-browser-e2e.test.js"), "utf8");
const debrecen1944Curation = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-debrecen-1944.js"), "utf8");
const prioritySafeBatchCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-priority-safe-batch.js"), "utf8");
const provisionalSourceBatchCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-provisional-source-batch.js"), "utf8");
const northAtlanticProvisionalCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-north-atlantic-provisional.js"), "utf8");
const campecheAntivariCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-campeche-antivari.js"), "utf8");
const flintDoggerCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-flint-dogger.js"), "utf8");
const dasmanRachadoCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-dasman-rachado.js"), "utf8");
const beitangTeacapanCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-beitang-teacapan.js"), "utf8");
const oselVaileleCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-osel-vailele.js"), "utf8");
const visibleModernCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-visible-modern.js"), "utf8");
const visibleFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-visible-followup.js"), "utf8");
const koreaModernCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-korea-modern.js"), "utf8");
const historicalVietnamCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-historical-vietnam.js"), "utf8");
const postwar1970Curation = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-1970-1991.js"), "utf8");
const modern1992Curation = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-1992-2021.js"), "utf8");
const undatedAmericasCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-undated-americas.js"), "utf8");
const revolutionFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-revolution-followup.js"), "utf8");
const transition1846Curation = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-1846-1902.js"), "utf8");
const war1812FollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-war-1812-followup.js"), "utf8");
const usCivilWarFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-civil-war-followup.js"), "utf8");
const usWwiiFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-wwii-followup.js"), "utf8");
const usIndianWarsFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-indian-wars-followup.js"), "utf8");
const usFrontierFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-frontier-followup.js"), "utf8");
const usFrontierSecondFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-frontier-second-followup.js"), "utf8");
const usCaribbeanFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-caribbean-followup.js"), "utf8");
const australiaDenmarkFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-australia-denmark-followup.js"), "utf8");
const usIndigenousFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-indigenous-followup.js"), "utf8");
const usRevolutionThirdFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-revolution-third-followup.js"), "utf8");
const britishWwiiFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-british-wwii-followup.js"), "utf8");
const usOverseasFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-overseas-followup.js"), "utf8");
const activeAfricaFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-active-africa-followup.js"), "utf8");
const japanKoreaFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-japan-korea-followup.js"), "utf8");
const franceFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-france-followup.js"), "utf8");
const usGlobalFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-us-global-followup.js"), "utf8");
const britishGlobalFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-british-global-followup.js"), "utf8");
const provisionalFoundationCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-provisional-foundation.js"), "utf8");
const nordicBalticFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-nordic-baltic-followup.js"), "utf8");
const polishSwedishFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-polish-swedish-followup.js"), "utf8");
const polishDelugeFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-polish-deluge-followup.js"), "utf8");
const polishDelugeSwedishOperationsCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-polish-deluge-swedish-operations.js"), "utf8");
const swedishLivonianOperationsCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-swedish-livonian-operations.js"), "utf8");
const finnishTheaterOperationsCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-finnish-theater-operations.js"), "utf8");
const nordicSovereigntyCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-nordic-sovereignty.js"), "utf8");
const globalLandmarksCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-global-landmarks.js"), "utf8");
const globalHistoricalOperationsCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-global-historical-operations.js"), "utf8");
const globalSourceFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-global-source-followup.js"), "utf8");
const nordicAsiaSourceBatchCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-nordic-asia-source-batch.js"), "utf8");
const asiaAfricaHistoricalFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-asia-africa-historical-followup.js"), "utf8");
const europeanHistoricalFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-european-historical-followup.js"), "utf8");
const maritimeAmericasFollowupCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-curation-maritime-americas-followup.js"), "utf8");
const wikipediaConflicts = await fs.readFile(path.join(projectRoot, "scripts/lib/wikipedia-conflicts.js"), "utf8");
const conflictBatchCuration = await fs.readFile(path.join(projectRoot, "scripts/lib/conflict-batch-curation.js"), "utf8");
const visibleDataCorrections = await fs.readFile(path.join(projectRoot, "scripts/lib/visible-data-corrections.js"), "utf8");
const resilientFs = await fs.readFile(path.join(projectRoot, "scripts/lib/resilient-fs.js"), "utf8");
const exportShare = await fs.readFile(path.join(projectRoot, "app-export-share.js"), "utf8");
const conflictRules = await fs.readFile(path.join(projectRoot, "app-conflict-rules.js"), "utf8");
const riskRadarUi = await fs.readFile(path.join(projectRoot, "app-risk-radar-ui.js"), "utf8");
const fixSourceText = await fs.readFile(path.join(projectRoot, "scripts/fixSourceText.js"), "utf8");
const releaseWorkflow = await fs.readFile(path.join(projectRoot, ".github/workflows/release-gate.yml"), "utf8");
const prePushHook = await fs.readFile(path.join(projectRoot, ".githooks/pre-push"), "utf8");
const gitignore = await fs.readFile(path.join(projectRoot, ".gitignore"), "utf8");

function bytes(file) {
  return fs.stat(path.join(projectRoot, file)).then(stat => stat.size);
}

const shellMatch = sw.match(/const APP_SHELL = \[([\s\S]*?)\];/);
assert.ok(shellMatch, "service worker debe declarar APP_SHELL");
const appShell = [...shellMatch[1].matchAll(/"([^"]+)"/g)].map(match => match[1]);
const appShellText = appShell.join("\n");
const initialLocalScripts = [...indexHtml.matchAll(/<script\s+src="([^"]+)"/g)]
  .map(match => match[1].split("?")[0])
  .filter(src => src && !/^https?:\/\//i.test(src));
const appVersion = script.match(/const APP_VERSION = "([^"]+)"/)?.[1];
const cacheVersion = sw.match(/const CACHE_VERSION = "([^"]+)"/)?.[1];
const themeStylesBlock = script.match(/const THEME_STYLES = \{([\s\S]*?)\};\n\nObject\.assign\(THEME_STYLES/)?.[1] || "";

assert.ok(appVersion, "script.js debe declarar APP_VERSION");
assert.ok(themeStylesBlock, "script.js debe conservar configuracion visual de capas");
assert.ok(!/cause:\s*"|participants:\s*\[|outcome:\s*"/.test(themeStylesBlock), "THEME_STYLES no debe mezclar detalles de conflictos");
assert.ok(!themeStylesBlock.includes("Guerra de Corea"), "detalles de conflictos no deben volver a THEME_STYLES");
assert.equal(cacheVersion, appVersion, "APP_VERSION y CACHE_VERSION deben estar sincronizados");
assert.ok(indexHtml.includes(`style.css?v=${appVersion}`), "style.css debe usar el stamp de version activo");
for (const src of initialLocalScripts) {
  assert.ok(indexHtml.includes(`${src}?v=${appVersion}`), `${src} debe usar el stamp de version activo`);
}
assert.ok(script.includes("window.GeoRiskAppVersion = APP_VERSION"), "script.js debe exponer APP_VERSION a modulos diferidos");
const deferredModulesBlock = script.match(/const DEFERRED_UI_MODULES = \{([\s\S]*?)\};/)?.[1] || "";
const setupSearchEventsBlock = script.slice(
  script.indexOf("function setupSearchEvents"),
  script.indexOf("function setupThemeControls")
);
assert.ok(deferredModulesBlock.includes("APP_VERSION"), "modulos diferidos deben usar APP_VERSION");
assert.ok(!/release-\d/.test(deferredModulesBlock), "modulos diferidos no deben fijar stamps viejos de release");
assert.ok(uiPolish.includes("window.GeoRiskAppVersion"), "app-ui-polish debe leer el stamp de version activo");
assert.ok(uiPolish.includes("style-polish.css?v=${POLISH_VERSION}"), "style-polish.css diferido debe usar el stamp de version activo");
assert.ok(uiPolish.includes("function showToast"), "polish UI debe centralizar avisos de acciones");
assert.ok(polishStyle.includes(".app-toast.is-visible"), "aviso de acciones debe tener estado visible diferido");
assert.ok(!/(^|[^\w.])showToast\?\./m.test(script), "runtime no debe llamar un notifier global inexistente");
assert.ok(changelog.includes(`## v${packageJson.version}`), "CHANGELOG.md debe documentar la version del paquete");
assert.ok(packageJson.scripts["build:data"].includes("applyConflictAutofix.js"), "build:data debe reaplicar curaduria de conflictos tras regenerar el dataset");
assert.ok(packageJson.scripts["build:data"].includes("applyVisibleDataCorrections.js"), "build:data debe reaplicar limpieza visible tras regenerar el dataset");
assert.ok(packageJson.scripts["build:data"].includes("buildDataIndexes.js"), "build:data debe dejar indices publicos sincronizados");
const conflictFixScript = packageJson.scripts["fix:conflicts"];
assert.ok(
  conflictFixScript.indexOf("applyConflictAutofix.js") < conflictFixScript.indexOf("applyVisibleDataCorrections.js")
    && conflictFixScript.indexOf("applyVisibleDataCorrections.js") < conflictFixScript.indexOf("buildDataIndexes.js")
    && conflictFixScript.indexOf("buildDataIndexes.js") < conflictFixScript.indexOf("auditConflicts.js"),
  "fix:conflicts debe curar, normalizar, regenerar artefactos y auditar en ese orden"
);
assert.ok(resilientFs.includes("function areJsonValuesEquivalent"), "escrituras generadas deben comparar JSON semanticamente");
assert.ok(resilientFs.includes("function writeJsonIfChanged"), "generadores deben poder omitir escrituras identicas");
assert.ok(buildDataIndexes.includes("writeJsonIfChanged"), "indices deben evitar reescribir shards sin cambios");
assert.ok(buildDataIndexes.includes("removeStaleJsonFiles"), "indices deben retirar solo shards obsoletos");
assert.ok(!buildDataIndexes.includes("emptyDir("), "indices no deben vaciar directorios publicos completos");
assert.ok(conflictAutofix.includes("regenerated-by-buildDataIndexes"), "autofix debe dejar shards compactos al generador publico");
assert.ok(!conflictAutofix.includes("fs.readdir(countriesDir)"), "autofix no debe enriquecer fichas compactas que luego se regeneran");
assert.ok(conflictAutofix.includes("VISIBLE_MODERN_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda visible fuente-respaldada");
assert.ok(conflictAutofix.includes("VISIBLE_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la segunda tanda visible fuente-respaldada");
assert.ok(conflictAutofix.includes("KOREA_MODERN_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda de Corea y conflictos modernos");
assert.ok(conflictAutofix.includes("HISTORICAL_VIETNAM_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda histórica y de Vietnam");
assert.ok(visibleModernCuration.includes("hierarchySources"), "curaduria visible debe conservar trazabilidad por conflicto");
assert.ok(visibleFollowupCuration.includes("hierarchySources"), "segunda curaduria visible debe conservar trazabilidad por conflicto");
assert.ok(koreaModernCuration.includes("hierarchySources"), "curaduria de Corea y conflictos modernos debe conservar trazabilidad");
assert.ok(historicalVietnamCuration.includes("hierarchySources"), "curaduria histórica y de Vietnam debe conservar trazabilidad");
assert.ok(koreaModernCuration.includes('"Batalla de Khaz Oruzgan"') && koreaModernCuration.includes("startYear: 2008"), "Khaz Oruzgan no debe volver al ano 2010 incorrecto");
assert.ok(koreaModernCuration.includes('"Batalla de la borne 233"') && koreaModernCuration.includes("startYear: 1961"), "la borne 233 no debe volver al ano 1973 incorrecto");
assert.ok(buildDataset.includes('"Batalla de la cota 233": { startYear: 1961, endYear: 1961 }'), "el generador base debe conservar 1961 para la borne 233");
assert.ok(historicalVietnamCuration.includes('"Combate naval de la Junon contra la Fox (1778)"') && historicalVietnamCuration.includes("startYear: 1778"), "Junon-Fox debe conservar su fecha histórica de 1778");
assert.ok(buildDataset.includes('"Combate de la Junon contra el Fox": { startYear: 1778, endYear: 1778 }'), "el generador base no debe restaurar 1809 para Junon-Fox");
assert.ok(historicalVietnamCuration.includes('"Sitio de Khe Sanh"') && historicalVietnamCuration.includes('"Campaña de Khe Sanh"'), "Khe Sanh debe conservar su jerarquía verificada");
assert.ok(historicalVietnamCuration.includes('"Batalla de Lima Site 85"') && historicalVietnamCuration.includes('parent: "Guerra civil de Laos"'), "Lima Site 85 no debe clasificarse como una batalla genérica de Vietnam");
assert.ok(koreaModernCuration.includes('"Batalla de Battle Mountain"') && koreaModernCuration.includes('"Guerra de Corea"'), "las batallas coreanas deben conservar su guerra padre");
assert.ok(appSearch.includes("normalized.length >= 4"), "busqueda diferida de conflictos debe aceptar nombres sin prefijo de guerra o batalla");
assert.ok(appSearch.includes("hasCountryCollectionIntent"), "busqueda natural debe aceptar consultas simples por continente o religion");
assert.ok(visibleFollowupCuration.includes('"Batalla de Brandywine"') && visibleFollowupCuration.includes("startYear: 1777"), "Brandywine no debe volver a quedar sin fecha");
assert.ok(visibleFollowupCuration.includes('"Batalla de Garmsir"') && visibleFollowupCuration.includes("startYear: 2008"), "Garmsir no debe volver a quedar sin fecha");
assert.ok(visibleFollowupCuration.includes('"Batalla de la isla de las Serpientes"') && visibleFollowupCuration.includes("startYear: 2022"), "isla de las Serpientes no debe volver a quedar sin fecha");
assert.ok(visibleModernCuration.includes('"Batalla de Joybar"') && visibleModernCuration.includes("startYear: 2011"), "Joybar no debe regresar al ano 2001 incorrecto");
assert.ok(visibleDataCorrections.includes('"pakistan\\u00ed"'), "normalizacion visible debe distinguir el adjetivo pakistani del nombre del pais");
assert.equal(packageJson.scripts["prepush:check"], "node scripts/prepushCheck.js", "debe existir puerta local pre-push");
assert.equal(packageJson.scripts.pretest, "npm run check:security && npm run test:security", "npm test debe comenzar con seguridad");
assert.equal(packageJson.scripts["audit:security:history"], "node scripts/checkSecurity.js --history");
assert.ok(prepushCheck.includes('"check:security", "--", "--outgoing"'), "pre-push debe analizar commits no publicados");
assert.ok(releaseChecklist.includes('"audit:security:history"'), "release debe analizar historial completo");
assert.ok((await fs.readFile(path.join(projectRoot, "scripts/buildProduction.js"), "utf8")).includes("runSecretScan"), "build publico debe escanear secretos");
assert.equal(packageJson.scripts["clean:storage"], "node scripts/cleanStorage.js", "debe existir limpieza local de almacenamiento");
assert.equal(packageJson.scripts["release:prepare"], "node scripts/prepareRelease.js", "debe existir preparacion automatica de release");
assert.ok(!prepareRelease.includes("toISOString().slice(0, 10)"), "release:prepare no debe fechar releases visibles en UTC");
assert.ok(prepareRelease.includes("date.getFullYear()") && prepareRelease.includes("date.getMonth()") && prepareRelease.includes("date.getDate()"), "release:prepare debe calcular la fecha calendario local");
assert.ok(
  prepareRelease.includes(".replace(/^- Se documentaran aca los cambios posteriores a v[\\d.]+ antes de cerrar la siguiente version\\.$/gm, \"\")"),
  "release:prepare debe excluir el marcador de borrador del historial de una version cerrada"
);
assert.equal(packageJson.scripts["release:status"], "node scripts/releaseStatus.js", "debe existir estado resumido de release");
assert.equal(packageJson.scripts["audit:data"], "node scripts/dataAutomationAudit.js", "debe existir auditoria programable de datos");
assert.ok(
  packageJson.scripts["fix:conflicts"].includes("node scripts/dataAutomationAudit.js"),
  "fix:conflicts debe refrescar la auditoria de datos antes de que el doctor consolide el estado"
);
assert.equal(packageJson.scripts["audit:conflicts:provisional"], "node scripts/auditProvisionalConflictCandidates.js", "debe existir auditoria de candidatos para jerarquias provisionales");
assert.equal(packageJson.scripts["audit:doctor"], "node scripts/projectDoctor.js", "debe existir doctor de producto");
assert.equal(packageJson.scripts["audit:release-artifacts"], "node scripts/auditReleaseArtifacts.js", "debe existir auditoria de artefactos de release");
assert.equal(packageJson.scripts["audit:features"], "node scripts/auditFeatureHealth.js", "debe existir auditoria de salud funcional");
assert.equal(packageJson.scripts["performance:snapshot"], "node scripts/performanceSnapshot.js", "debe existir snapshot de performance por release");
assert.equal(packageJson.scripts["maintain:quick"], "node scripts/maintenanceQuick.js", "debe existir mantenimiento rapido automatizado");
assert.ok(npmRunner.includes("shell: false"), "automatizaciones deben evitar shell para no dejar procesos cmd huerfanos");
assert.ok(npmRunner.includes("DEFAULT_STEP_TIMEOUT_MS"), "automatizaciones deben tener un limite de tiempo por paso");
assert.ok(releaseChecklist.includes("runNpmStep"), "release:check debe usar el ejecutor comun sin shell");
assert.ok(!releaseChecklist.includes("shell: true"), "release:check no debe crear shells anidados en Windows");
const checklistProgram = `(async () => { ${releaseChecklist.replace(/^import .+;\r?\n/gm, "")} })()`;
const localChecklistContext = { console: { log() {} }, performance: { now: () => 0 }, externalCriticalEvidence: async () => null,
  assertFullReleaseEnvironment() {} };
const invokedReleaseSteps = [];
await vm.runInNewContext(checklistProgram, {
  ...localChecklistContext,
  runNpmStep: async (label, args, options) => invokedReleaseSteps.push({ label, args, options })
});
assert.deepEqual(Array.from(invokedReleaseSteps[0].args), ["test"]);
assert.equal(invokedReleaseSteps[0].options.timeoutMs, 1_200_000, "la suite completa necesita un plazo propio y acotado para CI sin GPU dedicada");
assert.equal(invokedReleaseSteps.find(step => step.args.includes("audit:security:history")).options.timeoutMs, 660_000, "el limite externo debe permitir terminar el scanner de historial");
assert.ok(invokedReleaseSteps.slice(1).filter(step => !step.args.includes("audit:security:history")).every(step => step.options === undefined), "los demas pasos conservan su timeout normal");
let failedReleaseAttempts = 0;
await assert.rejects(vm.runInNewContext(checklistProgram, {
  ...localChecklistContext,
  runNpmStep: async () => { failedReleaseAttempts += 1; throw new Error("suite failed"); }
}), /suite failed/);
assert.equal(failedReleaseAttempts, 1, "un test fallido debe seguir deteniendo la release");
const sharedSteps = [];
let recordedNativeMs;
await vm.runInNewContext(checklistProgram, {
  ...localChecklistContext, DEFAULT_STEP_TIMEOUT_MS: 180000,
  externalCriticalEvidence: async () => ({ criticalMs: 650000, testTimeoutMs: 550000, releaseStartedAt: "2026-10-08T12:00:00Z" }),
  assertReleaseBudget: () => 2700000,
  recordNativeTestCost: async (_file, evidence, nativeMs) => { recordedNativeMs = nativeMs; assert.equal(evidence.criticalMs, 650000); },
  runNpmStep: async (label, args, options) => sharedSteps.push({ label, args, options })
});
assert.equal(sharedSteps[0].options.timeoutMs, 550000, "shard execution is charged to the existing whole-test budget");
assert.equal(sharedSteps.find(step => step.args.includes("audit:security:history")).options.timeoutMs, 660000);
assert.equal(recordedNativeMs, 0);
assert.ok(sharedSteps.slice(1).filter(step => !step.args.includes("audit:security:history")).every(step => step.options.timeoutMs === 180000));
for (const [name, source] of [
  ["prepush", prepushCheck],
  ["maintenance", maintenanceQuick],
  ["prepare", prepareRelease]
]) {
  assert.ok(source.includes("runNpmStep"), `${name} debe usar el ejecutor comun sin shell`);
  assert.ok(!source.includes("shell: true"), `${name} no debe crear shells anidados en Windows`);
}
assert.equal(packageJson.scripts["fix:source-text"], "node scripts/fixSourceText.js", "debe existir normalizacion segura de fuentes de datos");
assert.equal(packageJson.scripts["test:text-normalization"], "node scripts/tests/text-normalization.test.js", "debe existir test especifico de mojibake");
assert.equal(packageJson.scripts["test:provisional-candidates"], "node scripts/tests/provisional-conflict-candidates.test.js", "debe existir test de candidatos provisionales");
assert.ok(packageJson.scripts.test.includes("test:provisional-candidates"), "npm test debe validar candidatos provisionales");
assert.equal(packageJson.scripts["test:critical-flows"], "node scripts/tests/critical-flows.test.js", "debe existir QA automatizado de flujos criticos");
assert.ok(packageJson.scripts.test.includes("test:critical-flows"), "npm test debe incluir flujos criticos");
assert.equal(packageJson.scripts["test:e2e:critical"], "node scripts/tests/critical-browser-e2e.test.js", "debe existir una prueba E2E de interacciones criticas");
assert.ok(packageJson.scripts.test.includes("test:e2e:critical"), "npm test debe incluir la prueba E2E critica");
assert.ok(
  criticalBrowserE2E.includes('from "@playwright/test"')
    && criticalBrowserE2E.includes("#map-mode-toggle")
    && criticalBrowserE2E.includes("#top-population .rank-link")
    && criticalBrowserE2E.includes("Cristianismo"),
  "la E2E critica debe ejercitar mapa, rankings y busqueda semantica real"
);
assert.ok(prePushHook.includes("npm run prepush:check"), "hook pre-push debe correr puerta liviana local");
assert.ok(releaseChecklist.includes("performance:snapshot"), "release:check debe guardar snapshot de performance");
assert.ok(releaseChecklist.includes("audit:data"), "release:check debe guardar auditoria programable de datos");
assert.ok(releaseChecklist.includes("audit:doctor"), "release:check debe generar doctor de producto");
assert.ok(releaseChecklist.includes("audit:release-artifacts"), "release:check debe auditar artefactos de release");
assert.ok(releaseChecklist.includes("audit:features"), "release:check debe auditar salud funcional");
assert.ok(releaseChecklist.includes("release:status"), "release:check debe publicar estado resumido");
assert.ok(releaseWorkflow.includes("npm ci"), "GitHub Actions debe instalar con npm ci");
assert.ok(releaseWorkflow.includes("npm run release:check"), "GitHub Actions debe correr release:check");
assert.ok(releaseWorkflow.includes("npm run validate:data"), "GitHub Actions debe correr validate:data de forma explicita");
assert.ok(releaseWorkflow.includes("npm run audit:conflicts"), "GitHub Actions debe auditar conflictos");
assert.ok(wikipediaConflicts.includes("AbortController"), "importador de Wikipedia debe tener timeout por solicitud");
assert.ok(wikipediaConflicts.includes("retry-after"), "importador de Wikipedia debe respetar pausas de la API");
assert.ok(wikipediaConflicts.includes('"part of": "partOf"'), "importador debe conservar la jerarquia Part of para revision editorial");
assert.ok(releaseWorkflow.includes("npm run check:startup-budget"), "GitHub Actions debe correr presupuesto de arranque de forma explicita");
assert.ok(packageJson.scripts.test.includes("npm run test:browser-visual"), "npm test dentro del release gate debe correr smoke visual");
assert.equal(releaseWorkflow.match(/npx playwright install --with-deps --no-shell chromium/g)?.length, 3, "shards, release y auditoria deben instalar Chromium nuevo sin un modo alternativo");
assert.ok(releaseChecklist.includes("timeoutMs: 20 * 60_000"), "el cambio de navegador no debe aumentar el limite de npm test");
assert.ok(criticalBrowserE2E.includes("tileCache.attach(context)"), "la E2E reutiliza teselas reales con limites");
assert.ok(criticalBrowserE2E.includes("createBrowserRunReport") && criticalBrowserE2E.includes("runReport.run(run.name") &&
  criticalBrowserE2E.includes('runReport.run("desktop journey"') && criticalBrowserE2E.includes('runReport.run("mobile journey"'),
"el reporte observa todas las rutas seleccionadas y ambos recorridos, sin sustituir las pruebas");
assert.ok(criticalBrowserE2E.indexOf("await runReport.finish()") > criticalBrowserE2E.indexOf("await browser?.close()"),
  "el reporte no declara exito antes del cierre del navegador");
assert.ok((await fs.readFile(".gitignore", "utf8")).includes("reports/critical-browser-e2e.json"),
  "el checkpoint de una ejecucion no debe versionarse como evidencia de otra");
const workerActivation = criticalBrowserE2E.slice(criticalBrowserE2E.indexOf("async function testFirstWorkerActivation"), criticalBrowserE2E.indexOf("async function testPagesBuild"));
assert.ok(!workerActivation.includes("tileCache.attach"), "la prueba del worker conserva red/cache reales y contexto sin el cache auxiliar");
for (const file of ["scripts/tests/service-worker-browser.test.js", "scripts/lib/browser-performance.js"]) {
  assert.ok(!(await fs.readFile(file, "utf8")).includes("browser-tile-cache"), "offline y benchmark no deben reutilizar teselas desde la E2E");
}
assert.ok(releaseWorkflow.includes("timeout-minutes: 45"), "el gate conserva su limite global");
assert.ok(packageJson.scripts.test.includes("npm run test:e2e:critical"), "npm test dentro del release gate debe ejecutar la E2E critica");
assert.ok(releaseWorkflow.includes("npm run audit:doctor"), "GitHub Actions debe publicar doctor de producto");
assert.ok(releaseWorkflow.includes("npm run audit:release-artifacts"), "GitHub Actions debe auditar artefactos de release");
assert.ok(releaseWorkflow.includes("npm run audit:features"), "GitHub Actions debe auditar salud funcional");
assert.ok(releaseWorkflow.includes("npm run release:status"), "GitHub Actions debe publicar estado de release");
assert.ok(releaseWorkflow.includes("schedule:"), "GitHub Actions debe incluir auditoria programada");
assert.ok(gitignore.split(/\r?\n/).some(line => line.trim() === "reports/release-status.json"), "release-status debe ignorarse porque contiene estado Git efimero");
assert.ok(cleanStorage.includes('"node_modules"'), "clean:storage debe poder liberar node_modules");
assert.ok(cleanStorage.includes("isInsideProject"), "clean:storage debe negarse a borrar fuera del proyecto");
assert.ok(performanceSnapshot.includes("performance-snapshot.json"), "snapshot debe escribirse en reports/");
assert.ok(performanceSnapshot.includes("measureBrowserPerformance(publicRoot)"), "snapshot debe medir el build publico en Chromium");
assert.equal(packageJson.scripts["performance:profile"], "npm run build:prod && node scripts/profileStartup.js", "diagnostico debe reconstruir produccion antes de perfilar");
assert.ok(criticalBrowserE2E.includes("viewer.scene.mode === Cesium.SceneMode.SCENE2D"), "la E2E debe comprobar el modo real en mobile");
assert.ok(!performanceSnapshot.includes("simulateLongTasksAndFps"), "snapshot no debe presentar fixtures como rendimiento medido");
assert.ok(packageJson.scripts.test.includes("test:performance-metrics"), "npm test debe validar calculos y vigencia de mediciones");
assert.ok(dataAutomationAudit.includes("englishConflictNames"), "auditoria de datos debe listar conflictos en ingles");
assert.ok(dataAutomationAudit.includes("redundantReligions"), "auditoria de datos debe listar religiones redundantes");
assert.ok(dataAutomationAudit.includes("sameCountryDuplicateConflicts"), "auditoria de datos debe separar duplicados accionables");
assert.ok(dataAutomationAudit.includes("normalizeConflictKey"), "auditoria y autofix deben compartir normalizacion de nombres de conflicto");
assert.ok(dataAutomationAudit.includes("sharedConflictNames"), "auditoria de datos debe separar conflictos compartidos de duplicados reales");
assert.ok(dataAutomationAudit.includes("sourceTextMojibake"), "auditoria de datos debe detectar mojibake en fuentes generadoras");
assert.ok(dataAutomationAudit.includes('fieldName !== "url"'), "auditoria de idioma no debe interpretar URLs de fuentes como texto visible");
assert.ok(dataAutomationAudit.includes("(?<![\\p{L}])August(?![\\p{L}])"), "auditoria de idioma debe respetar toponimos Unicode como Augustow");
assert.ok(dataAutomationAudit.includes("baseSectionProfiles"), "auditoria de datos debe separar secciones base de baja confianza real");
assert.ok(dataAutomationAudit.includes("provisionalConflictHierarchies"), "auditoria debe distinguir padres regionales provisionales de jerarquias verificadas");
assert.ok(dataAutomationAudit.includes("priorityWeakDataProfiles"), "auditoria de datos debe priorizar fichas publicas debiles sobre territorios especiales");
assert.ok(projectDoctor.includes("doctor-report.json"), "doctor debe escribir reporte consolidado");
assert.ok(projectDoctor.includes("topActions"), "doctor debe sugerir acciones concretas");
assert.ok(projectDoctor.includes("APP_VERSION") && projectDoctor.includes("CACHE_VERSION"), "doctor debe revisar version/cache");
assert.ok(projectDoctor.includes("release-artifacts.json"), "doctor debe consumir auditoria de artefactos");
assert.ok(projectDoctor.includes("feature-health.json"), "doctor debe consumir auditoria de salud funcional");
assert.ok(maintenanceQuick.includes("prepush:check"), "mantenimiento rapido debe terminar con puerta local");
assert.ok(maintenanceQuick.includes("fix:conflicts"), "mantenimiento rapido debe curar conflictos antes de normalizar visibles");
assert.ok(maintenanceQuick.includes("fix:source-text"), "mantenimiento rapido debe reparar fuentes antes de auditar datos");
assert.ok(maintenanceQuick.includes("release:status"), "mantenimiento rapido debe dejar resumen de release");
assert.ok(maintenanceQuick.includes("audit:release-artifacts"), "mantenimiento rapido debe auditar artefactos de release");
assert.ok(maintenanceQuick.includes("audit:features"), "mantenimiento rapido debe auditar salud funcional");
assert.ok(releaseStatus.includes("release-status.json"), "release:status debe escribir reporte en reports/");
assert.ok(releaseStatus.includes("artifactPolicy"), "release:status debe declarar politica de artefacto efimero");
assert.ok(releaseStatus.includes("featureHealthClean"), "release:status debe incorporar salud funcional");
assert.ok(releaseStatus.includes("expectedTagAtHead"), "release:status debe revisar tag esperado");
assert.ok(releaseStatus.includes("gitStatusAvailable"), "release:status debe distinguir si pudo leer Git");
assert.ok(releaseStatus.includes("workingTreeClean"), "release:status debe revisar si hay cambios locales");
assert.ok(releaseStatus.includes("sourceTextMojibake"), "release:status debe incluir calidad de fuentes");
assert.ok(releaseArtifacts.includes("release-artifacts.json"), "audit:release-artifacts debe escribir reporte propio");
assert.ok(releaseArtifacts.includes("reports/release-status.json"), "audit:release-artifacts debe controlar que release-status sea ignorado");
assert.ok(releaseArtifacts.includes("ls-files"), "audit:release-artifacts debe intentar detectar artefactos ignorados pero trackeados");
assert.ok(releaseArtifacts.includes("actions/upload-artifact"), "audit:release-artifacts debe verificar subida de reportes en CI");
assert.ok(featureHealth.includes("feature-health.json"), "audit:features debe escribir reporte propio");
assert.ok(featureHealth.includes("country_profile"), "audit:features debe cubrir ficha pais");
assert.ok(featureHealth.includes("rankings"), "audit:features debe cubrir rankings");
assert.ok(featureHealth.includes("exports_share"), "audit:features debe cubrir exportar/compartir");
assert.ok(featureHealth.includes("app-export-share.js"), "audit:features debe verificar el modulo diferido de exportar/compartir");
assert.ok(fixSourceText.includes("scripts/buildDataset.js"), "fix:source-text debe cubrir el generador principal de datos");
assert.ok(fixSourceText.includes("caracteres de reemplazo"), "fix:source-text debe abortar si empeora el texto");
assert.ok(appShell.length <= 18, "APP_SHELL debe mantenerse chico");
assert.ok(!appShellText.includes("countries_full.json"), "countries_full no debe entrar en APP_SHELL");
assert.ok(!appShellText.includes("conflict_details.generated.json"), "conflict_details no debe entrar en APP_SHELL");
assert.ok(!appShellText.includes("reports/"), "reports no debe entrar en APP_SHELL");
assert.ok(!appShellText.includes("USER_GUIDE.md"), "docs internas no deben precachearse");
assert.ok(!appShellText.includes("TECHNICAL.md"), "docs internas no deben precachearse");
assert.ok(sw.includes("RUNTIME_CACHEABLE_PATHS"), "service worker debe separar cache runtime");
assert.ok(sw.includes("HEAVY_RUNTIME_PATHS"), "service worker debe reconocer datasets pesados");
assert.ok(packageJson.scripts["test:offline"]?.includes("service-worker-browser.test.js"), "offline debe validarse con un service worker real");
assert.ok(packageJson.scripts.test.includes("npm run test:offline"), "release debe verificar cache offline, cuota y exclusion de datasets pesados");

assert.ok((await bytes("script.js")) < 700000, "script.js debe quedar bajo 700 KB");
assert.ok((await bytes("data/countries_index.json")) < 240000, "countries_index debe quedar bajo 240 KB");
const startupCriticalResources = [...new Set([
  ...appShell.map(resource => resource === "./" ? "./index.html" : resource),
  ...initialLocalScripts.map(resource => resource.startsWith("./") ? resource : `./${resource}`)
])];
assert.ok(startupCriticalResources.reduce((sum, resource) => {
  const clean = resource.replace(/^\.\//, "");
  const file = clean === "" ? "index.html" : clean;
  return sum + (nativeFs.existsSync(path.join(projectRoot, file)) ? nativeFs.statSync(path.join(projectRoot, file)).size : 0);
}, 0) < 1024 * 1024, "nucleo de app, sin motor del mapa, debe quedar bajo 1 MiB");

assert.ok(!indexHtml.includes("countries_full.json"), "countries_full no debe cargarse desde HTML inicial");
assert.ok(!indexHtml.includes("conflict_details.generated.json"), "conflict_details no debe cargarse desde HTML inicial");
assert.ok(!indexHtml.includes("app-text.js"), "texto/formato debe usar fallback inicial y no bloquear arranque");
assert.ok(!appShellText.includes("app-text.js"), "textos completos no deben precachearse en APP_SHELL");
assert.ok(!indexHtml.includes("app-curation.js"), "curation debe ser bajo demanda");
assert.ok(!indexHtml.includes("app-country-panel.js"), "ficha pais avanzada debe cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-timeline-conflicts.js"), "timeline/conflictos debe cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-search.js"), "busqueda avanzada debe cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-rankings.js"), "rankings debe cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-ui-polish.js"), "pulido UI debe cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-help-ui.js"), "guia rapida debe cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-conflict-aliases.js"), "alias pesados de conflictos deben cargarse bajo demanda");
assert.ok(!indexHtml.includes("app-conflict-rules.js"), "reglas pesadas de conflictos deben cargarse bajo demanda");
assert.ok(!indexHtml.includes("style-polish.css"), "pulido visual no debe bloquear el primer mapa");
assert.ok(!indexHtml.includes("fonts.googleapis.com"), "fuentes remotas no deben bloquear el primer render");
assert.ok(!criticalStyle.includes(".performance-status-banner"), "panel de rendimiento no debe inflar style.css critico");
assert.ok(!criticalStyle.includes(".project-audit-status"), "auditoria interna no debe inflar style.css critico");
assert.ok(polishStyle.includes(".performance-status-banner"), "panel de rendimiento debe vivir en style-polish.css");
assert.ok(polishStyle.includes(".project-audit-status"), "auditoria interna debe vivir en style-polish.css");
assert.ok(!/bootHeavyDataEnhancements[\s\S]{0,500}loadRuntimeCuration/.test(script), "curaduria profunda debe esperar a una ficha");
assert.ok(!indexHtml.includes("html2canvas"), "exportacion debe cargar html2canvas bajo demanda");
assert.ok(!indexHtml.includes("jspdf"), "exportacion debe cargar jsPDF bajo demanda");
assert.ok(!indexHtml.includes("app-export-share.js"), "exportar/compartir no debe bloquear el shell inicial");
assert.ok(!script.includes("scheduleFullCountryDataLoad"), "countries_full no debe precargarse por scheduler");
assert.ok(!script.includes("startFullLoad"), "countries_full no debe tener disparador silencioso");
assert.ok(cleanLocal.includes("process.argv.includes(\"--deep\")"), "limpieza profunda debe ser explicita");
const artifactTargets = cleanLocal.match(/const artifactTargets = \[([\s\S]*?)\];/)?.[1] || "";
assert.ok(!artifactTargets.includes("node_modules"), "release:check no debe borrar dependencias");
assert.ok(!cleanLocal.includes("package-lock.json"), "la limpieza no debe borrar el lockfile reproducible");
assert.ok(!script.includes("async function loadFullCountryData()"), "countries_full no debe tener loader global sin consumidores");
assert.equal((script.match(/countries_full\.json/g) || []).length, 0, "countries_full no debe descargarse como fallback del arranque");
assert.ok(script.includes("async function loadCountryDetail"), "detalle de pais debe cargarse bajo demanda");
assert.ok(script.includes("async function loadCountryConflictDetail"), "conflictos de pais deben cargarse desde shard bajo demanda");
assert.ok(script.includes("data/countries/conflicts"), "runtime debe conocer shards de conflictos por pais");
assert.ok(script.includes("maybeEnhanceOpenConflictModal"), "conflictos detallados deben cargarse al abrir modal");
assert.ok(script.includes("app-conflict-aliases.js"), "alias pesados de conflictos deben vivir fuera del runtime critico");
assert.ok(script.includes("app-conflict-rules.js"), "reglas pesadas de conflictos deben vivir fuera del runtime critico");
assert.ok(!script.includes("CONFLICT_PARENT_RULES.push("), "jerarquia pesada de conflictos no debe volver a script.js");
assert.ok(conflictRules.includes("window.GeoRiskConflictRules"), "modulo diferido debe exponer reglas pesadas de conflictos");
assert.ok(riskRadarUi.includes("function buildDimensionCards"), "dimensiones del observatorio deben vivir fuera del runtime critico");
assert.ok(!script.includes("function getRiskMainDriverLabel"), "helper visual del radar no debe volver a script.js");
assert.ok(!/function buildQuizQuestion\(category\)[\s\S]{0,2400}category === "language"/.test(script), "fallback pesado del quiz no debe volver al runtime critico");
assert.ok(!script.includes("function parseSemanticQuery"), "parser semantico pesado no debe volver al runtime critico");
assert.ok(appSearch.includes("parseSemanticFilters"), "parser semantico debe vivir en app-search diferido");
assert.ok(appSearch.includes("resolveAliasResult"), "resolucion de aliases debe vivir en app-search diferido");
assert.ok(appSearch.includes("return index >= 0 ? index : TYPE_ORDER.length"), "tipos de sugerencia desconocidos no deben adelantarse a paises");
assert.ok(script.includes("searchCore.resolveAliasResult"), "runtime debe delegar la resolucion exacta de busqueda");
assert.ok(script.includes('types: ["country"]'), "busqueda debe priorizar coincidencias exactas de pais antes de filtros semanticos");
assert.ok(!script.includes("const religionDenomination = religionDenominationAliases.get(query)"), "cadena repetitiva de aliases no debe volver al runtime critico");
assert.ok(!script.includes("if (/con mas conflictos|with more conflicts/.test(query))"), "rankings naturales no deben tener un fallback duplicado");
assert.ok(!script.includes("let activeIndex = 0;\n  let currentSuggestions"), "sugerencias no deben secuestrar Enter sin navegacion explicita");
assert.ok(script.includes("Jerarquia pendiente"), "ficha de conflicto debe avisar cuando la guerra padre es solo provisional");
assert.ok(script.includes("Jerarquia verificada"), "ficha de conflicto debe distinguir jerarquias con fuente explicita");
assert.ok(!script.includes("item?.text || item ||"), "modal de conflicto no debe convertir objetos de cronologia en texto implicito");
assert.ok(appQuiz.includes("function renderPanel"), "render completo del quiz debe vivir en app-quiz-ui diferido");
assert.ok(appQuiz.includes("function renderFeedback"), "feedback del quiz debe vivir en app-quiz-ui diferido");
assert.ok(!script.includes("<span class=\"quiz-meta-pill\">"), "markup de meta del quiz no debe volver al runtime critico");
assert.ok(appCountryPanel.includes("renderDataQuality"), "fuentes y calidad deben renderizarse desde app-country-panel diferido");
assert.ok(appCountryPanel.includes("formatProvenanceValue"), "procedencia anidada debe tener formateador legible");
assert.ok(appCountryPanel.includes("async function handleInteraction"), "interacciones de ficha deben vivir en app-country-panel diferido");
assert.ok(appCountryPanel.includes("function renderProfile"), "composicion completa de ficha debe vivir en app-country-panel diferido");
assert.ok(script.includes("countryPanelUi.renderProfile"), "runtime debe delegar la ficha al modulo diferido");
assert.ok(!script.includes('<div class="country-profile country-profile-mode-'), "markup completo de ficha no debe volver al runtime critico");
assert.ok(!script.includes("function renderCountryOverview"), "render estatico de ficha no debe volver a script.js");
assert.ok(script.includes("async function handleCountryPanelInteraction"), "runtime debe conservar un puente de interaccion bajo demanda");
assert.ok(setupSearchEventsBlock.includes("handleCountryPanelInteraction(event)"), "panel debe delegar clics al controlador diferido");
assert.ok(!setupSearchEventsBlock.includes("[data-timeline-filter]"), "filtros de ficha no deben volver al cableado de busqueda");
assert.ok(!setupSearchEventsBlock.includes("[data-conflict-load-more]"), "paginacion de conflictos no debe volver al runtime critico");
assert.ok(!script.includes("const DATA_SOURCE_SUMMARY"), "resumen de fuentes no debe volver al runtime critico");
assert.ok(!script.includes("function renderDataQuality(country)"), "render de calidad no debe duplicarse en el runtime critico");
assert.ok(deferredModulesBlock.includes('text: `./app-text.js?v=${APP_VERSION}`'), "textos deben declararse como modulo diferido versionado");
assert.ok(/await Promise\.all\(\[\s*ensureDeferredUiModule\("text"\),\s*ensureDeferredUiModule\("uiPolish"\)/.test(script), "controles no deben activarse antes del modulo de avisos visuales");
assert.ok(appText.includes("function applyStaticText"), "app-text debe renderizar textos estaticos");
assert.ok(appText.includes("function applyExtendedStaticText"), "app-text debe renderizar textos extendidos");
assert.ok(!script.includes("const themeOptionLabels"), "catalogo largo de capas no debe volver al runtime critico");
assert.ok(/function updateStaticText\(\)[\s\S]{0,260}textUi\.applyStaticText/.test(script), "runtime debe delegar traduccion estatica");
assert.ok(script.includes("ensureConflictAliasesLoaded"), "runtime debe poder cargar alias de conflictos bajo demanda");
assert.ok(script.includes("scheduleDetailedOverlayUpgrade"), "GeoJSON detallado debe cargarse por upgrade diferido");
assert.ok(appMap.includes("world_countries_simplified.geo.json"), "GeoJSON simplificado debe ser default inicial");
assert.ok(appMap.includes("world_countries.geo.json"), "GeoJSON detallado debe existir solo para zoom cercano");

assert.ok(timelineConflicts.includes("filterTimelineEvents"), "timeline debe tener filtro testeable");
assert.ok(timelineConflicts.includes("groupRepeatedEvents"), "timeline debe agrupar eventos repetidos");
assert.ok(script.includes("ensureExportLibraries"), "exportacion debe tener loader dedicado");
assert.ok(script.includes('exportShare: `./app-export-share.js?v=${APP_VERSION}`'), "exportar/compartir debe declararse como modulo diferido versionado");
assert.ok(script.includes('ensureDeferredUiModule("exportShare")'), "exportar/compartir debe cargar su modulo al usarlo");
assert.equal((script.match(/exportNodeAsImage = async function exportNodeAsImage/g) || []).length, 1, "exportacion de imagen no debe conservar implementaciones duplicadas");
assert.equal((script.match(/exportNodeAsPdf = async function exportNodeAsPdf/g) || []).length, 1, "exportacion PDF no debe conservar implementaciones duplicadas");
assert.equal((script.match(/shareText = async function shareText/g) || []).length, 1, "compartir no debe conservar implementaciones duplicadas");
assert.ok(exportShare.includes("GeoRiskExportShare"), "modulo diferido debe exponer API global de exportar/compartir");
assert.ok(exportShare.includes('"./vendor/exports/manifest.js"'), "exportaciones deben usar dependencias locales verificadas");
assert.ok(!exportShare.includes("cdn.jsdelivr.net"), "exportaciones no deben cargar scripts desde el CDN");
assert.equal((script.match(/setupCompareControls = function setupCompareControls/g) || []).length, 0, "setup incompleto del comparador no debe pisar controles avanzados");
assert.ok(script.includes("exportNodeAsImage"), "exportacion de imagen debe existir");
assert.ok(script.includes("exportNodeAsPdf"), "exportacion PDF debe existir");

const schedulerContext = {
  window: {},
  document: { visibilityState: "visible" },
  Date,
  setTimeout,
  PerformanceObserver: class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      this.callback({
        getEntries: () => [
          { name: "simulated", startTime: 12, duration: 240 },
          { name: "short", startTime: 40, duration: 80 }
        ]
      });
    }
  }
};
vm.runInNewContext(bootScheduler, schedulerContext);
schedulerContext.window.GeoRiskBootScheduler.startLongTaskObserver();
assert.equal(schedulerContext.window.GeoRiskBootScheduler.longTaskMetrics.count, 2, "long tasks simuladas deben registrarse");
assert.equal(schedulerContext.window.GeoRiskBootScheduler.longTaskMetrics.overBudgetCount, 1, "long task >200 ms debe bloquear release");
assert.equal(schedulerContext.window.GeoRiskBootScheduler.longTaskMetrics.longestDuration, 240);

const manifestPath = path.join(projectRoot, "dist", "public", "asset-manifest.json");
if (!(await fs.pathExists(manifestPath))) {
  execFileSync(process.execPath, ["scripts/buildProduction.js"], {
    cwd: projectRoot,
    stdio: "inherit"
  });
}
assert.ok(await fs.pathExists(manifestPath), "build prod debe generar asset-manifest.json");
const manifest = await fs.readJson(manifestPath);
assert.ok(manifest.assetCount > 20, "manifest debe listar assets publicos");
const manifestPaths = manifest.assets.map(asset => asset.path);
assert.ok(manifestPaths.includes("index.html"), "build debe incluir index.html");
assert.ok(manifestPaths.includes("script.js"), "build debe incluir script.js");
assert.ok(manifestPaths.includes("data/runtime_supplemental.json"), "build debe incluir el suplemento publico compacto");
const deferredPaths = [...script.matchAll(/\w+: `\.\/([^`?]+)\?v=\$\{APP_VERSION\}`/g)].map(match => match[1]);
assert.ok(deferredPaths.includes("app-help-ui.js"), "el contrato debe detectar la ayuda diferida");
for (const modulePath of deferredPaths) {
  assert.ok(manifestPaths.includes(modulePath), `build debe incluir modulo diferido ${modulePath}`);
}
assert.ok(!manifestPaths.some(file => file.startsWith("reports/")), "build publico debe excluir reports/");
assert.ok(!manifestPaths.some(file => file.startsWith("scripts/")), "build publico debe excluir scripts internos");
assert.ok(!manifestPaths.includes("ARCHITECTURE.md"), "build publico debe excluir docs internas");
assert.ok(!manifestPaths.includes("CONTRIBUTING_INTERNAL.md"), "build publico debe excluir docs internas");
assert.ok(!manifestPaths.includes("data/conflict_details.generated.json"), "build publico debe excluir el monolito de conflictos");
assert.ok(!manifestPaths.includes("data/conflict_dyadic_summary.json"), "build publico debe excluir datos tecnicos diadicos");
assert.ok(manifestPaths.includes("data/conflicts/details_index.json"), "build publico debe incluir el indice granular de conflictos");
assert.ok(manifestPaths.some(file => file.startsWith("data/conflicts/details/")), "build publico debe incluir shards de conflictos");

assert.ok(conflictAutofix.includes("POSTWAR_1970_1991_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda fuente-respaldada de 1970-1991");
assert.ok(postwar1970Curation.includes("hierarchySources"), "curaduria de 1970-1991 debe conservar trazabilidad");
assert.ok(
  postwar1970Curation.includes('"Sitio de Alepo (1980-1981)"')
    && postwar1970Curation.includes('parent: "Insurrección islamista en Siria (1976-1982)"'),
  "Alepo 1980 no debe mezclarse con la guerra civil siria de 2011"
);
assert.ok(
  postwar1970Curation.includes('"Batalla de Guelta Zemmur (1989)"')
    && postwar1970Curation.includes('parent: "Guerra del Sahara Occidental"'),
  "las batallas saharauis deben conservar su guerra padre"
);
assert.ok(conflictAutofix.includes("MODERN_1992_2021_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda fuente-respaldada de 1992-2021");
assert.ok(modern1992Curation.includes("hierarchySources"), "curaduria de 1992-2021 debe conservar trazabilidad");
assert.ok(
  modern1992Curation.includes('"Batalla de los puentes": "Batalla de los puentes de Nasiriya"'),
  "Nasiriya no debe volver a exponer dos nombres para la misma batalla de 2004"
);
assert.ok(
  modern1992Curation.includes('"Batalla de Mosul (2016-2017)"')
    && modern1992Curation.includes('parent: "Guerra contra el Estado Islámico"'),
  "Mosul 2016-2017 debe conservar su guerra padre"
);
assert.ok(conflictAutofix.includes("UNDATED_AMERICAS_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda americana sin fecha");
assert.ok(undatedAmericasCuration.includes("hierarchySources"), "curaduria americana sin fecha debe conservar trazabilidad");
assert.ok(
  undatedAmericasCuration.includes('"Batalla de Ch-teauguay": "Batalla de Châteauguay"'),
  "Chateauguay no debe volver a mostrar el nombre mutilado"
);
assert.ok(
  undatedAmericasCuration.includes('"Batalla de Nueva Orleans"')
    && undatedAmericasCuration.includes('parent: "Guerra de 1812"'),
  "Nueva Orleans debe conservar su guerra padre y fecha historica"
);
assert.ok(conflictAutofix.includes("REVOLUTION_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la segunda tanda revolucionaria");
assert.ok(revolutionFollowupCuration.includes("hierarchySources"), "segunda tanda revolucionaria debe conservar trazabilidad");
assert.ok(
  revolutionFollowupCuration.includes('"Batalla de Delaware Bay": "Batalla de la bahía de Delaware"')
    && revolutionFollowupCuration.includes('"Batalla de Delaware Capes": "Batalla de la bahía de Delaware"'),
  "las variantes de la batalla de Delaware deben converger a un solo nombre en espanol"
);
assert.ok(
  revolutionFollowupCuration.includes('"Inteligencia en la batalla de Princeton": "Batalla de Princeton"'),
  "el registro tecnico de inteligencia debe integrarse en la batalla de Princeton"
);
assert.ok(
  revolutionFollowupCuration.includes('"Batalla de White Plains"')
    && revolutionFollowupCuration.includes('"Batalla de Lindley\'s Mill"'),
  "la segunda tanda debe conservar sus extremos cronologicos verificados"
);
assert.ok(conflictAutofix.includes("TRANSITION_1846_1902_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda 1846-1902");
assert.ok(transition1846Curation.includes("hierarchySources"), "la tanda 1846-1902 debe conservar trazabilidad");
assert.ok(
  transition1846Curation.includes('"Batalla de Monterey": "Batalla de Monterrey"')
    && transition1846Curation.includes('"Batalla de Marilao River": "Batalla del río Marilao"'),
  "los nombres mixtos de la tanda deben converger a español"
);
assert.ok(
  transition1846Curation.includes('"Batalla de Manila (1899)"')
    && transition1846Curation.includes('"Batalla de Manila (1945)"'),
  "Manila debe conservar registros separados para 1899 y 1945"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Manila (1899)": "Batalla_de_Manila_(1899)"')
    && wikipediaConflicts.includes('"Batalla de Manila (1945)": "Batalla_de_Manila_(1945)"')
    && !wikipediaConflicts.includes('"Batalla de Manila": "Batalla_de_Manila_(1945)"'),
  "la importacion no debe volver a mezclar las dos batallas de Manila"
);
assert.ok(conflictAutofix.includes("WAR_1812_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda final de 1812");
assert.ok(war1812FollowupCuration.includes("hierarchySources"), "la tanda de 1812 debe conservar trazabilidad");
assert.ok(
  war1812FollowupCuration.includes('"Guerra de 1812": "Guerra anglo-estadounidense de 1812"')
    && war1812FollowupCuration.includes('"Batalla de Fort Wayne": "Sitio de Fort Wayne"')
    && war1812FollowupCuration.includes('"Batalla de River Canard": "Batalla del río Canard"'),
  "la tanda de 1812 debe unificar guerra padre y nombres visibles"
);
assert.ok(
  wikipediaConflicts.includes('"Sitio de Fort Wayne": "Siege_of_Fort_Wayne"')
    && wikipediaConflicts.includes('"Batalla de las alturas de Queenston": "Battle_of_Queenston_Heights"')
    && wikipediaConflicts.includes('"Combate naval entre el HMS Shannon y el USS Chesapeake": "Capture_of_USS_Chesapeake"'),
  "los nombres traducidos de 1812 deben conservar su pagina de importacion"
);
assert.ok(conflictAutofix.includes("US_CIVIL_WAR_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda de la Guerra Civil estadounidense");
assert.ok(usCivilWarFollowupCuration.includes("hierarchySources"), "la tanda de la Guerra Civil debe conservar trazabilidad");
assert.ok(
  usCivilWarFollowupCuration.includes('"Batalla de Fort McAllister": "Segunda batalla de Fort McAllister"')
    && usCivilWarFollowupCuration.includes('"Batalla de Galveston Harbor": "Batalla del puerto de Galveston de 1862"')
    && usCivilWarFollowupCuration.includes('"Batalla de Head de Passes": "Batalla de Head of Passes"'),
  "la tanda de la Guerra Civil debe desambiguar y normalizar sus nombres visibles"
);
assert.ok(
  wikipediaConflicts.includes('"Segunda batalla de Fort McAllister": "Second_Battle_of_Fort_McAllister"')
    && wikipediaConflicts.includes('"Batalla naval de Memphis": "First_Battle_of_Memphis"')
    && wikipediaConflicts.includes('"Batalla de Spotsylvania Court House": "Battle_of_Spotsylvania_Court_House"'),
  "los nombres normalizados de la Guerra Civil deben conservar su pagina de importacion"
);
assert.ok(
  wikipediaConflicts.includes('language === "en" ? WIKIPEDIA_API_EN : WIKIPEDIA_API_ES'),
  "los overrides ingleses deben usar la API inglesa en vez de consultar una pagina inexistente en espanol"
);
assert.ok(conflictAutofix.includes("US_WWII_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda estadounidense de la Segunda Guerra Mundial");
assert.ok(usWwiiFollowupCuration.includes("hierarchySources"), "la tanda de la Segunda Guerra Mundial debe conservar trazabilidad");
assert.ok(
  usWwiiFollowupCuration.includes('"Batalla del Mar de Sibuyan": "Batalla del mar de Sibuyán"')
    && usWwiiFollowupCuration.includes('"Batalla de SS Stephen Hopkins": "Combate naval del SS Stephen Hopkins"')
    && usWwiiFollowupCuration.includes('"Batalla de St. Vith": "Batalla de Saint-Vith"'),
  "la tanda de la Segunda Guerra Mundial debe normalizar sus nombres visibles"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla del mar de Sibuyán": "Battle_of_the_Sibuyan_Sea"')
    && wikipediaConflicts.includes('"Combate naval del SS Stephen Hopkins": "SS_Stephen_Hopkins"')
    && wikipediaConflicts.includes('"Batalla de Saint-Vith": "Battle_of_St._Vith"'),
  "los nombres normalizados de la Segunda Guerra Mundial deben conservar su pagina de importacion"
);
assert.ok(conflictAutofix.includes("US_INDIAN_WARS_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda estadounidense de guerras indígenas");
assert.ok(usIndianWarsFollowupCuration.includes("hierarchySources"), "la tanda de guerras indígenas debe conservar trazabilidad");
assert.ok(usIndianWarsFollowupCuration.includes('curationBatch: "source-backed-us-indian-wars-followup-2026-07"'), "la tanda de guerras indígenas debe quedar identificada");
assert.ok(
  usIndianWarsFollowupCuration.includes('"Batalla de Little Big Horn": "Batalla de Little Bighorn"')
    && usIndianWarsFollowupCuration.includes('"Batalla de Ouithlacoochie": "Batalla de Withlacoochee"')
    && usIndianWarsFollowupCuration.includes('"Batalla de Lake Okeechobee": "Batalla del lago Okeechobee"'),
  "la tanda de guerras indígenas debe corregir ortografía y nombres visibles mixtos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Little Bighorn": "Battle_of_the_Little_Bighorn"')
    && wikipediaConflicts.includes('"Batalla de Withlacoochee": "Battle_of_Withlacoochee"')
    && wikipediaConflicts.includes('"Batalla del cañón de Palo Duro": "Battle_of_Palo_Duro_Canyon"'),
  "los nombres normalizados de guerras indígenas deben conservar su pagina de importacion"
);
assert.ok(
  usIndianWarsFollowupCuration.includes("history.army.mil")
    && usIndianWarsFollowupCuration.includes("nps.gov")
    && usIndianWarsFollowupCuration.includes("thc.texas.gov"),
  "la tanda de guerras indígenas debe apoyarse en fuentes institucionales"
);
assert.ok(conflictAutofix.includes("US_FRONTIER_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la segunda tanda fronteriza estadounidense");
assert.ok(usFrontierFollowupCuration.includes("hierarchySources"), "la segunda tanda fronteriza debe conservar trazabilidad");
assert.ok(usFrontierFollowupCuration.includes('curationBatch: "source-backed-us-frontier-followup-2026-07"'), "la segunda tanda fronteriza debe quedar identificada");
assert.ok(
  usFrontierFollowupCuration.includes('"Batalla de Apache Pass": "Batalla del paso Apache"')
    && usFrontierFollowupCuration.includes('"Battle of the Tongue River": "Batalla del río Tongue"')
    && usFrontierFollowupCuration.includes('"Batalla de Salt River Canyon": "Masacre de Skeleton Cave"'),
  "la segunda tanda fronteriza debe traducir topónimos y reclasificar Skeleton Cave"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla del paso Apache": "Battle_of_Apache_Pass"')
    && wikipediaConflicts.includes('"Masacre de Skeleton Cave": "Skeleton_Cave_(Arizona)"')
    && wikipediaConflicts.includes('"Batalla de los Árboles Caídos": "Battle_of_Fallen_Timbers"'),
  "los nombres fronterizos normalizados deben conservar su página de importación"
);
assert.ok(
  usFrontierFollowupCuration.includes("nps.gov")
    && usFrontierFollowupCuration.includes("armyupress.army.mil")
    && usFrontierFollowupCuration.includes("thc.texas.gov")
    && usFrontierFollowupCuration.includes("ohiohistory.org")
    && usFrontierFollowupCuration.includes("virginia.gov"),
  "la segunda tanda fronteriza debe apoyarse en fuentes institucionales diversas"
);
assert.ok(
  usFrontierFollowupCuration.includes("El Ejército identificó entonces a las víctimas como tonto apache")
    && usFrontierFollowupCuration.includes("Se omite la afirmación tradicional de que Peta Nocona murió allí"),
  "la segunda tanda fronteriza debe conservar las cautelas historiográficas"
);
assert.ok(
  conflictAutofix.includes("US_FRONTIER_SECOND_FOLLOWUP_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("US_FRONTIER_SECOND_FOLLOWUP_SAFE_CONFLICT_RENAMES"),
  "autofix debe incorporar la nueva tanda fronteriza estadounidense"
);
assert.ok(
  usFrontierSecondFollowupCuration.includes("hierarchySources")
    && usFrontierSecondFollowupCuration.includes('curationBatch: "source-backed-us-frontier-second-followup-2026-07"'),
  "la nueva tanda fronteriza debe declarar trazabilidad y lote"
);
assert.ok(
  usFrontierSecondFollowupCuration.includes('"Batalla de Claremore Mound": "Masacre de Claremore Mound (1817)"')
    && usFrontierSecondFollowupCuration.includes('"Batalla de Devil\'s River": "Combate del río Devils (1857)"')
    && usFrontierSecondFollowupCuration.includes('"Batalla de Owyhee River": "Batalla del río Owyhee (1866)"'),
  "la nueva tanda fronteriza debe reclasificar acciones y normalizar topónimos"
);
assert.ok(
  wikipediaConflicts.includes('"Ataque a Kenapacomaqua (1791)": "Battle_of_Kenapacomaqua"')
    && wikipediaConflicts.includes('"Batalla de Pima Butte (1857)": "Battle_of_Pima_Butte"')
    && wikipediaConflicts.includes('"Combate de Honsinger Bluff (1873)": "Battle_of_Honsinger_Bluff"'),
  "los nombres normalizados de la nueva tanda deben conservar su página de importación"
);
assert.ok(
  usFrontierSecondFollowupCuration.includes("in.gov")
    && usFrontierSecondFollowupCuration.includes("okhistory.org")
    && usFrontierSecondFollowupCuration.includes("uapress.arizona.edu")
    && usFrontierSecondFollowupCuration.includes("nps.gov")
    && usFrontierSecondFollowupCuration.includes("thc.state.tx.us")
    && usFrontierSecondFollowupCuration.includes("history.idaho.gov"),
  "la nueva tanda fronteriza debe apoyarse en fuentes institucionales y académicas diversas"
);
assert.ok(
  usFrontierSecondFollowupCuration.includes("no encontró informe militar, memoria contemporánea ni noticia de prensa")
    && usFrontierSecondFollowupCuration.includes("La asociación con Estados Unidos es únicamente geográfica")
    && usFrontierSecondFollowupCuration.includes("difieren de forma importante sobre las bajas indígenas"),
  "la nueva tanda fronteriza debe publicar dudas documentales y evitar falsa precisión"
);
assert.ok(conflictAutofix.includes("US_CARIBBEAN_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda de Nicaragua y Caribe");
assert.ok(conflictAutofix.includes("US_CARIBBEAN_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe vincular las acciones con sus paises anfitriones");
assert.ok(usCaribbeanFollowupCuration.includes("hierarchySources"), "la tanda de Nicaragua y Caribe debe conservar trazabilidad");
assert.ok(usCaribbeanFollowupCuration.includes('curationBatch: "source-backed-us-caribbean-followup-2026-07"'), "la tanda de Nicaragua y Caribe debe quedar identificada");
assert.ok(
  usCaribbeanFollowupCuration.includes('"Haití": ["Batalla de Fort Rivière"]')
    && usCaribbeanFollowupCuration.includes('"República Dominicana"')
    && usCaribbeanFollowupCuration.includes("US_CARIBBEAN_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"),
  "las acciones del Caribe deben quedar vinculadas con el pais donde ocurrieron"
);
assert.ok(
  usCaribbeanFollowupCuration.includes('"Batalla de Fort Riviere": "Batalla de Fort Rivière"')
    && usCaribbeanFollowupCuration.includes('"Batalla de Las Cruces": "Segunda batalla de Las Cruces (1928)"')
    && usCaribbeanFollowupCuration.includes('"Batalla del puerto de Puerto Plata": "Incursión naval de Puerto Plata (1800)"'),
  "la tanda de Nicaragua y Caribe debe corregir acentos y desambiguar acciones homonimas"
);
assert.ok(
  wikipediaConflicts.includes('"Segunda batalla de Las Cruces (1928)": "Battle_of_Las_Cruces_(1928)"')
    && wikipediaConflicts.includes('"Batalla de Fort Rivière": "Battle_of_Fort_Rivière"')
    && wikipediaConflicts.includes('"Incursión naval de Puerto Plata (1800)": "Battle_of_Puerto_Plata_Harbor"'),
  "los nombres caribenos normalizados deben conservar su pagina de importacion"
);
assert.ok(
  usCaribbeanFollowupCuration.includes("usmcu.edu")
    && usCaribbeanFollowupCuration.includes("marines.mil")
    && usCaribbeanFollowupCuration.includes("history.navy.mil")
    && usCaribbeanFollowupCuration.includes("history.state.gov"),
  "la tanda de Nicaragua y Caribe debe apoyarse en fuentes institucionales diversas"
);
assert.ok(conflictAutofix.includes("AUSTRALIA_DENMARK_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda de Australia y Dinamarca");
assert.ok(conflictAutofix.includes("AUSTRALIA_DENMARK_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe vincular las acciones con los paises donde ocurrieron");
assert.ok(australiaDenmarkFollowupCuration.includes('curationBatch: "source-backed-australia-denmark-followup-2026-07"'), "la nueva tanda debe quedar identificada");
assert.ok(
  australiaDenmarkFollowupCuration.includes('"Timor Oriental": ["Batalla de Aidabasalala"]')
    && australiaDenmarkFollowupCuration.includes('"Bélgica": ["Batalla de Broodseinde"]')
    && australiaDenmarkFollowupCuration.includes('Francia: ["Primera batalla de Dernancourt"]')
    && australiaDenmarkFollowupCuration.includes('Alemania: ["Batalla de Schleswig (1848)", "Batalla de Isted"]'),
  "las acciones deben quedar asociadas con sus paises anfitriones"
);
assert.ok(
  australiaDenmarkFollowupCuration.includes('"Batalla de Schleswig": "Batalla de Schleswig (1848)"')
    && australiaDenmarkFollowupCuration.includes('"Invasion indonesia de Timor Oriental": "Invasion indonesia de Timor Oriental (1975)"')
    && australiaDenmarkFollowupCuration.includes('"Crisis de Timor Oriental": "Crisis de Timor Oriental de 2006"')
    && australiaDenmarkFollowupCuration.includes("elimina la relación automática e históricamente imposible con la Segunda Guerra Mundial")
    && australiaDenmarkFollowupCuration.includes("sustituye la campaña del Pacífico de 1941-1945"),
  "la tanda debe desambiguar nombres y reparar las jerarquias imposibles de Timor Oriental"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Aidabasalala": "Battle_of_Aidabasalala"')
    && wikipediaConflicts.includes('"Combate naval entre el HMAS Sydney y el Kormoran (1941)"')
    && wikipediaConflicts.includes('"Batalla de Schleswig (1848)": "Battle_of_Schleswig"')
    && wikipediaConflicts.includes('"Crisis de Timor Oriental de 2006": "2006_East_Timorese_crisis"'),
  "los nombres normalizados deben conservar paginas de importacion profunda"
);
assert.ok(
  australiaDenmarkFollowupCuration.includes("awm.gov.au")
    && australiaDenmarkFollowupCuration.includes("army.gov.au")
    && australiaDenmarkFollowupCuration.includes("danmarkshistorien.dk")
    && australiaDenmarkFollowupCuration.includes("natmus.dk")
    && australiaDenmarkFollowupCuration.includes("peacekeeping.un.org"),
  "la tanda debe apoyarse en fuentes institucionales australianas, danesas y de Naciones Unidas"
);
assert.ok(conflictAutofix.includes("US_INDIGENOUS_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda indígena estadounidense");
assert.ok(conflictAutofix.includes("US_INDIGENOUS_FOLLOWUP_SAFE_CONFLICT_RENAMES"), "autofix debe aplicar nombres curados y fusionar alias de la tanda indígena");
assert.ok(usIndigenousFollowupCuration.includes('curationBatch: "source-backed-us-indigenous-followup-2026-07"'), "la tanda indígena debe quedar identificada");
assert.ok(
  usIndigenousFollowupCuration.includes('"Batalla de Dry Lake": "Batalla de Dry Lake (1873)"')
    && usIndigenousFollowupCuration.includes('"Batalla de Sand Butte": "Batalla de Dry Lake (1873)"')
    && usIndigenousFollowupCuration.includes('"Batalla de Turner\'s Falls": "Masacre de Peskeompskut (1676)"')
    && usIndigenousFollowupCuration.includes('"Batalla de Kelley Creek": "Masacre de Kelley Creek (1911)"'),
  "la tanda debe fusionar Dry Lake, recuperar Peskeompskut y reclasificar Kelley Creek"
);
assert.ok(
  wikipediaConflicts.includes('"Masacre de Peskeompskut (1676)": "Battle_of_Turner\'s_Falls"')
    && wikipediaConflicts.includes('"Batalla del cañón de Ojo Caliente (1854)"')
    && wikipediaConflicts.includes('"Masacre de Kelley Creek (1911)"')
    && wikipediaConflicts.includes('"Combate de Bear Valley (1918)"'),
  "los nombres curados de la tanda indígena deben conservar páginas de importación profunda"
);
assert.ok(
  usIndigenousFollowupCuration.includes("nps.gov")
    && usIndigenousFollowupCuration.includes("army.mil")
    && usIndigenousFollowupCuration.includes("mnhs.org")
    && usIndigenousFollowupCuration.includes("loc.gov")
    && usIndigenousFollowupCuration.includes("sudbury.ma.us"),
  "la tanda indígena debe apoyarse en fuentes federales, estatales y municipales diversas"
);
assert.ok(
  conflictAutofix.includes("US_REVOLUTION_THIRD_FOLLOWUP_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("US_REVOLUTION_THIRD_FOLLOWUP_SAFE_CONFLICT_RENAMES"),
  "autofix debe incorporar la tercera tanda de la Revolución estadounidense"
);
assert.ok(
  usRevolutionThirdFollowupCuration.includes('curationBatch: "source-backed-us-revolution-third-followup-2026-07"'),
  "la tercera tanda revolucionaria debe quedar identificada"
);
assert.ok(
  usRevolutionThirdFollowupCuration.includes('"Batalla de Norwalk": "Incursión de Norwalk (1779)"')
    && usRevolutionThirdFollowupCuration.includes('"Batalla de Wetzell\'s Mill": "Escaramuza de Wetzell\'s Mill (1781)"')
    && usRevolutionThirdFollowupCuration.includes('"Batalla de Fort Slongo": "Asalto a Fort Slongo (1781)"'),
  "la tanda debe reclasificar incursiones, escaramuzas y asaltos con su fecha"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Kemp\'s Landing (1775)": "Battle_of_Kemp\'s_Landing"')
    && wikipediaConflicts.includes('"Batalla de Saint-Pierre (1776)": "Battle_of_Saint-Pierre"')
    && wikipediaConflicts.includes('"Batalla de San Luis (1780)": "Battle_of_St._Louis"')
    && wikipediaConflicts.includes('"Asalto a Fort Slongo (1781)": "Battle_of_Fort_Slongo"'),
  "los nombres de la tercera tanda revolucionaria deben conservar páginas de importación profunda"
);
assert.ok(
  usRevolutionThirdFollowupCuration.includes("dhr.es.virginia.gov")
    && usRevolutionThirdFollowupCuration.includes("nationalregister.sc.gov")
    && usRevolutionThirdFollowupCuration.includes("canada.ca")
    && usRevolutionThirdFollowupCuration.includes("america250.nc.gov")
    && usRevolutionThirdFollowupCuration.includes("founders.archives.gov"),
  "la tercera tanda revolucionaria debe apoyarse en archivos y organismos institucionales"
);
assert.ok(conflictAutofix.includes("BRITISH_WWII_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda británica de la Segunda Guerra Mundial");
assert.ok(britishWwiiFollowupCuration.includes("hierarchySources"), "la tanda británica debe conservar trazabilidad");
assert.ok(britishWwiiFollowupCuration.includes('curationBatch: "source-backed-british-wwii-followup-2026-07"'), "la tanda británica debe quedar identificada");
assert.ok(
  britishWwiiFollowupCuration.includes('"Batalla de Britain Day": "Día de la Batalla de Inglaterra"')
    && britishWwiiFollowupCuration.includes('"Batalla de Bay de Biscay": "Batalla del golfo de Vizcaya"')
    && britishWwiiFollowupCuration.includes('"Batalla de Merville Gun Battery": "Batalla de la batería de Merville"'),
  "la tanda británica debe traducir y normalizar sus nombres visibles"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla del mar de Barents": "Battle_of_the_Barents_Sea"')
    && wikipediaConflicts.includes('"Batalla de la estación de radar de Douvres": "Battle_of_Douvres_Radar_Station"')
    && wikipediaConflicts.includes('"Batalla del convoy Tarigo": "Battle_of_the_Tarigo_Convoy"'),
  "los nombres británicos normalizados deben conservar su pagina de importacion"
);
assert.ok(
  britishWwiiFollowupCuration.includes("royalnavy.mod.uk")
    && britishWwiiFollowupCuration.includes("raf.mod.uk")
    && britishWwiiFollowupCuration.includes("awm.gov.au")
    && britishWwiiFollowupCuration.includes("iwm.org.uk"),
  "la tanda británica debe apoyarse en fuentes institucionales por teatro"
);
assert.ok(conflictAutofix.includes("US_OVERSEAS_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda ultramarina estadounidense");
assert.ok(usOverseasFollowupCuration.includes("hierarchySources"), "la tanda ultramarina debe conservar trazabilidad");
assert.ok(usOverseasFollowupCuration.includes('curationBatch: "source-backed-us-overseas-followup-2026-07"'), "la tanda ultramarina debe quedar identificada");
assert.ok(
  usOverseasFollowupCuration.includes('"Batalla de Ch-teau-Thierry": "Batalla de Château-Thierry"')
    && usOverseasFollowupCuration.includes('"Batalla de BIAP": "Batalla del Aeropuerto Internacional de Bagdad"')
    && usOverseasFollowupCuration.includes('"Batalla de Shok Valley": "Batalla del valle de Shok"'),
  "la tanda ultramarina debe corregir nombres dañados, siglas opacas y topónimos mixtos"
);
assert.ok(
  usOverseasFollowupCuration.includes('startYear: 2004')
    && usOverseasFollowupCuration.includes('campaign: "Levantamiento del Ejército del Mahdi de 2004"')
    && usOverseasFollowupCuration.includes("transportation.army.mil/history/studies/april_uprising.html"),
  "BIAP debe conservar el combate de 2004 y no mezclarse con la toma del aeropuerto de 2003"
);
assert.ok(
  wikipediaConflicts.includes('"Ataque al campamento de Hiep Hoa": "Battle_of_Hiep_Hoa"')
    && wikipediaConflicts.includes('"Batalla del Aeropuerto Internacional de Bagdad": "Battle_of_Baghdad_International_Airport"')
    && wikipediaConflicts.includes('"Batalla de Do Ab": "Battle_of_Do_Ab"'),
  "los nombres ultramarinos normalizados deben conservar su pagina de importacion"
);
assert.ok(
  usOverseasFollowupCuration.includes("history.army.mil")
    && usOverseasFollowupCuration.includes("dafhistory.af.mil")
    && usOverseasFollowupCuration.includes("transportation.army.mil")
    && usOverseasFollowupCuration.includes("marines.mil")
    && usOverseasFollowupCuration.includes("army.mil"),
  "la tanda ultramarina debe apoyarse en fuentes institucionales para cada teatro"
);
assert.ok(conflictAutofix.includes("ACTIVE_AFRICA_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda africana reciente");
assert.ok(activeAfricaFollowupCuration.includes("hierarchySources"), "la tanda africana reciente debe conservar trazabilidad múltiple");
assert.ok(activeAfricaFollowupCuration.includes('curationBatch: "source-backed-active-africa-followup-2026-07"'), "la tanda africana reciente debe quedar identificada");
assert.ok(
  activeAfricaFollowupCuration.includes('"Ofensiva de Amhara de 2024": "Ofensiva de Fano en Amhara de 2024"')
    && activeAfricaFollowupCuration.includes('parent: "Crisis de Jubalandia de 2024"')
    && activeAfricaFollowupCuration.includes('parent: "Guerra de Malí"'),
  "la tanda africana reciente debe normalizar el actor de Amhara y usar padres específicos"
);
assert.ok(
  activeAfricaFollowupCuration.includes("digitallibrary.un.org")
    && activeAfricaFollowupCuration.includes("criticalthreats.org")
    && activeAfricaFollowupCuration.includes("gov.uk")
    && activeAfricaFollowupCuration.includes("apnews.com")
    && activeAfricaFollowupCuration.includes("pism.pl"),
  "la tanda africana reciente debe triangular fuentes institucionales e independientes"
);
assert.ok(
  activeAfricaFollowupCuration.includes("Las cifras de bajas disputadas se mantienen sin consolidar")
    && activeAfricaFollowupCuration.includes("algo disputado por el CSP-DPA"),
  "la tanda africana reciente debe conservar cautelas sobre bajas y actores discutidos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Ras Kamboni (2024)": "Battle_of_Ras_Kamboni_(2024)"')
    && wikipediaConflicts.includes('"Ofensiva de Fano en Amhara de 2024": "Amhara_offensive"')
    && wikipediaConflicts.includes('"Batalla de Boulikessi (2025)": "Battle_of_Boulikessi_(2025)"')
    && wikipediaConflicts.includes('ENGLISH_WIKIPEDIA_TITLE_EXCEPTIONS.has(direct)'),
  "los nombres africanos recientes deben conservar su importación profunda y el idioma correcto"
);
assert.ok(conflictAutofix.includes("JAPAN_KOREA_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda naval Japón-Corea");
assert.ok(conflictAutofix.includes("JAPAN_KOREA_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar las acciones con Corea y China");
assert.ok(japanKoreaFollowupCuration.includes("hierarchySources"), "la tanda naval de Imjin debe conservar trazabilidad múltiple");
assert.ok(
  japanKoreaFollowupCuration.includes('curationBatch: "source-backed-japan-korea-naval-followup-2026-07"'),
  "la tanda naval de Imjin debe quedar identificada"
);
assert.ok(
  japanKoreaFollowupCuration.includes('"Batalla de Happo": "Acción naval de Happo (1592)"')
    && japanKoreaFollowupCuration.includes('"Batalla de Danghangpo": "Primera batalla naval de Danghangpo (1592)"')
    && japanKoreaFollowupCuration.includes('"Batalla de Chobayashiura": "Acción naval de Jangnimpo (1592)"')
    && japanKoreaFollowupCuration.includes('"Batalla de Eoranpo": "Escaramuza naval de Eoranpo (1597)"')
    && japanKoreaFollowupCuration.includes('"Batalla de Noryang": "Batalla naval de Noryang (1598)"'),
  "la tanda naval debe desambiguar año y clase operacional"
);
assert.ok(
  japanKoreaFollowupCuration.includes("history.go.kr")
    && japanKoreaFollowupCuration.includes("encykorea.aks.ac.kr")
    && japanKoreaFollowupCuration.includes("kci.go.kr")
    && japanKoreaFollowupCuration.includes("saha.go.kr")
    && japanKoreaFollowupCuration.includes("knst.kr")
    && japanKoreaFollowupCuration.includes("unesco.org"),
  "la tanda naval debe apoyarse en fuentes históricas oficiales y académicas"
);
assert.ok(
  japanKoreaFollowupCuration.includes("difieren entre once y trece buques")
    && japanKoreaFollowupCuration.includes("evita una precisión geográfica mayor")
    && japanKoreaFollowupCuration.includes("sin presentarla como una aniquilación total"),
  "la tanda naval debe conservar cautelas sobre cifras, ubicación y alcance estratégico"
);
assert.ok(
  wikipediaConflicts.includes('"Acción naval de Happo (1592)": "Battle_of_Happo"')
    && wikipediaConflicts.includes('"Batalla naval de Yulpo (1592)": "List_of_naval_battles_during_the_Imjin_War"')
    && wikipediaConflicts.includes('"Acción naval de Jangnimpo (1592)": "List_of_naval_battles_during_the_Imjin_War"')
    && wikipediaConflicts.includes('"Batalla naval de Noryang (1598)": "Battle_of_Noryang"')
    && wikipediaConflicts.includes('"List_of_naval_battles_during_the_Imjin_War"'),
  "los nombres navales de Imjin deben resolver artículos o el índice inglés correcto"
);
assert.ok(conflictAutofix.includes("FRANCE_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda histórica francesa");
assert.ok(conflictAutofix.includes("FRANCE_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar las acciones francesas con los territorios y participantes pertinentes");
assert.ok(
  franceFollowupCuration.includes('curationBatch: "source-backed-france-followup-2026-07"')
    && franceFollowupCuration.includes("hierarchySources"),
  "la tanda francesa debe quedar identificada y conservar trazabilidad múltiple"
);
assert.ok(
  franceFollowupCuration.includes('"Batalla de Bantry Bay": "Batalla naval de la bahía de Bantry (1689)"')
    && franceFollowupCuration.includes('"Batalla de Bomarsund": "Sitio de Bomarsund (1854)"')
    && franceFollowupCuration.includes('"Batalla de Chandannagar": "Asedio y captura de Chandannagar (1757)"')
    && franceFollowupCuration.includes('"Batalla de Quiberon Bay": "Batalla naval de la bahía de Quiberon (1759)"'),
  "la tanda francesa debe traducir, fechar y reclasificar los nombres visibles"
);
assert.ok(
  [
    "sources.nli.ie",
    "ustc.ac.uk",
    "visitaland.com",
    "um.fi",
    "sites-vauban.org",
    "rmg.co.uk",
    "nam.ac.uk",
    "heritage.bnf.fr",
    "napoleon.org",
    "founders.archives.gov",
    "artcollection.dcms.gov.uk",
    "nps.gov",
    "history.navy.mil"
  ].every(domain => franceFollowupCuration.includes(domain)),
  "la tanda francesa debe apoyarse en archivos, museos y organismos históricos institucionales"
);
assert.ok(
  franceFollowupCuration.includes("calendario gregoriano")
    && franceFollowupCuration.includes("sin presentarla como consecuencia exclusiva")
    && franceFollowupCuration.includes("se la separa de la retirada de Cornwallis")
    && franceFollowupCuration.includes("resultado no decisivo")
    && franceFollowupCuration.includes("intercambio tácticamente no concluyente"),
  "la tanda francesa debe conservar cautelas sobre calendarios, causalidad y resultados discutidos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla naval de la bahía de Bantry (1689)": "Battle_of_Bantry_Bay"')
    && wikipediaConflicts.includes('"Asedio y captura de Chandannagar (1757)": "Battle_of_Chandannagar"')
    && wikipediaConflicts.includes('"Batalla naval de la bahía de Chesapeake (1781)": "Battle_of_the_Chesapeake"')
    && wikipediaConflicts.includes('"Batalla naval de la bahía de Quiberon (1759)": "Battle_of_Quiberon_Bay"'),
  "los nombres franceses normalizados deben conservar sus páginas de importación profunda"
);
assert.ok(conflictAutofix.includes("US_GLOBAL_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda estadounidense global");
assert.ok(conflictAutofix.includes("countryConflictAdditionBatches"), "las asociaciones nacionales de las tandas deben acumularse sin sobrescribirse");
assert.ok(
  usGlobalFollowupCuration.includes('curationBatch: "source-backed-us-global-followup-2026-07"')
    && usGlobalFollowupCuration.includes("hierarchySources"),
  "la tanda estadounidense global debe quedar identificada y conservar trazabilidad múltiple"
);
assert.ok(
  usGlobalFollowupCuration.includes('"Batalla de El Carrizal": "Combate de Carrizal (1916)"')
    && usGlobalFollowupCuration.includes('"Batalla de Shimonoseki Straits": "Batalla naval del estrecho de Shimonoseki (1863)"')
    && usGlobalFollowupCuration.includes('"Bombardeo de Shimonoseki": "Bombardeo multinacional de Shimonoseki (1864)"')
    && usGlobalFollowupCuration.includes('"Segunda batalla de San Juan": "Bombardeo de San Juan de Puerto Rico (1898)"'),
  "la tanda estadounidense global debe traducir, fechar y desambiguar acciones históricas"
);
assert.ok(
  [
    "history.army.mil",
    "awm.gov.au",
    "iwm.org.uk",
    "korea.net",
    "nps.gov",
    "history.navy.mil",
    "founders.archives.gov",
    "usmcu.edu"
  ].every(domain => usGlobalFollowupCuration.includes(domain)),
  "la tanda estadounidense global debe apoyarse en archivos militares, museos y organismos históricos"
);
assert.ok(
  usGlobalFollowupCuration.includes("ataque aéreo estadounidense erróneo")
    && usGlobalFollowupCuration.includes("asesores alemanes")
    && usGlobalFollowupCuration.includes("referencias mexicanas consultadas no permiten confirmar")
    && usGlobalFollowupCuration.includes('"Batalla del 27 de agosto": "Batalla de Ambos Nogales (1918)"')
    && usGlobalFollowupCuration.includes("fuentes disponibles discrepan")
    && usGlobalFollowupCuration.includes("entre el 6 y el 7")
    && usGlobalFollowupCuration.includes("se separa del bombardeo multinacional")
    && usGlobalFollowupCuration.includes("No se confunde esta acción naval con las colinas de San Juan"),
  "la tanda estadounidense global debe conservar cautelas sobre fuego amigo, fuentes y acciones homónimas"
);
assert.ok(
  wikipediaConflicts.includes('"Combate de Carrizal (1916)": "Battle_of_Carrizal"')
    && wikipediaConflicts.includes('"Batalla naval del estrecho de Shimonoseki (1863)": "Battle_of_Shimonoseki_Straits"')
    && wikipediaConflicts.includes('"Bombardeo de San Juan de Puerto Rico (1898)": "Bombardment_of_San_Juan"')
    && wikipediaConflicts.includes('"Bombardment_of_San_Juan"'),
  "los nombres estadounidenses normalizados deben conservar páginas de importación profunda e idioma inglés"
);
assert.ok(conflictAutofix.includes("BRITISH_GLOBAL_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda britanica global");
assert.ok(conflictAutofix.includes("BRITISH_GLOBAL_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar la tanda britanica con participantes directos");
assert.ok(conflictAutofix.includes("PROVISIONAL_FOUNDATION_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda de jerarquias provisionales verificadas");
assert.ok(conflictAutofix.includes("PROVISIONAL_FOUNDATION_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar los participantes directos de la tanda provisional");
assert.ok(
  britishGlobalFollowupCuration.includes('curationBatch: "source-backed-british-global-followup-2026-07"')
    && britishGlobalFollowupCuration.includes("hierarchySources"),
  "la tanda britanica global debe quedar identificada y conservar trazabilidad multiple"
);
assert.ok(
  britishGlobalFollowupCuration.includes('"Batalla de Fort Carillon": "Batalla de Carillon (1758)"')
    && britishGlobalFollowupCuration.includes('"Batalla de Jumunjin": "Batalla naval de Jumunjin (1950)"')
    && britishGlobalFollowupCuration.includes('"Batalla de la bahía de Heligoland": "Batalla de la bahía de Heligoland (1914)"')
    && britishGlobalFollowupCuration.includes('"Primera Batalla de Maryang San": "Primera batalla de Maryang San (1951)"'),
  "la tanda britanica global debe fechar, reclasificar y desambiguar los nombres visibles"
);
assert.ok(
  [
    "nps.gov",
    "nam.ac.uk",
    "rct.uk",
    "iwm.org.uk",
    "awm.gov.au",
    "history.navy.mil"
  ].every(domain => britishGlobalFollowupCuration.includes(domain)),
  "la tanda britanica global debe apoyarse en archivos, museos y organismos historicos institucionales"
);
assert.ok(
  britishGlobalFollowupCuration.includes("no convierte a Estados Unidos en beligerante")
    && britishGlobalFollowupCuration.includes("no se proyecta la categoria estatal estadounidense")
    && britishGlobalFollowupCuration.includes("sin tratar a Irak o Turquia actuales como beligerantes directos")
    && britishGlobalFollowupCuration.includes("no una batalla terrestre")
    && britishGlobalFollowupCuration.includes("distinguir esta batalla naval de 1914"),
  "la tanda britanica global debe conservar cautelas sobre continuidad estatal, geografias modernas y homonimos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Carillon (1758)": "Battle_of_Carillon"')
    && wikipediaConflicts.includes('"Batalla de Qurna (1914)": "Battle_of_Qurna"')
    && wikipediaConflicts.includes('"Batalla naval de Jumunjin (1950)": "Battle_of_Chumonchin_Chan"')
    && wikipediaConflicts.includes('"Primera batalla de Maryang San (1951)": "First_Battle_of_Maryang_San"'),
  "los nombres britanicos globales deben conservar paginas de importacion profunda e idioma ingles"
);
assert.ok(
  provisionalFoundationCuration.includes('curationBatch: "source-backed-provisional-foundation-2026-07"')
    && provisionalFoundationCuration.includes("hierarchySources"),
  "la tanda provisional debe quedar identificada y conservar trazabilidad multiple"
);
assert.ok(
  provisionalFoundationCuration.includes('"Batalla de Dieppe": "Batalla de Dieppe (1942)"')
    && provisionalFoundationCuration.includes('"Batalla de Heligoland": "Batalla de Heligoland (1864)"')
    && provisionalFoundationCuration.includes('"Batalla de Solebay": "Batalla de Solebay (1672)"'),
  "la tanda provisional debe fechar y desambiguar acciones historicas"
);
assert.ok(
  [
    "bdlb.bn.gov.br",
    "canada.ca",
    "fregatten-jylland.dk",
    "parks.canada.ca",
    "nimh.nl",
    "history.army.mil",
    "rmg.co.uk"
  ].every(domain => provisionalFoundationCuration.includes(domain)),
  "la tanda provisional debe apoyarse en bibliotecas, museos y archivos institucionales"
);
assert.ok(
  provisionalFoundationCuration.includes("no convierte a Canada moderno en beligerante")
    && provisionalFoundationCuration.includes("no debe confundirse con Heligoland de 1914")
    && provisionalFoundationCuration.includes("varian entre cronologias")
    && provisionalFoundationCuration.includes("no se fuerza una victoria absoluta"),
  "la tanda provisional debe conservar cautelas sobre continuidad estatal, homonimos y resultados discutidos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Dieppe (1942)": "Battle_of_Dieppe"')
    && wikipediaConflicts.includes('"Batalla de Heligoland (1864)": "Battle_of_Heligoland_(1864)"')
    && wikipediaConflicts.includes('"Batalla de Solebay (1672)": "Battle_of_Solebay"'),
  "los nombres provisionales curados deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("NORDIC_BALTIC_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda nordica y baltica");
assert.ok(conflictAutofix.includes("NORDIC_BALTIC_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar los participantes directos de la tanda nordica y baltica");
assert.ok(
  nordicBalticFollowupCuration.includes('curationBatch: "source-backed-nordic-baltic-followup-2026-08"')
    && nordicBalticFollowupCuration.includes("hierarchySources"),
  "la tanda nordica y baltica debe quedar identificada y conservar trazabilidad multiple"
);
assert.ok(
  nordicBalticFollowupCuration.includes('"Batalla de Colberger Heide": "Batalla de Colberger Heide (1644)"')
    && nordicBalticFollowupCuration.includes('"Batalla de Fehmarn": "Batalla de Fehmarn (1644)"')
    && nordicBalticFollowupCuration.includes('"Batalla de Dynekilen": "Batalla de Dynekilen (1716)"'),
  "la tanda nordica y baltica debe fechar y desambiguar acciones historicas"
);
assert.ok(
  [
    "samlinger.natmus.dk",
    "vikingeskibsmuseet.dk",
    "svmm.se",
    "snl.no",
    "rusmuseumvrm.ru",
    "navalmuseum.ru",
    "gov.pl",
    "muzeumwp.pl",
    "bibliotekanauki.pl"
  ].every(domain => nordicBalticFollowupCuration.includes(domain)),
  "la tanda nordica y baltica debe apoyarse en museos, archivos y organismos historicos"
);
assert.ok(
  nordicBalticFollowupCuration.includes("monarquia compuesta")
    && nordicBalticFollowupCuration.includes("segun el calendario empleado")
    && nordicBalticFollowupCuration.includes("no atribuye el combate al Estado polaco contemporaneo")
    && nordicBalticFollowupCuration.includes("no decisivo"),
  "la tanda nordica y baltica debe conservar cautelas sobre calendarios, continuidad estatal y resultados discutidos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Colberger Heide (1644)": "Battle_of_Colberger_Heide"')
    && wikipediaConflicts.includes('"Batalla de Dynekilen (1716)": "Battle_of_Dynekilen"')
    && wikipediaConflicts.includes('"Batalla de Kircholm (1605)": "Battle_of_Kircholm"'),
  "los nombres nordicos y balticos deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("POLISH_SWEDISH_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda polaco-sueca");
assert.ok(conflictAutofix.includes("POLISH_SWEDISH_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar los participantes directos de la tanda polaco-sueca");
assert.ok(
  polishSwedishFollowupCuration.includes('curationBatch: "source-backed-polish-swedish-followup-2026-08"')
    && polishSwedishFollowupCuration.includes("hierarchySources"),
  "la tanda polaco-sueca debe quedar identificada y conservar trazabilidad multiple"
);
assert.ok(
  polishSwedishFollowupCuration.includes('"Batalla de Kokenhausen": "Batalla de Kokenhausen (1601)"')
    && polishSwedishFollowupCuration.includes('"Batalla de Oliwa": "Batalla naval de Oliwa (1627)"')
    && polishSwedishFollowupCuration.includes('"Batalla de Prostken": "Batalla de Prostki (1656)"'),
  "la tanda polaco-sueca debe fechar, normalizar y desambiguar acciones historicas"
);
assert.ok(
  [
    "muzeumwp.pl",
    "zpe.gov.pl",
    "muzeummw.pl",
    "nmm.pl",
    "muzhp.pl",
    "wilanow-palac.pl",
    "warmia.mazury.pl"
  ].every(domain => polishSwedishFollowupCuration.includes(domain)),
  "la tanda polaco-sueca debe apoyarse en museos, plataformas educativas y archivos historicos"
);
assert.ok(
  polishSwedishFollowupCuration.includes("no atribuye la batalla a Polonia o Letonia contemporaneas")
    && polishSwedishFollowupCuration.includes("calendario y la tradicion historiografica")
    && polishSwedishFollowupCuration.includes("calendario juliano")
    && polishSwedishFollowupCuration.includes("evita proyectar Alemania contemporanea"),
  "la tanda polaco-sueca debe conservar cautelas sobre continuidad estatal, calendarios y nombres historicos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Kokenhausen (1601)": "Battle_of_Kokenhausen"')
    && wikipediaConflicts.includes('"Batalla naval de Oliwa (1627)": "Battle_of_Oliwa"')
    && wikipediaConflicts.includes('"Batalla de Prostki (1656)": "Battle_of_Prostki"'),
  "los nombres polaco-suecos curados deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("POLISH_DELUGE_FOLLOWUP_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda del Diluvio");
assert.ok(conflictAutofix.includes("POLISH_DELUGE_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar los participantes directos de la tanda del Diluvio");
assert.ok(
  polishDelugeFollowupCuration.includes('curationBatch: "source-backed-polish-deluge-followup-2026-08"')
    && polishDelugeFollowupCuration.includes("hierarchySources"),
  "la tanda del Diluvio debe quedar identificada y conservar trazabilidad multiple"
);
assert.ok(
  polishDelugeFollowupCuration.includes('"Batalla de Krosno": "Batalla de Krosno (1655)"')
    && polishDelugeFollowupCuration.includes('"Batalla de Kcynia": "Batalla de Kcynia (1656)"')
    && polishDelugeFollowupCuration.includes('"Batalla de Lubrze": "Batalla de Lubrze (1656)"'),
  "la tanda del Diluvio debe fechar y desambiguar acciones historicas"
);
assert.ok(
  [
    "muzeumwp.pl",
    "zarnow.eu",
    "etnocentrum.pl",
    "muzeum-jaroslaw.pl",
    "cbw.wp.mil.pl",
    "muzeum-kozienice.pl",
    "kozienice.pl",
    "szukajwarchiwach.gov.pl",
    "kujawsko-pomorskie.pl",
    "wbc.poznan.pl",
    "twojahistoria.pl"
  ].every(domain => polishDelugeFollowupCuration.includes(domain)),
  "la tanda del Diluvio debe apoyarse en museos, archivos, bibliotecas y referencias historicas"
);
assert.ok(
  polishDelugeFollowupCuration.includes("sin presentar cifras de bajas como consolidadas")
    && polishDelugeFollowupCuration.includes("no convierte la resistencia local en un Estado contemporaneo")
    && polishDelugeFollowupCuration.includes("sin transformar una accion de hostigamiento")
    && polishDelugeFollowupCuration.includes("evita proyectar Alemania contemporanea"),
  "la tanda del Diluvio debe conservar cautelas sobre cifras, escalas locales y Estados historicos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Krosno (1655)": "Battle_of_Krosno"')
    && wikipediaConflicts.includes('"Batalla de Kcynia (1656)": "Battle_of_Kcynia"')
    && wikipediaConflicts.includes('"Batalla de Lubrze (1656)": "Battle_of_Lubrze"'),
  "los nombres del Diluvio curados deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("POLISH_DELUGE_SWEDISH_OPERATIONS_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda operativa sueco-polaca del Diluvio");
assert.ok(conflictAutofix.includes("POLISH_DELUGE_SWEDISH_OPERATIONS_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar Polonia en la tanda operativa del Diluvio");
assert.ok(
  polishDelugeSwedishOperationsCuration.includes('curationBatch: "source-backed-polish-deluge-swedish-operations-2026-08"')
    && polishDelugeSwedishOperationsCuration.includes("hierarchySources"),
  "la tanda operativa del Diluvio debe conservar trazabilidad multiple"
);
assert.ok(
  polishDelugeSwedishOperationsCuration.includes('"Batalla de Chojnice": "Batalla de Chojnice (1657)"')
    && polishDelugeSwedishOperationsCuration.includes('"Batalla de Klecko": "Batalla de Klecko (1656)"')
    && polishDelugeSwedishOperationsCuration.includes('"Batalla de Tykocin": "Batalla de Tykocin (1656)"'),
  "la tanda operativa debe fechar y desambiguar las acciones sueco-polacas"
);
assert.ok(
  [
    "ckziumragowo.pl",
    "chojniczanin.pl",
    "edd.nid.pl",
    "twojahistoria.pl",
    "zpe.gov.pl",
    "repozytorium.biblos.pk.edu.pl",
    "muzeumwp.pl",
    "pbc.biaman.pl",
    "archiwalna.nisko.pl",
    "zbrojownia.cbw.wp.mil.pl",
    "umtykocin.pl",
    "madzelan.cba.pl"
  ].every(domain => polishDelugeSwedishOperationsCuration.includes(domain)),
  "la tanda operativa del Diluvio debe apoyarse en instituciones, bibliotecas y estudios historicos"
);
assert.ok(
  polishDelugeSwedishOperationsCuration.includes("evita confundirla con la batalla medieval de Chojnice de 1454")
    && polishDelugeSwedishOperationsCuration.includes("sin convertir recuentos parciales en cifras consolidadas")
    && polishDelugeSwedishOperationsCuration.includes("Las fuentes discrepan sobre el dia concreto")
    && polishDelugeSwedishOperationsCuration.includes("no el asalto polaco-lituano al castillo de enero de 1657"),
  "la tanda operativa debe conservar cautelas sobre homonimos, cifras, fechas y acciones distintas"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Chojnice (1657)": "Battle_of_Chojnice_(1656)"')
    && wikipediaConflicts.includes('"Batalla de Nisko (1656)": "Battle_of_Nisko"')
    && wikipediaConflicts.includes('"Batalla de Tykocin (1656)": "Battle_of_Tykocin"'),
  "los nombres operativos del Diluvio deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("SWEDISH_LIVONIAN_OPERATIONS_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda sueco-livonia");
assert.ok(conflictAutofix.includes("SWEDISH_LIVONIAN_OPERATIONS_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar Polonia en la tanda sueco-livonia");
assert.ok(
  swedishLivonianOperationsCuration.includes('curationBatch: "source-backed-swedish-livonian-operations-2026-08"')
    && swedishLivonianOperationsCuration.includes("hierarchySources"),
  "la tanda sueco-livonia debe conservar trazabilidad multiple"
);
assert.ok(
  swedishLivonianOperationsCuration.includes('"Batalla de Karksi": "Batalla de Karksi (1600)"')
    && swedishLivonianOperationsCuration.includes('"Batalla de Reval": "Batalla de Reval (1602)"')
    && swedishLivonianOperationsCuration.includes('"Batalla de Wallhof": "Batalla de Wallhof (1626)"'),
  "la tanda sueco-livonia debe fechar y desambiguar las acciones balticas"
);
assert.ok(
  [
    "twojahistoria.pl",
    "muzeumwp.pl",
    "czasopisma.upjp2.edu.pl",
    "teejuht.esap.ee",
    "zpe.gov.pl",
    "portal.amelica.org",
    "st-andrews.ac.uk",
    "digital.ub.umu.se",
    "ne.se",
    "bazawiedzy.uksw.edu.pl"
  ].every(domain => swedishLivonianOperationsCuration.includes(domain)),
  "la tanda sueco-livonia debe apoyarse en museos, universidades, plataformas educativas y estudios historicos"
);
assert.ok(
  swedishLivonianOperationsCuration.includes("Karksi aparece tambien como Karkhus o Karkus")
    && swedishLivonianOperationsCuration.includes("Daugavgriva tambien aparece como Dunamunde")
    && swedishLivonianOperationsCuration.includes("Esta ficha corresponde al combate terrestre de Reval de 1602")
    && swedishLivonianOperationsCuration.includes("Las fuentes suecas pueden datarlo el 7 de enero"),
  "la tanda sueco-livonia debe conservar cautelas sobre nombres, calendarios y homonimos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Karksi (1600)": "Battle_of_Karksi_(1600)"')
    && wikipediaConflicts.includes('"Batalla de Reval (1602)": "Battle_of_Reval_(1602)"')
    && wikipediaConflicts.includes('"Batalla de Wallhof (1626)": "Battle_of_Wallhof"'),
  "los nombres sueco-livonios curados deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("FINNISH_THEATER_OPERATIONS_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda del teatro finlandes");
assert.ok(conflictAutofix.includes("FINNISH_THEATER_OPERATIONS_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar Finlandia y Rusia en la tanda del teatro finlandes");
assert.ok(
  finnishTheaterOperationsCuration.includes('curationBatch: "source-backed-finnish-theater-operations-2026-08"')
    && finnishTheaterOperationsCuration.includes("hierarchySources"),
  "la tanda del teatro finlandes debe conservar trazabilidad multiple"
);
assert.ok(
  finnishTheaterOperationsCuration.includes('"Batalla de Kimito Strait": "Batalla del estrecho de Kimito (1808)"')
    && finnishTheaterOperationsCuration.includes('"Batalla de Napue": "Batalla de Napue (1714)"'),
  "la tanda del teatro finlandes debe fechar y traducir los nombres pendientes"
);
assert.ok(
  [
    "svmm.se",
    "visitfinland.com",
    "museiportalosterbotten.fi"
  ].every(domain => finnishTheaterOperationsCuration.includes(domain)),
  "la tanda del teatro finlandes debe apoyarse en memoriales y fuentes locales institucionales"
);
assert.ok(
  finnishTheaterOperationsCuration.includes("Bockholmssund aparece tambien como Farskinnsholmarna")
    && finnishTheaterOperationsCuration.includes("El registro se traduce de Kimito Strait")
    && finnishTheaterOperationsCuration.includes("Las fuentes describen a las tropas como sueco-finlandesas")
    && finnishTheaterOperationsCuration.includes("Napue tambien aparece como Storkyro"),
  "la tanda del teatro finlandes debe conservar cautelas sobre nombres, idioma y continuidad estatal"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Gr\\u00f6nvikssund (1808)": "Battle_of_Gr\\u00f6nvikssund"')
    && wikipediaConflicts.includes('"Batalla de Siikajoki (1808)": "Battle_of_Siikajoki"')
    && wikipediaConflicts.includes('"Batalla de Napue (1714)": "Battle_of_Napue"'),
  "los nombres finlandeses curados con pagina exacta deben conservar importacion profunda"
);
assert.ok(conflictAutofix.includes("NORDIC_SOVEREIGNTY_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda nordica de soberania");
assert.ok(conflictAutofix.includes("NORDIC_SOVEREIGNTY_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar participantes de la tanda nordica de soberania");
assert.ok(
  nordicSovereigntyCuration.includes('curationBatch: "source-backed-nordic-sovereignty-2026-08"')
    && nordicSovereigntyCuration.includes("hierarchySources"),
  "la tanda nordica de soberania debe conservar trazabilidad multiple"
);
assert.ok(
  nordicSovereigntyCuration.includes('"Batalla de Assandun": "Batalla de Assandun (1016)"')
    && nordicSovereigntyCuration.includes('"Batalla de Bornholm": "Rebeli\\u00f3n de Bornholm (1658)"'),
  "la tanda nordica debe fechar y corregir la etiqueta de la rebelion de Bornholm"
);
assert.ok(
  [
    "heritagegateway.org.uk",
    "english-heritage.org.uk",
    "lex.dk",
    "roskildemuseum.dk",
    "historicenvironment.scot",
    "nasjonalarkivet.no",
    "dhm.de",
    "naturstyrelsen.dk",
    "visitdenmark.com"
  ].every(domain => nordicSovereigntyCuration.includes(domain)),
  "la tanda nordica debe apoyarse en patrimonio, archivos nacionales y museos"
);
assert.ok(
  nordicSovereigntyCuration.includes("lugar exacto sigue debatido")
    && nordicSovereigntyCuration.includes("La fecha puede figurar 1025 o 1026")
    && nordicSovereigntyCuration.includes("resultado tactico discutido")
    && nordicSovereigntyCuration.includes("no una guerra entre los Estados contemporaneos"),
  "la tanda nordica debe conservar cautelas sobre sitios, cronologias, resultados y continuidad estatal"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Assandun (1016)": "Battle_of_Assandun"')
    && wikipediaConflicts.includes('"Batalla de Largs (1263)": "Battle_of_Largs"')
    && wikipediaConflicts.includes('"Rebeli\\u00f3n de Bornholm (1658)": "Bornholm_uprising"'),
  "los nombres nordicos curados deben conservar paginas de importacion profunda"
);
assert.ok(conflictAutofix.includes("GLOBAL_LANDMARKS_CONFLICT_DETAIL_FIXES"), "autofix debe incorporar la tanda global de hitos");
assert.ok(conflictAutofix.includes("GLOBAL_LANDMARKS_COUNTRY_CONFLICT_ADDITIONS"), "autofix debe asociar paises de la tanda global");
assert.ok(
  globalLandmarksCuration.includes('curationBatch: "source-backed-global-landmarks-2026-08"')
    && globalLandmarksCuration.includes("hierarchySources"),
  "la tanda global debe conservar trazabilidad multiple"
);
assert.ok(
  globalLandmarksCuration.includes('"Batalla A\\u00e9rea de Samurra": "Batalla a\\u00e9rea de Samurra (1991)"')
    && globalLandmarksCuration.includes('"Combate de Top Malo House": "Combate de Top Malo House (1982)"'),
  "la tanda global debe fechar y conservar los nombres canonicos"
);
assert.ok(
  [
    "afhistory.af.mil",
    "history.army.mil",
    "gov.uk",
    "nationalarchives.gov.uk",
    "jaf.mil.jo",
    "1914-1918-online.net",
    "royalmarineshistory.com",
    "naval-history.net",
    "ejercitoecuatoriano.mil.ec",
    "patrimoniocultural.gob.ec"
  ].every(domain => globalLandmarksCuration.includes(domain)),
  "la tanda global debe apoyarse en fuentes militares, archivisticas y patrimoniales"
);
assert.ok(
  globalLandmarksCuration.includes("Las reclamaciones de derribo se contradicen")
    && globalLandmarksCuration.includes("doble toponimia isla Soledad / East Falkland")
    && globalLandmarksCuration.includes("no se presenta al Estado jordano contempor\\u00e1neo"),
  "la tanda global debe conservar cautelas sobre versiones tacticas, toponimia y continuidad estatal"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla a\\u00e9rea de Samurra (1991)": "Samurra_Air_Battle"')
    && wikipediaConflicts.includes('"Combate de Top Malo House (1982)": "Skirmish_at_Top_Malo_House"')
    && wikipediaConflicts.includes('"Batalla de Pichincha (1822)": "Battle_of_Pichincha"'),
  "los hitos globales curados deben conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("GLOBAL_HISTORICAL_OPERATIONS_CONFLICT_DETAIL_FIXES"),
  "autofix debe incorporar la tanda de operaciones historicas globales"
);
assert.ok(
  conflictAutofix.includes("GLOBAL_HISTORICAL_OPERATIONS_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe asociar paises de la tanda de operaciones historicas globales"
);
assert.ok(
  globalHistoricalOperationsCuration.includes('curationBatch: "source-backed-global-historical-operations-2026-08"')
    && globalHistoricalOperationsCuration.includes("hierarchySources"),
  "la tanda de operaciones historicas globales debe conservar trazabilidad multiple"
);
assert.ok(
  globalHistoricalOperationsCuration.includes('"Batalla de Diu": "Batalla de Diu (1509)"')
    && globalHistoricalOperationsCuration.includes('"Segunda batalla de Schooneveld": "Segunda batalla de Schooneveld (1673)"'),
  "la tanda de operaciones historicas globales debe fechar y conservar nombres canonicos"
);
assert.ok(
  [
    "marinha.pt",
    "loc.gov",
    "nam.ac.uk",
    "historynet.com",
    "tamsui.ntpc.gov.tw",
    "nmth.gov.tw",
    "thc.texas.gov",
    "tsl.texas.gov",
    "rmg.co.uk",
    "historyofwar.org"
  ].every(domain => globalHistoricalOperationsCuration.includes(domain)),
  "la tanda de operaciones historicas globales debe apoyarse en fuentes navales, museos, patrimonio y archivos"
);
assert.ok(
  globalHistoricalOperationsCuration.includes("no fija el d")
    && globalHistoricalOperationsCuration.includes("no fueron ratificados por M")
    && globalHistoricalOperationsCuration.includes("calendario juliano")
    && globalHistoricalOperationsCuration.includes("no se presenta a ninguna"),
  "la tanda de operaciones historicas globales debe conservar cautelas sobre fechas, tratados y continuidad estatal"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Diu (1509)": "Battle_of_Diu"')
    && wikipediaConflicts.includes('"Batalla de Tamsui (1884)": "Battle_of_Tamsui"')
    && wikipediaConflicts.includes('"Segunda batalla de Schooneveld (1673)": "Battle_of_Schooneveld"'),
  "las operaciones historicas globales deben conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("GLOBAL_SOURCE_FOLLOWUP_CONFLICT_DETAIL_FIXES"),
  "autofix debe incorporar la tanda global de seguimiento"
);
assert.ok(
  conflictAutofix.includes("GLOBAL_SOURCE_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe asociar los paises de la tanda global de seguimiento"
);
assert.ok(
  globalSourceFollowupCuration.includes('curationBatch: "source-backed-global-source-followup-2026-08"')
    && globalSourceFollowupCuration.includes("hierarchySources"),
  "la tanda global de seguimiento debe conservar trazabilidad multiple"
);
assert.ok(
  globalSourceFollowupCuration.includes('"Batalla de Gonz\\u00e1lez": "Batalla de Gonzales (1835)"')
    && globalSourceFollowupCuration.includes('"Batalla de Pulo Aura": "Batalla de Pulo Aura (1804)"'),
  "la tanda global de seguimiento debe fechar y normalizar nombres historicos"
);
assert.ok(
  [
    "thc.texas.gov",
    "history.army.mil",
    "armyupress.army.mil",
    "rmg.co.uk",
    "royalnavyresearcharchive.org.uk",
    "rct.uk"
  ].every(domain => globalSourceFollowupCuration.includes(domain)),
  "la tanda global de seguimiento debe apoyarse en patrimonio, archivos y fuentes militares"
);
assert.ok(
  globalSourceFollowupCuration.includes("Gonzales se conserva sin acento")
    && globalSourceFollowupCuration.includes("separa la emboscada de patrulla")
    && globalSourceFollowupCuration.includes("no una guerra entre India y Francia contempor\\u00e1neas")
    && globalSourceFollowupCuration.includes("no una escuadra regular de la Royal Navy"),
  "la tanda global de seguimiento debe conservar cautelas sobre toponimia, cronologia y continuidad estatal"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Gonzales (1835)": "Battle_of_Gonzales"')
    && wikipediaConflicts.includes('"Batalla de los T\\u00faneles Gemelos (1951)": "Battle_of_the_Twin_Tunnels"')
    && wikipediaConflicts.includes('"Batalla de Pulo Aura (1804)": "Battle_of_Pulo_Aura"'),
  "la tanda global de seguimiento debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("NORDIC_ASIA_SOURCE_BATCH_CONFLICT_DETAIL_FIXES"),
  "autofix debe incorporar la tanda nordica y asiatica con fuentes"
);
assert.ok(
  conflictAutofix.includes("NORDIC_ASIA_SOURCE_BATCH_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe asociar paises de navegacion para la tanda nordica y asiatica"
);
assert.ok(
  nordicAsiaSourceBatchCuration.includes('curationBatch: "source-backed-nordic-asia-followup-2026-08"')
    && nordicAsiaSourceBatchCuration.includes("hierarchySources"),
  "la tanda nordica y asiatica debe conservar trazabilidad multiple"
);
assert.ok(
  nordicAsiaSourceBatchCuration.includes('"Segunda batalla de Fredrikshamn": "Batalla de Fredrikshamn (1790)"')
    && nordicAsiaSourceBatchCuration.includes('"Batalla de Nui Le": "Batalla de Nui Le (1971)"'),
  "la tanda nordica y asiatica debe fechar y normalizar nombres historicos"
);
assert.ok(
  [
    "rct.uk",
    "riksarkivet.se",
    "svmm.se",
    "samlingar.shm.se",
    "yle.fi",
    "sotahistoriallisetkohteet.fi",
    "awm.gov.au",
    "anzacportal.dva.gov.au",
    "nmbvaa.org.au"
  ].every(domain => nordicAsiaSourceBatchCuration.includes(domain)),
  "la tanda nordica y asiatica debe apoyarse en archivos, museos, patrimonio y fuentes veteranas"
);
assert.ok(
  nordicAsiaSourceBatchCuration.includes("calendario juliano")
    && nordicAsiaSourceBatchCuration.includes("no a\u00f1ade a Australia como beligerante")
    && nordicAsiaSourceBatchCuration.includes("no fija una cifra unica"),
  "la tanda nordica y asiatica debe conservar cautelas sobre calendarios, beligerantes y bajas"
);
assert.ok(
  wikipediaConflicts.includes('"Primera batalla de Svensksund (1789)": "Battle_of_Svensksund_(1789)"')
    && wikipediaConflicts.includes('"Batalla de Nui Le (1971)": "Battle_of_Nui_Le"')
    && wikipediaConflicts.includes('"Batalla de Long Jawai (1963)": "Battle_of_Long_Jawai"'),
  "la tanda nordica y asiatica debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("ASIA_AFRICA_HISTORICAL_FOLLOWUP_CONFLICT_DETAIL_FIXES"),
  "autofix debe incorporar la tanda asiatica y africana con fuentes"
);
assert.ok(
  conflictAutofix.includes("ASIA_AFRICA_HISTORICAL_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe asociar paises de navegacion para la tanda asiatica y africana"
);
assert.ok(
  asiaAfricaHistoricalFollowupCuration.includes('curationBatch: "source-backed-asia-africa-historical-followup-2026-08"')
    && asiaAfricaHistoricalFollowupCuration.includes("hierarchySources"),
  "la tanda asiatica y africana debe conservar trazabilidad multiple"
);
assert.ok(
  asiaAfricaHistoricalFollowupCuration.includes('"Batalla de Suoi Chau Pha": "Batalla de Suoi Chau Pha (1967)"')
    && asiaAfricaHistoricalFollowupCuration.includes('"Batalla de Kouss\\u00e9ri": "Batalla de Kouss\\u00e9ri (1900)"'),
  "la tanda asiatica y africana debe fechar y normalizar nombres historicos"
);
assert.ok(
  [
    "awm.gov.au",
    "govinfo.gov",
    "cna.org",
    "servicehistorique.sga.defense.gouv.fr",
    "ccfr.bnf.fr",
    "vietnam.vn",
    "khamphahue.com.vn"
  ].every(domain => asiaAfricaHistoricalFollowupCuration.includes(domain)),
  "la tanda asiatica y africana debe apoyarse en fuentes militares, archivisticas, bibliotecarias y locales"
);
assert.ok(
  asiaAfricaHistoricalFollowupCuration.includes("no se fija una cifra unica")
    && asiaAfricaHistoricalFollowupCuration.includes("no adopta una afirmacion contemporanea de soberania")
    && asiaAfricaHistoricalFollowupCuration.includes("no como participantes estatales de 1900")
    && asiaAfricaHistoricalFollowupCuration.includes("sin atribuir una aceptacion voluntaria"),
  "la tanda asiatica y africana debe conservar cautelas sobre bajas, soberania, continuidad estatal y coercion colonial"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Suoi Chau Pha (1967)": "Battle_of_Suoi_Chau_Pha"')
    && wikipediaConflicts.includes('"Primera batalla de Zhenbao (1969)": "Conflicto_fronterizo_sino-sovi\\u00e9tico"')
    && wikipediaConflicts.includes('"Batalla de Kouss\\u00e9ri (1900)": "Battle_of_Kouss\\u00e9ri"')
    && wikipediaConflicts.includes('"Batalla de Thu\\u1eadn An (1883)": "Battle_of_Thu\\u1eadn_An"'),
  "la tanda asiatica y africana debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("EUROPEAN_HISTORICAL_FOLLOWUP_CONFLICT_DETAIL_FIXES"),
  "autofix debe incorporar la tanda europea con fuentes"
);
assert.ok(
  conflictAutofix.includes("EUROPEAN_HISTORICAL_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe asociar paises de navegacion para la tanda europea"
);
assert.ok(
  europeanHistoricalFollowupCuration.includes('curationBatch: "source-backed-european-historical-followup-2026-08"')
    && europeanHistoricalFollowupCuration.includes("hierarchySources"),
  "la tanda europea debe conservar trazabilidad multiple"
);
assert.ok(
  europeanHistoricalFollowupCuration.includes('"Batalla de Sejny": "Batalla de Sejny (1920)"')
    && europeanHistoricalFollowupCuration.includes('"Batalla de Zawichost": "Batalla de Zawichost (1205)"'),
  "la tanda europea debe fechar y normalizar nombres historicos"
);
assert.ok(
  [
    "akademia.mil.pl",
    "ipn.gov.pl",
    "zpe.gov.pl",
    "lwl.org",
    "uni-muenster.de",
    "upsl.edu.pl",
    "pnu.edu.ua"
  ].every(domain => europeanHistoricalFollowupCuration.includes(domain)),
  "la tanda europea debe apoyarse en fuentes militares, educativas, regionales y academicas"
);
assert.ok(
  europeanHistoricalFollowupCuration.includes("distingue la batalla de 1920 de la insurreccion de Sejny de 1919")
    && europeanHistoricalFollowupCuration.includes("no se sustituye por Alemania contemporanea")
    && europeanHistoricalFollowupCuration.includes("no equipara el Principado de Galitzia-Volinia con un Estado contemporaneo"),
  "la tanda europea debe conservar cautelas sobre homonimos, actores historicos y continuidad estatal"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Sejny (1920)": "Battle_of_Sejny"')
    && wikipediaConflicts.includes('"Batalla de Vlotho (1638)": "Battle_of_Vlotho"')
    && wikipediaConflicts.includes('"Batalla de Zawichost (1205)": "Battle_of_Zawichost"'),
  "la tanda europea debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("MARITIME_AMERICAS_FOLLOWUP_CONFLICT_DETAIL_FIXES"),
  "autofix debe incorporar la tanda maritima y americana con fuentes"
);
assert.ok(
  conflictAutofix.includes("DEBRECEN_1944_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("DEBRECEN_1944_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe incorporar la curaduria desambiguada de Debrecen"
);
assert.ok(
  debrecen1944Curation.includes('"Batalla de Debrecen": "Batalla de Debrecen (1944)"')
    && debrecen1944Curation.includes("source-backed-debrecen-1944-2026-08"),
  "la curation de Debrecen debe conservar fecha explicita y trazabilidad de tanda"
);
assert.ok(
  conflictAutofix.includes("PRIORITY_SAFE_BATCH_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("PRIORITY_SAFE_BATCH_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe incorporar la tanda prioritaria de jerarquias verificadas"
);
assert.ok(
  prioritySafeBatchCuration.includes('"Batalla de las Islas Paracelso": "Batalla de las Islas Paracelso (1974)"')
    && prioritySafeBatchCuration.includes('"Batalla de St\\u00e4ket": "Batalla de St\\u00e4ket (1719)"')
    && prioritySafeBatchCuration.includes("source-backed-priority-safe-batch-2026-08"),
  "la tanda prioritaria debe conservar fecha explicita y trazabilidad de fuentes"
);
assert.ok(
  conflictAutofix.includes("PROVISIONAL_SOURCE_BATCH_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("PROVISIONAL_SOURCE_BATCH_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe incorporar la tanda de jerarquias provisionales con fuentes"
);
assert.ok(
  provisionalSourceBatchCuration.includes('"Combate naval de Casma": "Combate naval de Casma (1839)"')
    && provisionalSourceBatchCuration.includes('"Batalla de Predeal Pass": "Batalla del paso de Predeal (1916)"')
    && provisionalSourceBatchCuration.includes("source-backed-provisional-source-batch-2026-08"),
  "la tanda provisional debe fechar, traducir y trazar sus conflictos"
);
assert.ok(
  ["armada.cl", "gob.pe", "mapn.ro", "iupress.org", "liege.be", "wbtourisme.be"].every(domain =>
    provisionalSourceBatchCuration.includes(domain)
  ),
  "la tanda provisional debe apoyarse en fuentes navales, academicas y locales"
);
assert.ok(
  wikipediaConflicts.includes('"Combate naval de Casma (1839)": "Combate_naval_de_Casma"')
    && wikipediaConflicts.includes('"Batalla del paso de Predeal (1916)": "Battle_of_Predeal_Pass"'),
  "la tanda provisional debe conservar paginas de importacion profunda cuando existe una pagina inequívoca"
);
assert.ok(
  conflictAutofix.includes("NORTH_ATLANTIC_PROVISIONAL_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("NORTH_ATLANTIC_PROVISIONAL_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe incorporar la tanda provisional del Atlantico norte"
);
assert.ok(
  northAtlanticProvisionalCuration.includes('"Batalla de Signal Hill": "Batalla de Signal Hill (1762)"')
    && northAtlanticProvisionalCuration.includes('"Batalla de Zealand Point": "Batalla de Sjaellands Odde (1808)"')
    && northAtlanticProvisionalCuration.includes("source-backed-north-atlantic-provisional-2026-08"),
  "la tanda del Atlantico norte debe fechar, normalizar y trazar sus conflictos"
);
assert.ok(
  ["parks.canada.ca", "canada.ca", "forsvaret.dk", "marinehist.dk"].every(domain =>
    northAtlanticProvisionalCuration.includes(domain)
  ),
  "la tanda del Atlantico norte debe apoyarse en fuentes oficiales y museisticas"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Signal Hill (1762)": "Battle_of_Signal_Hill"')
    && wikipediaConflicts.includes('"Batalla de Sjaellands Odde (1808)": "Battle_of_Zealand_Point"'),
  "la tanda del Atlantico norte debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("CAMPECHE_ANTIVARI_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("CAMPECHE_ANTIVARI_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe incorporar la tanda curada de Campeche y Antivari"
);
assert.ok(
  campecheAntivariCuration.includes('"Batalla de Campeche": "Batalla naval de Campeche (1843)"')
    && campecheAntivariCuration.includes('"Batalla de Antivari": "Batalla de Antivari (1914)"')
    && campecheAntivariCuration.includes("source-backed-campeche-antivari-2026-08"),
  "la tanda Campeche-Antivari debe fechar, normalizar y trazar sus conflictos"
);
assert.ok(
  ["history.navy.mil", "semar.gob.mx", "naval-history.net", "epa.oszk.hu"].every(domain =>
    campecheAntivariCuration.includes(domain)
  ),
  "la tanda Campeche-Antivari debe apoyarse en fuentes navales y archivisticas"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla naval de Campeche (1843)": "Naval_Battle_of_Campeche"')
    && wikipediaConflicts.includes('"Batalla de Antivari (1914)": "Battle_of_Antivari"'),
  "la tanda Campeche-Antivari debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("FLINT_DOGGER_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("FLINT_DOGGER_COUNTRY_CONFLICT_EXCLUSIONS"),
  "autofix debe incorporar la tanda Flint-Dogger y sus exclusiones de pais"
);
assert.ok(
  flintDoggerCuration.includes('"Batalla de Flint Creek": "Batalla de Flint Creek (1789)"')
    && flintDoggerCuration.includes('"Batalla de Dogger Bank": "Batalla de Dogger Bank (1781)"')
    && flintDoggerCuration.includes("source-backed-flint-dogger-2026-08"),
  "la tanda Flint-Dogger debe fechar, normalizar y trazar sus conflictos"
);
assert.ok(
  ["benning.army.mil", "gahistoricnewspapers.galileo.usg.edu", "armyupress.army.mil", "history.navy.mil"].every(domain =>
    flintDoggerCuration.includes(domain)
  ),
  "la tanda Flint-Dogger debe apoyarse en fuentes militares y archivisticas"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Flint Creek (1789)": "Battle_of_Flint_Creek"')
    && wikipediaConflicts.includes('"Batalla de Dogger Bank (1781)": "Battle_of_Dogger_Bank_(1781)"'),
  "la tanda Flint-Dogger debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("DASMAN_RACHADO_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("DASMAN_RACHADO_COUNTRY_CONFLICT_EXCLUSIONS"),
  "autofix debe incorporar la tanda Dasman-Rachado y sus exclusiones de pais"
);
assert.ok(
  dasmanRachadoCuration.includes('"Batalla de Dasman Palace": "Batalla del palacio Dasman (1990)"')
    && dasmanRachadoCuration.includes('"Batalla de Cabo Rachado": "Batalla de Cabo Rachado (1606)"')
    && dasmanRachadoCuration.includes("source-backed-dasman-rachado-2026-08"),
  "la tanda Dasman-Rachado debe fechar, normalizar y trazar sus conflictos"
);
assert.ok(
  ["kuna.net.kw", "e.gov.kw", "journals.lib.washington.edu", "onlinelibrary.wiley.com"].every(domain =>
    dasmanRachadoCuration.includes(domain)
  ),
  "la tanda Dasman-Rachado debe apoyarse en fuentes institucionales y academicas"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla del palacio Dasman (1990)": "Battle_of_Dasman_Palace"')
    && wikipediaConflicts.includes('"Batalla de Cabo Rachado (1606)": "Battle_of_Cape_Rachado"'),
  "la tanda Dasman-Rachado debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("BEITANG_TEACAPAN_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("BEITANG_TEACAPAN_COUNTRY_CONFLICT_EXCLUSIONS"),
  "autofix debe incorporar la tanda Beitang-Teacapan y sus exclusiones de pais"
);
assert.ok(
  beitangTeacapanCuration.includes('"Batalla de Beitang": "Batalla de Beitang (1900)"')
    && beitangTeacapanCuration.includes('"Batalla de Boca Teacapan": "Batalla de Boca Teacapan (1870)"')
    && beitangTeacapanCuration.includes("source-backed-beitang-teacapan-2026-08"),
  "la tanda Beitang-Teacapan debe fechar, normalizar y trazar sus conflictos"
);
assert.ok(
  ["vostlit.info", "ru.wikisource.org", "bpb-us-e1.wpmucdn.com", "history.navy.mil"].every(domain =>
    beitangTeacapanCuration.includes(domain)
  ),
  "la tanda Beitang-Teacapan debe apoyarse en fuentes historicas, academicas y navales"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de Beitang (1900)": "Battle_of_Beitang"')
    && wikipediaConflicts.includes('"Batalla de Boca Teacapan (1870)": "Battle_of_Boca_Teacapan"'),
  "la tanda Beitang-Teacapan debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("OSEL_VAILELE_CONFLICT_DETAIL_FIXES")
    && conflictAutofix.includes("OSEL_VAILELE_COUNTRY_CONFLICT_EXCLUSIONS"),
  "autofix debe incorporar la tanda Osel-Vailele y sus exclusiones de pais"
);
assert.ok(
  oselVaileleCuration.includes('"Batalla de \\u00d6sel Island": "Batalla de \\u00d6sel (1719)"')
    && oselVaileleCuration.includes('"Primera batalla de Vailele": "Primera batalla de Vailele (1888)"')
    && oselVaileleCuration.includes("source-backed-osel-vailele-2026-08"),
  "la tanda Osel-Vailele debe fechar, normalizar y trazar sus conflictos"
);
assert.ok(
  ["navalmuseum.ru", "1719.se", "en.wikisource.org", "history.navy.mil", "natlib.govt.nz"].every(domain =>
    oselVaileleCuration.includes(domain)
  ),
  "la tanda Osel-Vailele debe apoyarse en fuentes navales, historicas y archivisticas"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla de \\u00d6sel (1719)": "Battle_of_\\u00d6sel_Island"')
    && wikipediaConflicts.includes('"Primera batalla de Vailele (1888)": "First_Battle_of_Vailele"'),
  "la tanda Osel-Vailele debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictAutofix.includes("MARITIME_AMERICAS_FOLLOWUP_COUNTRY_CONFLICT_ADDITIONS"),
  "autofix debe asociar paises de navegacion para la tanda maritima y americana"
);
assert.ok(
  maritimeAmericasFollowupCuration.includes('curationBatch: "source-backed-maritime-americas-followup-2026-08"')
    && maritimeAmericasFollowupCuration.includes("hierarchySources"),
  "la tanda maritima y americana debe conservar trazabilidad multiple"
);
assert.ok(
  maritimeAmericasFollowupCuration.includes('"Batalla del cabo Henry": "Batalla del cabo Henry (1781)"')
    && maritimeAmericasFollowupCuration.includes('"Primera batalla de Agua Prieta": "Primera batalla de Agua Prieta (1911)"'),
  "la tanda maritima y americana debe fechar y normalizar nombres historicos"
);
assert.ok(
  [
    "founders.archives.gov",
    "militarymaps.rct.uk",
    "centreculturelirlandais.com",
    "rmg.co.uk",
    "thegazette.co.uk",
    "history.state.gov",
    "cochisecountyhistoricalsociety.org"
  ].every(domain => maritimeAmericasFollowupCuration.includes(domain)),
  "la tanda maritima y americana debe apoyarse en fuentes archivisticas, museisticas, historicas y diplomaticas"
);
assert.ok(
  maritimeAmericasFollowupCuration.includes("no como participante directo de esta accion naval")
    && maritimeAmericasFollowupCuration.includes("no se presenta a la Republica de Irlanda actual como beligerante")
    && maritimeAmericasFollowupCuration.includes("no como un tercer bando nacional de la batalla"),
  "la tanda maritima y americana debe conservar cautelas sobre actores contemporaneos y efectos fronterizos"
);
assert.ok(
  wikipediaConflicts.includes('"Batalla del cabo Henry (1781)": "Battle_of_Cape_Henry"')
    && wikipediaConflicts.includes('"Batalla de Tory Island (1798)": "Battle_of_Tory_Island"')
    && wikipediaConflicts.includes('"Batalla del cabo Ortegal (1805)": "Battle_of_Cape_Ortegal"')
    && wikipediaConflicts.includes('"Primera batalla de Agua Prieta (1911)": "First_Battle_of_Agua_Prieta"'),
  "la tanda maritima y americana debe conservar paginas de importacion profunda"
);
assert.ok(
  conflictBatchCuration.includes("if (Array.isArray(entry.treaties)) return entry.treaties;"),
  "la curaduria debe respetar listas de tratados explicitamente vacias"
);

console.log("release-gates.test.js ok");
