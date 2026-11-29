import fs from "node:fs/promises";
import path from "node:path";

const workerEntries = ["combineGeometry", "createGeometry", "createVerticesFromHeightmap", "transferTypedArrayTest"];
const geometryEntries = ["createGroundPolylineGeometry", "createPolygonGeometry", "createPolygonOutlineGeometry", "createPolylineGeometry"];
export const workerDirectory = "vendor/cesium/Workers";

export function useLocalCesiumWorkers(source, filename) {
  if (!/[/\\]@cesium[/\\]engine[/\\]Source[/\\]Core[/\\]TaskProcessor\.js$/.test(filename)) return source;
  const marker = "function createWorker(url) {\n  const uri = new Uri(url);";
  if (source.split(marker).length !== 2) throw new Error("Cesium worker URL setup changed; review the local worker catalogue.");
  return source.replace(marker, `const geoRiskLocalWorkers = new Set(${JSON.stringify(workerEntries)});\nfunction createWorker(url) {\n  if (geoRiskLocalWorkers.has(url)) url = new URL(\`./Workers/\${url}.js\`, import.meta.url).href;\n  const uri = new Uri(url);`);
}

export async function collectCesiumWorkers() {
  const sourceDirectory = "node_modules/@cesium/engine/Build/Workers";
  const pending = [...workerEntries, ...geometryEntries].map(name => `${name}.js`);
  const files = new Map();
  for (const name of pending) {
    if (files.has(name)) continue;
    const contents = await fs.readFile(path.join(sourceDirectory, name));
    files.set(name, contents);
    // The pinned distribution enumerates dynamic geometry factories in createGeometry.js.
    // The app uses the four explicit geometries above. Their static chunks are copied intact.
    for (const match of contents.toString("utf8").matchAll(/(?:\bfrom|\bimport)\s*"\.\/([\w.-]+\.js)"/g)) pending.push(match[1]);
  }
  const entries = [...files].sort(([left], [right]) => left < right ? -1 : 1);
  const existing = await fs.readdir(workerDirectory).catch(error => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const extras = existing.filter(name => !files.has(name));
  if (extras.length) throw new Error(`Unexpected local Cesium workers: ${extras.join(", ")}`);
  return entries.map(([name, contents]) => [`${workerDirectory}/${name}`, contents]);
}
