import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { expect } from "@playwright/test";

export async function verifyResearchWorkspace(page, { mobile, waitReady }) {
  const openButton = page.locator("#open-research-button");
  const close = () => page.locator("#product-modal-close").click();
  const root = page.locator("#research-workspace");
  const form = name => root.getByRole("form", { name, exact: true });
  const submit = area => area.locator('button[type="submit"]').click();
  const comparison = page.locator("#series-comparison");
  const status = root.locator("[data-research-status]");
  const library = () => page.evaluate(() => JSON.parse(localStorage.getItem("geo-risk-research")));
  const open = async () => {
    if (!await openButton.isVisible()) await page.locator(mobile ? "#toggle-tools-panel" : "#map-toolbar > summary").click();
    await openButton.click();
    await root.locator('select[name="project"]').waitFor();
  };
  const coldStart = performance.now();
  await open();
  const coldOpenMs = Math.round(performance.now() - coldStart);
  const create = form("Crear investigación");
  await create.locator('input[name="title"]').fill("Mercosur de prueba");
  await submit(create);
  const collection = form("Nueva colección");
  await collection.locator('input[name="title"]').fill("Cono Sur");
  await submit(collection);
  const add = form("Agregar referencia");
  for (const code of ["ARG", "BRA", "CHL"]) {
    await add.locator("select").selectOption(code);
    await submit(add);
  }

  for (const [trigger, indicator, title] of [
    ["series", "SP.POP.TOTL", "Población histórica"],
    ["series", "NY.GDP.MKTP.CD", "PBI histórico"],
    ["trade", "MERCH.BALANCE", "Saldo comercial"]
  ]) {
    await submit(form("Comparar selección"));
    await page.locator(`[data-open-${trigger}-comparison]`).click();
    await comparison.locator('select[name="indicator"]').selectOption(indicator);
    await comparison.locator('select[name="view"]').selectOption("table");
    await comparison.locator("[data-series-save-research]").click();
    const save = form("Guardar configuración");
    await save.locator('input[name="title"]').fill(title);
    await submit(save);
  }

  const note = form("Nueva nota");
  await note.locator("textarea").fill("<em>Nota propia</em>");
  await note.locator("select").selectOption({ label: "PBI histórico" });
  await submit(note);
  assert.equal(await root.getByText("<em>Nota propia</em>", { exact: true }).count(), 1);
  assert.equal(await root.locator("em").count(), 0);
  const saved = await library();
  assert.deepEqual(saved.projects[0].collections[0].references.map(reference => reference.id), ["ARG", "BRA", "CHL"]);
  assert.equal(saved.projects[0].notes[0].target.id, saved.projects[0].comparisons[1].id);
  assert.ok(saved.projects[0].comparisons.every(item => item.context.view === "table" && item.context.codes.join() === "ARG,BRA,CHL"));

  await page.reload();
  await waitReady();
  const reopenStart = performance.now();
  await open();
  const reopenMs = Math.round(performance.now() - reopenStart);
  const restoreStart = performance.now();
  await root.getByRole("button", { name: "PBI histórico", exact: true }).click();
  assert.equal(await comparison.locator('select[name="indicator"]').inputValue(), "NY.GDP.MKTP.CD");
  assert.equal(await comparison.locator('select[name="view"]').inputValue(), "table");
  await comparison.locator("tbody tr").first().waitFor();
  const restoreMs = Math.round(performance.now() - restoreStart);
  await close();
  await root.waitFor({ state: "detached" });
  await open();
  await root.getByRole("button", { name: "Saldo comercial", exact: true }).click();
  assert.equal(await comparison.locator('select[name="indicator"]').inputValue(), "MERCH.BALANCE");
  await close();
  await open();

  async function download() {
    const [file] = await Promise.all([page.waitForEvent("download"), root.locator('[data-research-action="export"]').click()]);
    return JSON.parse(await fs.readFile(await file.path(), "utf8"));
  }
  assert.deepEqual((await download()).project.notes, []);
  await root.getByLabel("Incluir notas privadas en el archivo").check();
  const exported = await download();
  assert.deepEqual(exported.project, saved.projects[0]);

  const upload = text => root.getByLabel("Archivo de investigación JSON").setInputFiles({
    name: "investigacion.json", mimeType: "application/json", buffer: Buffer.from(text)
  });
  await upload("{");
  await expect(status).toHaveText(/no contiene JSON válido/);
  assert.deepEqual(await library(), saved);
  exported.project.collections[0].references.push({ kind: "country", id: "ZZZ", label: "Referencia retirada" });
  await upload(JSON.stringify(exported));
  const importPreview = form("Crear desde JSON");
  await importPreview.waitFor();
  assert.deepEqual(await library(), saved);
  await submit(importPreview);
  await root.getByRole("button", { name: "Referencia retirada", exact: true }).click();
  await expect(status).toHaveText(/ya no está disponible/);
  assert.equal((await library()).projects.length, 2);

  const edited = form("Editar investigación");
  await page.evaluate(() => {
    window.originalResearchSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === "geo-risk-research") throw new DOMException("Quota", "QuotaExceededError");
      return window.originalResearchSetItem.call(this, key, value);
    };
  });
  await edited.locator('input[name="title"]').fill("Edición sin cuota");
  try {
    await submit(edited);
    await expect(status).toHaveText(/No se pudo guardar/);
    assert.equal(await edited.locator('input[name="title"]').inputValue(), "Edición sin cuota");
    assert.equal((await library()).projects[1].title, "Mercosur de prueba (importada)");
  } finally {
    await page.evaluate(() => { Storage.prototype.setItem = window.originalResearchSetItem; });
  }
  await root.getByText("Duplicar o eliminar").click();
  const remove = root.locator('[data-research-action="delete"]');
  page.once("dialog", dialog => dialog.dismiss());
  await remove.click();
  assert.equal((await library()).projects.length, 2);
  page.once("dialog", dialog => dialog.accept());
  await remove.click();
  assert.deepEqual(await library(), saved);
  await root.locator('select[name="project"]').selectOption(saved.projects[0].id);
  await root.getByText("Duplicar o eliminar").click();
  await submit(form("Duplicar investigación"));
  const copied = (await library()).projects[1];
  assert.notEqual(copied.id, saved.projects[0].id);
  assert.deepEqual(copied.collections, saved.projects[0].collections);
  await edited.locator('input[name="title"]').fill("Mercosur, copia editada");
  await submit(edited);
  assert.equal((await library()).projects[1].title, "Mercosur, copia editada");
  await root.getByText("Duplicar o eliminar").click();
  page.once("dialog", dialog => dialog.accept());
  await remove.click();
  assert.deepEqual(await library(), saved);
  await close();
  await root.waitFor({ state: "detached" });

  await page.evaluate(async () => renderRiskRadarPanel({ country: await loadCountryDetail("BRA"), current: () => true }));
  const scenario = page.locator("[data-radar-scenario]");
  await scenario.locator("summary").click();
  const editedWeight = scenario.locator('input[type="number"]').nth(1);
  await editedWeight.fill("7");
  await scenario.locator("[data-save-research-radar]").click();
  const saveRadar = form("Guardar configuración");
  await saveRadar.locator('input[name="title"]').fill("Radar Brasil");
  await submit(saveRadar);
  await root.getByRole("button", { name: "Radar Brasil", exact: true }).click();
  await expect(editedWeight).toHaveValue("7");
  assert.equal(await scenario.evaluate(details => details.open), true);
  await close();
  await root.waitFor({ state: "detached" });
  const atlasButton = page.locator("#open-history-atlas-button");
  if (!await atlasButton.isVisible()) await page.locator(mobile ? "#toggle-tools-panel" : "#map-toolbar > summary").click();
  await atlasButton.click();
  const atlas = page.locator("#history-atlas");
  await atlas.locator('[name="unit"]').selectOption("decade");
  await atlas.locator('[name="period"]').fill("1810");
  await atlas.locator('[name="route"]').selectOption("argentine-independence");
  await atlas.getByRole("button", { name: "Aplicar filtros" }).click();
  await atlas.locator("[data-atlas-save-filters]").click();
  const saveAtlas = form("Guardar configuración");
  await saveAtlas.locator('input[name="title"]').fill("Atlas del Río de la Plata");
  await submit(saveAtlas);
  const dashboard = root.locator("details").filter({ has: page.getByText("Panel personalizado", { exact: true }) });
  await dashboard.locator("summary").click();
  await dashboard.getByLabel("Atajo").selectOption({ label: "Atlas del Río de la Plata" });
  await dashboard.getByRole("button", { name: "Fijar", exact: true }).click();
  await expect(dashboard).toHaveAttribute("open", "");
  await dashboard.getByRole("button", { name: "Atlas del Río de la Plata", exact: true }).click();
  await expect(atlas.locator('[name="unit"]')).toHaveValue("decade");
  await expect(atlas.locator('[name="route"]')).toHaveValue("argentine-independence");
  await close();
  await open();
  await root.getByRole("button", { name: "Crear informe", exact: true }).click();
  const report = page.locator("#research-report");
  await report.getByLabel("Título del informe").fill("Economía del Mercosur");
  await report.getByLabel("Año inicial").fill("2020");
  await report.getByLabel("Año final").fill("2023");
  const started = performance.now();
  await report.getByRole("button", { name: "Previsualizar informe" }).click();
  const preview = report.locator(".research-report-preview");
  await expect(preview.getByRole("heading", { name: "Economía del Mercosur" })).toBeVisible({ timeout: 45000 });
  const reportPreviewMs = Math.round(performance.now() - started);
  await expect(preview.getByRole("heading", { name: /PBI nominal/ }).last()).toBeVisible();
  assert.ok(await preview.locator("table").count() >= 4);
  assert.ok(!(await preview.textContent()).includes("Nota propia"));
  const [csv] = await Promise.all([page.waitForEvent("download"), report.getByRole("button", { name: "Exportar datos CSV" }).click()]);
  const contents = await fs.readFile(await csv.path(), "utf8");
  assert.match(contents, /"ARG","NY\.GDP\.MKTP\.CD",2020,[\d.]+/);
  const gdp = Number(contents.match(/"ARG","NY\.GDP\.MKTP\.CD",2020,([\d.]+)/)[1]);
  const gdpHeading = preview.getByRole("heading", { name: /PBI nominal/ }).last();
  const gdpTable = gdpHeading.locator("xpath=following-sibling::div[1]");
  await expect(gdpTable.getByRole("cell", { name: new Intl.NumberFormat("es", { maximumFractionDigits: 8 }).format(gdp), exact: true }).first()).toBeVisible();
  assert.ok(!contents.includes("Nota propia"));
  await page.emulateMedia({ media: "print" });
  await expect(report.getByRole("button", { name: "Exportar datos CSV" })).toBeHidden();
  await expect(preview).toBeVisible();
  const pdfStart = performance.now();
  const pdf = await page.pdf({ preferCSSPageSize: true, tagged: true });
  const reportPdfMs = Math.round(performance.now() - pdfStart);
  assert.ok(pdf.length > 10000 && pdf.length < 2_000_000 && pdf.subarray(0, 4).toString() === "%PDF");
  await fs.mkdir("tmp", { recursive: true });
  await fs.writeFile(`tmp/research-report-${mobile ? "mobile" : "desktop"}.pdf`, pdf);
  await page.emulateMedia({ media: "screen" });
  await report.getByLabel("Incluir notas privadas en esta generación").check();
  await report.getByRole("button", { name: "Previsualizar informe" }).click();
  await expect(preview.getByText("<em>Nota propia</em>", { exact: true })).toBeVisible();
  assert.equal(await preview.locator("em").count(), 0);
  await expect(report.getByLabel("Incluir notas privadas en esta generación")).not.toBeChecked();
  await report.getByRole("button", { name: "Previsualizar informe" }).click();
  await expect(preview).toBeVisible();
  await expect(preview.getByText("<em>Nota propia</em>", { exact: true })).toHaveCount(0);
  await report.getByRole("button", { name: "Guardar configuración del informe" }).click();
  await expect(report.getByRole("status")).toHaveText(/Configuración guardada/);
  await page.reload();
  await waitReady();
  await open();
  await root.getByRole("button", { name: "Economía del Mercosur", exact: true }).click();
  await expect(report.getByLabel("Año inicial")).toHaveValue("2020");
  await expect(report.getByLabel("Incluir notas privadas en esta generación")).not.toBeChecked();
  await page.evaluate(() => {
    const original = window.fetch;
    window.researchRequest = { held: 0, aborted: 0, restore: () => { window.fetch = original; } };
    window.fetch = (input, options) => {
      if (!String(input).includes("/countries/series/")) return original(input, options);
      window.researchRequest.held++;
      return new Promise((_, reject) => options.signal.addEventListener("abort", () => {
        window.researchRequest.aborted++;
        reject(options.signal.reason);
      }, { once: true }));
    };
  });
  await report.getByRole("button", { name: "Previsualizar informe" }).click();
  await page.waitForFunction(() => window.researchRequest.held === 3);
  await close();
  await report.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => window.researchRequest.aborted), 3);
  await page.evaluate(() => window.researchRequest.restore());
  console.log("research report " + JSON.stringify({ mobile, reportPreviewMs, reportPdfMs, pdfBytes: pdf.length, csvBytes: contents.length }));
  console.log("research workspace " + JSON.stringify({ mobile, coldOpenMs, reopenMs, restoreMs }));
}

export async function verifyResearchOffline(browser, url, waitReady) {
  const context = await browser.newContext({ reducedMotion: "reduce", serviceWorkers: "allow" });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("geo-risk-intro-seen", "true"));
  const button = page.locator("#open-research-button");
  const fallback = page.getByRole("button", { name: "Investigación sin mapa", exact: true });
  const root = page.locator("#research-workspace");
  const report = page.locator("#research-report");
  const open = async () => {
    if (await fallback.isVisible()) await fallback.click();
    else {
      if (!await button.isVisible()) await page.locator("#map-toolbar > summary").click();
      await button.click();
    }
    await root.locator('select[name="project"]').waitFor();
  };
  try {
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await waitReady(page);
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
    await page.waitForFunction(async () => {
      const version = window.GeoRiskAppVersion;
      return (await Promise.all(["app-text.js", "app-ui-polish.js"].map(name =>
        caches.match(new URL(`${name}?v=${version}`, location.href))))).every(Boolean);
    });
    assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), true);
    assert.equal(await page.evaluate(() => performance.getEntriesByType("resource").some(entry => entry.name.includes("app-research-"))), false);
    await open();
    await root.locator('input[name="title"]').fill("Investigación disponible offline");
    await root.getByRole("button", { name: "Crear investigación", exact: true }).click();
    await page.waitForFunction(async () => {
      const ui = performance.getEntriesByType("resource").find(entry => entry.name.includes("app-research-ui.js"));
      return ui && await caches.match(ui.name) && await caches.match(new URL("app-research-store.js", location.href));
    });
    const verifyReport = new URL(url).pathname.startsWith("/GeoRisk/");
    const checkReportValues = async () => {
      await report.getByRole("button", { name: "Previsualizar informe" }).click();
      const preview = report.locator(".research-report-preview");
      await expect(preview).toBeVisible({ timeout: 45000 });
      await expect(preview.locator("table tbody td").last()).not.toHaveText("Sin dato");
    };
    if (verifyReport) {
      await root.getByRole("button", { name: "Crear informe", exact: true }).click();
      await report.getByLabel("Título del informe").fill("Informe consultado sin conexión");
      await report.getByLabel("Países o territorios (hasta cinco)").selectOption(["ARG", "BRA"]);
      await report.getByRole("listbox", { name: "Indicadores", exact: true }).selectOption(["SP.POP.TOTL"]);
      await report.getByLabel("Secciones en orden").selectOption(["statistics"]);
      await report.getByLabel("Año inicial").fill("2024");
      await report.getByLabel("Año final").fill("2024");
      await checkReportValues();
      await report.getByRole("button", { name: "Guardar configuración del informe" }).click();
    }
    await context.setOffline(true);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => document.querySelector('#fatal-error-banner [data-save-research]') ||
      !document.body.classList.contains("globe-loading"));
    await open();
    assert.equal(await root.getByRole("textbox", { name: "Título", exact: true }).inputValue(), "Investigación disponible offline");
    if (verifyReport) {
      await root.getByRole("button", { name: "Informe consultado sin conexión", exact: true }).click();
      await checkReportValues();
    }
    await page.keyboard.press("Escape");
    await root.waitFor({ state: "detached" });
    await report.waitFor({ state: "detached" });
    console.log(`research offline: ${new URL(url).pathname} ok`);
  } finally {
    await context.close();
  }
}
