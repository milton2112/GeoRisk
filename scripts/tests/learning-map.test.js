import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { createLocalSmokeServer } from "../localSmokeServer.js";
import { launchProjectBrowser } from "../lib/browser-launch.js";

const browser=await launchProjectBrowser(chromium);
const server=createLocalSmokeServer();
await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
try {
  const page=await browser.newPage({viewport:{width:1440,height:920},reducedMotion:"reduce"});
  await page.addInitScript(()=>{
    localStorage.setItem("geo-risk-intro-seen","true");
    Object.defineProperty(navigator,"connection",{value:{saveData:true},configurable:true});
  });
  await page.goto("http://127.0.0.1:"+server.address().port+"/");
  await page.waitForFunction(()=>typeof viewer!=="undefined" && viewer && countryLayers.has("ARG") &&
    !document.body.classList.contains("globe-loading"),undefined,{timeout:45000});
  await page.locator("#workspace-tools-label").press("Enter");
  await page.locator('[data-workspace="learning"]').press("Enter");
  await page.locator('#learning [name="level"]').selectOption("2");
  await page.locator('[data-learn="area:geo"]').click();
  await page.locator('[data-learn="start"]').click();
  await page.locator('[data-learn="pick"]').click();
  await page.locator("#learning-pick").press("Escape");
  await page.locator('[data-learn="pick"]').click();
  await page.evaluate(()=>{
    viewer.camera.setView({destination:countryLayers.get("ARG").getBounds()});
    viewer.scene.requestRender();
  });
  const point = await page.waitForFunction(()=>{
    const position=viewer.scene.cartesianToCanvasCoordinates(Cesium.Cartesian3.fromDegrees(-64,-35));
    if (!position || getPickedCountryEntityAt(position)?.countryCode!=="ARG") return false;
    const bounds=viewer.scene.canvas.getBoundingClientRect();
    return {x:bounds.left+position.x,y:bounds.top+position.y};
  },undefined,{timeout:8000});
  const {x,y}=await point.jsonValue();
  await page.mouse.click(x,y);
  await expect(page.locator("#learning section")).toContainText("Correcto");
  assert.equal(await page.locator("#learning-pick").count(),0);
  console.log("Map pick ARG, cancel and return OK");
} finally {
  await browser.close();
  server.close();
}
