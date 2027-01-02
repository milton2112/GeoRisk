import { mkdir, readFile, writeFile, lstat } from "node:fs/promises";
import { bounded, digest, check } from "./inspect.js";
import { inspectGeometry } from "../../app-history-geometry.js";

const root="data/history/maps",cache=".cache/historical-basemaps";
const edition="2bc211ee968eef5706857a171e68c199ae47c80f";
const hashes={
  1930:"2d7f5a8064427c49d5da04b0d6854b2f754fdb4bb2a55a3057cd387ca1e2dd95",
  1960:"c8f5ce1a919833f447e288e6275d7e772557d8b4e8478aa6cfa35b1a04f95d4d",
  1994:"634c584371c1aac23e1e2fea57c4ec4ec61180a3a3667e3a57f95448cf88b16b"
};
const cases=[
  [1930,78,"Czechoslovakia","Checoslovaquia","czechoslovakia"],
  [1960,133,"Czechoslovakia","Checoslovaquia","czechoslovakia"],
  [1994,123,"Czech Republic","República Checa","czechoslovakia"],
  [1994,63,"Slovakia","Eslovaquia","czechoslovakia"],
  [1994,43,"Namibia","Namibia","untag"]
];
const mode=process.argv[2]||"--verify";
check(["--acquire","--build","--verify","--replay"].includes(mode),"mode");
const upstream="https://raw.githubusercontent.com/aourednik/historical-basemaps/"+edition+"/";
const max=5242880;
async function original(year){
  const name="world_"+year+".geojson",path=cache+"/"+name;
  if(mode==="--acquire"){
    const response=await fetch(upstream+"geojson/"+name,{redirect:"error",signal:AbortSignal.timeout(30000)});
    check(response.ok&&!response.headers.has("set-cookie"),"source");
    const chunks=[];
    let total=0;
    for await(const b of response.body){check((total+=b.length)<=max,"size");chunks.push(b);}
    const raw=Buffer.concat(chunks);
    check(digest(raw)===hashes[year],"download");
    await mkdir(cache,{recursive:true});
    await writeFile(path,raw,{flag:"wx"});
  }
  const stat=await lstat(path);
  check(stat.isFile()&&stat.size<=max,"input");
  const raw=await readFile(path);
  check(digest(raw)===hashes[year],"input hash");
  const doc=JSON.parse(raw);
  check(doc.crs?.properties.name==="urn:ogc:def:crs:OGC:1.3:CRS84"&&doc.type==="FeatureCollection","CRS84");
  return doc.features;
}
const license=digest(await bounded(root+"/LICENSE.txt"));
check(license==="8ceb4b9ee5adedde47b31e975c1d90c73ad27b6b165a1dcd80c7c545eb65b903","license");
const index={version:1,source:"Historical Basemaps · A. Ourednik",edition,license:"GPL-3.0",crs:"CRS84",
  resolution:"continental",lod:"native",precision:"year",type:"approximate-outline",records:[]};
const inputs=new Map();
async function emit(id,doc){
  const raw=Buffer.from(JSON.stringify(doc)+"\n"),file=root+"/"+id+".json";
  check(raw.length<=65536,"oversize");
  if(mode==="--build")await writeFile(file,raw);
  else check(raw.equals(await bounded(file)),file);
  return {bytes:raw.length,hash:digest(raw)};
}
for(const [year,position,en,es,context] of cases){
  const subject=en.toLowerCase().replaceAll(" ","-"),id="hb-"+subject+"-"+year;
  let geometry;
  if(mode==="--verify")geometry=JSON.parse(await bounded(root+"/"+id+".json")).geometry;
  else{
    if(!inputs.has(year))inputs.set(year,await original(year));
    const f=inputs.get(year)[position];
    check(f.properties.NAME===en&&f.properties.SUBJECTO===en&&f.properties.BORDERPRECISION===3,"subject");
    geometry=f.geometry;
  }
  const shape=inspectGeometry(geometry,mode!=="--verify");
  const properties={subject,year,source:index.source,url:upstream+"geojson/world_"+year+".geojson",position,
    sha256:hashes[year],license:index.license,terms:"LICENSE.txt",changes:"GeoRisk 2027-01-02 UTC: feature extraction, metadata replacement, ring winding normalized. Approximate annual snapshot."};
  const size=await emit(id,{type:"Feature",id,properties,geometry});
  index.records.push({id,subject,year,context,en,es,position,raw:hashes[year],...shape,...size});
}
console.log(JSON.stringify({node:process.version,license,inputs:hashes,records:index.records,index:await emit("index",index)}));
