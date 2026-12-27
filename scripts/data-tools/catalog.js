import { indicators } from "../../app-country-series.js";

const csv = {
  "SP.POP.TOTL": ["population.csv", "Population, total", 15e9],
  "NY.GDP.MKTP.CD": ["worldbank_gdp.csv", "GDP (current US$)", 2e14],
  "NY.GDP.PCAP.CD": ["gdp_per_capita.csv", "GDP per capita (current US$)", 1e6],
  "SP.DYN.LE00.IN": ["life_expectancy.csv", "Life expectancy at birth, total (years)", 125]
};
export const pilot = Object.entries(csv).map(([code,[file,label,reviewAbove]]) => ({
  code, file, label, reviewAbove, unit: indicators[code][3], license: "CC BY 4.0",
  url: "https://data.worldbank.org/indicator/" + code
}));
const wdi = {
  institution: "Banco Mundial", dataset: "World Development Indicators", format: "CSV", method: "descarga oficial",
  frequency: "observaciones anuales, publicación variable", status: "active",
  terms: "https://www.worldbank.org/ext/en/legal/terms-conditions/datasets",
  redistribution: "Atribuir fuente original, identificar cambios y revisar excepciones de terceros",
  limitations: "Sin bandera fiable de estimación por punto en los CSV. No comparar dólares corrientes como reales."
};
export const registry = [
  ...pilot.map(({code,file,url,unit,license,label}) => ({
    ...wdi, id: "wdi-"+code, dataset: label, url, indicators: [code], unit, license, files: [file],
    transform: "scripts/lib/country-series.js", outputs: ["data/countries/series/*.json"],
    consumers: ["app-country-series","app-series-compare","rankings","investigación","informes","aprendizaje","materiales"]
  })),
  ...[["exports","TX.VAL.MRCH.CD.WT"],["imports","TM.VAL.MRCH.CD.WT"]].map(([flow,code])=>({
    ...wdi, institution:"OMC vía Banco Mundial", id:"wto-"+flow, url:"https://data.worldbank.org/indicator/"+code,
    indicators:[code], files:["merchandise-"+flow+".csv"], unit:"current USD", acquired:"2026-12-04",
    license:"CC BY 4.0", transform:"scripts/lib/merchandise-trade.js", outputs:["data/countries/trade/*.json"],
    consumers:["comercio","comparador","materiales"], coverage:"2015–2025, mercancías por declarante"
  })),
  {id:"indec-arg-bra",institution:"INDEC",dataset:"INDEC Informa febrero 2026, 3.1.6",
    url:"https://biblioteca.indec.gob.ar/bases/minde/indec_informa_02_26.pdf#page=39",
    files:["indec-merchandise-arg-bra.json"],indicators:["exports FOB","imports CIF"],unit:"1000 current USD",
    coverage:"Argentina informa sobre Brasil, 2024–2025",status:"provisional",method:"transcripción de cuadro",
    license:"Creative Commons según aviso de la publicación",redistribution:"Atribución a INDEC. Verificar modalidad antes de ampliar.",
    limitations:"Excluye zonas francas. Hay cifras estimadas y provisionales. No invertir el declarante.",
    transform:"scripts/lib/merchandise-trade.js",outputs:["data/countries/trade/ARG-BRA.json"],consumers:["bilateral"]},
  {id:"eu-membership",institution:"Unión Europea",dataset:"Adhesiones y retiros",files:["organization-memberships.json"],
    status:"curated",coverage:"UE, incluye salida de GBR",transform:"scripts/lib/organization-memberships.js",
    outputs:["data/countries/*.json"],consumers:["relaciones","aprendizaje"],limitations:"Una membresía no demuestra alianza."},
  {id:"military",institution:null,dataset:"Personal militar local",files:["military.json"],status:"pending",
    indicators:["active","reserve"],unit:"personas",limitations:"No sumar reservas. Años y definición variables. Detalle de NZL en activeObservation."},
  {id:"prices",dataset:"Inflación local",files:["inflation.json"],status:"pending",unit:"%",limitations:"Revisar año, definición y fuente individual."},
  {id:"territories",dataset:"Perfiles y geografía",files:["countries_base.json","country_names.json","city_details.json","continents.json"],
    extra:["data/world_countries.geo.json","data/world_countries_simplified.geo.json","data/geo_aliases.json"],
    status:"curated",consumers:["mapa","buscador","fichas"],limitations:"Geometría contemporánea, no fronteras históricas."},
  {id:"politics",dataset:"Política, relaciones y religión",files:["politics.json","politics_details.json","religion.json","religion_details.json"],
    status:"curated",limitations:"Mezcla de catálogos y correcciones manuales. Revisar por sección."},
  {id:"history",dataset:"Cronologías y entidades",files:["history.json"],extra:["data/history/catalog.json"],status:"historical",
    transform:"curaduría y scripts/buildDataIndexes.js",outputs:["data/history/*.json","data/timeline_index.json"],consumers:["atlas","materiales"],
    limitations:"Fechas de distinta precisión. Ver fuentes por evento."},
  {id:"conflicts",dataset:"Conflictos históricos e insumos complementarios",files:["conflicts.json"],status:"historical",
    extra:["data/conflict_dyadic_summary.json","data/conflict_details.generated.json"],
    method:"importadores Wikipedia y suplemento diádico, más curaduría",transform:"applyConflictAutofix y reglas por caso",
    outputs:["data/conflicts_index.json","data/conflicts/details/*.json","data/countries/conflicts/*.json"],
    consumers:["atlas","radar","búsqueda"],limitations:"Identificación pendiente para Vinh y operación bajo Siria. Revisar hierarchySources."},
  {id:"symbols",dataset:"Banderas y escudos",files:[],status:"pending",format:"SVG e imágenes locales",
    transform:"selección de activo por perfil",outputs:["assets/flags/","assets/coats/"],consumers:["fichas","mapa"],
    limitations:"Licencia por activo, no deducible de la visibilidad pública."}
].map(row=>({institution:null,url:null,indicators:null,unit:null,frequency:null,reference:null,acquired:null,
  coverage:null,license:null,redistribution:"Pendiente de verificar por documento y titular",method:"catálogo local",
  format:"JSON",transform:"scripts/buildDataset.js",outputs:["data/countries/*.json"],consumers:["fichas","observatorio"],...row}));

// Only classify known aggregates. An unrecognised code never joins by name.
const aggregates = new Set(("AFE AFW ARB CEB CSS EAP EAR EAS ECA ECS EMU EUU FCS HIC HPC IBD IBT IDA IDB IDX " +
  "INX LAC LCN LDC LIC LMC LMY LTE MEA MIC MNA NAC OED OSS PRE PSS PST SAS SSA SSF SST TEA TEC TLA TMN TSA TSS UMC WLD").split(" "));
export function entity(code, profiles, historical) {
  if (historical.has(code)) return "historical";
  if (aggregates.has(code)) return "aggregate";
  if (!profiles.has(code)) return "unmapped";
  if (["CS-KM","-99"].includes(code)) return "local-disputed";
  if (["TWN","PSE","ESH","FLK"].includes(code)) return "disputed";
  if (["BMU","PRI","GUF","NCL","GRL","ATF"].includes(code)) return "territory";
  return code === "ATA" ? "non-comparable" : "iso3";
}
