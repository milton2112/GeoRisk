export const VERSION = 2;
export const MAX_BYTES = 384 * 1024;
export const LIMITS = { projects: 20, collections: 12, references: 80, comparisons: 40, notes: 80 };
export const REFERENCE_KINDS = ["country", "territory", "entity", "event", "conflict", "organization", "indicator"];
export const COMPARE_KINDS = ["statistical", "historical", "trade", "bilateral", "radar", "atlas"];
export const REPORT_SECTIONS = ["profile", "statistics", "trade", "history", "relations", "radar", "references"];
export const INDICATORS = ["SP.POP.TOTL", "NY.GDP.MKTP.CD", "NY.GDP.PCAP.CD", "SP.DYN.LE00.IN",
  "TX.VAL.MRCH.CD.WT", "TM.VAL.MRCH.CD.WT", "MERCH.BALANCE"];
const code = /^[A-Z]{3}$|^[A-Z]{2}-[A-Z]{2}$|^-99$/;
const identifier = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
const bytes = text => new TextEncoder().encode(text).byteLength;
const text = (value, max, required = false) => typeof value === "string" && value.length <= max && (!required || Boolean(value.trim()));
const strict = (value, fields) => value !== null && typeof value === "object" && !Array.isArray(value) &&
  Object.keys(value).length === fields.length && fields.every(key => Object.hasOwn(value, key));
const list = (value, max, valid) => Array.isArray(value) && value.length <= max && value.every(valid);
const unique = (value, key) => new Set(value.map(key)).size === value.length;
const id = value => typeof value === "string" && identifier.test(value);
const isCode = value => typeof value === "string" && code.test(value);
const year = value => value === null || (Number.isInteger(value) && value >= 1900 && value <= 2100);

export function validReference(value) {
  if (!strict(value, ["kind", "id", "label"]) || !REFERENCE_KINDS.includes(value.kind) || !text(value.id, 420, true) ||
    !text(value.label, 200, true) || /[\u0000-\u001f]/.test(value.id)) return false;
  if (value.kind === "country" || value.kind === "territory") return isCode(value.id);
  if (value.kind === "indicator") return /^[A-Z][A-Z0-9.]{1,40}$/.test(value.id);
  if (value.kind === "entity") return id(value.id);
  return true;
}

export function validContext(value) {
  if(value?.kind==="cartography"){
    const ref=r=>strict(r,["entity","year","map","hash"])&&id(r.entity)&&
      Number.isInteger(r.year)&&r.year!==0&&Math.abs(r.year)<=9999&&
      ((r.map===null&&r.hash===null)||(id(r.map)&&typeof r.hash==="string"&&/^[a-f0-9]{64}$/.test(r.hash)));
    return strict(value,["kind","version","edition","source","type","warning","active","a","b"])&&
      value.version===1&&typeof value.edition==="string"&&/^[a-f0-9]{40}$/.test(value.edition)&&
      value.source==="historical-basemaps"&&value.type==="approximate-outline"&&value.warning==="annual-only"&&
      ["a","b"].includes(value.active)&&ref(value.a)&&ref(value.b);
  }
  if(value?.kind==="evolution"){
    const validYear=n=>Number.isInteger(n)&&n!==0&&Math.abs(n)<=9999;
    return strict(value,["kind","version","ids","query","category","unit","start","end","target"]) &&
      value.version===1 && list(value.ids,2,id) && unique(value.ids,x=>x) &&
      text(value.query,120) && !/[\u0000-\u001f]/.test(value.query) &&
      ["","agreement","government","institution","independence","foundation","territorial","dissolution"].includes(value.category) &&
      ["year","decade","century","range"].includes(value.unit) &&
      (value.start===null ? value.end===null : validYear(value.start) &&
        (value.unit!=="century"||Math.abs(value.start)<=100) &&
        (value.unit==="range"?validYear(value.end)&&value.end>=value.start:value.end===null)) &&
      text(value.target,150) && (!value.target||/^(event|source|process|territory|link):[a-z][a-z0-9-]+$/.test(value.target));
  }
  if(value?.kind==="regional"){
    const group=g=>strict(g,["id","name","members"]) && (g.id==="custom" ?
      text(g.name,64,true) && list(g.members,183,isCode) && g.members.length>0 && unique(g.members,x=>x) :
      ["All","South","M49-005","Europe","America","Asia","Africa","Antarctica","Oceania","EU","NATO","ASEAN","MERCOSUR"].includes(g.id)
      && g.name==="" && Array.isArray(g.members) && !g.members.length);
    return strict(value,["kind","version","groups","year","base","cohort","indicators","fingerprint","sections"]) &&
      value.version===1 && list(value.groups,2,group) && value.groups.length>0 &&
      ["fixed","available","common"].includes(value.cohort) && Number.isInteger(value.base) && value.base>=1960 &&
      Number.isInteger(value.year) && value.year<=2025 && value.base<value.year &&
      list(value.indicators,8,k=>INDICATORS.includes(k)||k==="MERCH.TOTAL") && value.indicators.length>0 &&
      unique(value.indicators,x=>x) && typeof value.fingerprint==="string" && /^[a-f0-9]{64}$/.test(value.fingerprint) &&
      list(value.sections,3,k=>["distribution","relations","members"].includes(k)) && unique(value.sections,x=>x);
  }
  if(value?.kind==="analytics"){
    const allowed=[...INDICATORS,"MERCH.TOTAL"];
    return strict(value,["kind","version","codes","year","base","mode","indicators","weights"]) &&
      value.version===1 && list(value.codes,5,isCode) && value.codes.length>0 && unique(value.codes,x=>x) &&
      list(value.indicators,allowed.length,k=>allowed.includes(k)) && value.indicators.length>0 && unique(value.indicators,x=>x) &&
      Number.isInteger(value.year) && value.year>=1960 && value.year<=2025 &&
      Number.isInteger(value.base) && value.base>=1960 && value.base<=2024 &&
      ["raw","annual","delta","change","base100","percentile"].includes(value.mode) &&
      (!["delta","change","base100"].includes(value.mode)||value.base<value.year) &&
      list(value.weights,5,w=>Number.isInteger(w)&&w>=0&&w<=100) && value.weights.length===5 && value.weights.some(Boolean);
  }
  if (value?.kind === "network") {
    return strict(value, ["kind","version","codes","type","status","year"]) && value.version===1 &&
      list(value.codes,5,k=>id(k)||isCode(k)) && value.codes.length>0 && unique(value.codes,k=>k) &&
      (value.codes.length===1 || value.codes.every(isCode)) &&
      ["","membership","diplomacy","agreement","trade","border","history","conflict","regional","security","transition","shared","share"].includes(value.type) &&
      ["","member","associate","observer","candidate","invited","suspended","former","recorded","provisional","estimated","unknown"].includes(value.status) &&
      (value.year===null || (Number.isInteger(value.year) && value.year>=1000 && value.year<=9999));
  }
  if (value?.kind === "atlas") {
    const point = n => Number.isInteger(n) && n !== 0 && Math.abs(n) <= 9999;
    const period = p => strict(p, ["unit", "start", "end"]) && ["year", "decade", "century", "range"].includes(p.unit) &&
      point(p.start) && (p.unit !== "century" || Math.abs(p.start) <= 100) && (p.unit === "range" ? point(p.end) && p.start <= p.end : p.end === null);
    return strict(value, ["kind", "first", "second", "continent", "country", "category", "route", "group"]) &&
      (value.first === null ? value.second === null : period(value.first)) && (value.second === null || period(value.second)) &&
      text(value.continent, 40) && (value.country === "" || isCode(value.country)) &&
      ["", "conflict", "formation", "event"].includes(value.category) && (value.route === "" || id(value.route)) &&
      ["first", "second", "both"].includes(value.group);
  }
  if (!value || !COMPARE_KINDS.includes(value.kind) || !list(value.codes, 5, isCode) || !unique(value.codes, x => x)) return false;
  if (value.kind === "radar") {
    return strict(value, ["kind", "codes", "weights"]) && value.codes.length === 1 &&
      list(value.weights, 5, n => typeof n === "number" && Number.isFinite(n) && n >= 0) && value.weights.length === 5 &&
      value.weights.reduce((sum, n) => sum + n, 0) > 0 && Number.isFinite(value.weights.reduce((sum, n) => sum + n, 0));
  }
  if (value.kind === "bilateral") return strict(value, ["kind", "codes"]) && value.codes.length === 2;
  if (value.codes.length < 2) return false;
  if (value.kind === "statistical") return strict(value, ["kind", "codes", "benchmark"]) && ["world", "continent"].includes(value.benchmark);
  return strict(value, ["kind", "codes", "indicator", "first", "last", "base", "mode", "view"]) &&
    validReference({ kind: "indicator", id: value.indicator, label: value.indicator }) &&
    [value.first, value.last, value.base].every(year) &&
    (value.first === null || value.last === null || value.first <= value.last) &&
    ["level", "annual", "cumulative", "index", "gap"].includes(value.mode) && ["both", "chart", "table"].includes(value.view);
}

const publicPrefix = "#context=";
const publicLimit = 1500;

function validPublicContext(value, layers) {
  if (!strict(value, ["version", "layer", "selection"]) || value.version !== 1 || !layers.includes(value.layer)) return false;
  const selection = value.selection;
  if (selection === null) return true;
  if (selection?.kind === "country") return strict(selection, ["kind", "code"]) && isCode(selection.code);
  if (!validContext(selection)) return false;
  if (selection.kind === "statistical") return true;
  if (selection.kind === "atlas") return /^[A-Za-z -]{0,40}$/.test(selection.continent);
  return ["historical", "trade"].includes(selection.kind) && INDICATORS.includes(selection.indicator) &&
    (selection.kind === "trade") === INDICATORS.slice(4).includes(selection.indicator);
}

export function publicContextFragment(selection, layer, layers) {
  const value = { version: 1, layer, selection };
  if (!validPublicContext(value, layers)) return null;
  const fragment = publicPrefix + encodeURIComponent(JSON.stringify(value));
  return fragment.length <= publicLimit ? fragment : null;
}

export function decodePublicContext(fragment, layers) {
  if (typeof fragment !== "string" || !fragment.startsWith(publicPrefix) || fragment.length > publicLimit) return null;
  try {
    const value = JSON.parse(decodeURIComponent(fragment.slice(publicPrefix.length)));
    return validPublicContext(value, layers) ? value : null;
  } catch { return null; }
}

const date = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value));
const referenceKey = ref => JSON.stringify([ref.kind, ref.id]);
const nameKey = value => value.trim().normalize("NFKC").toLowerCase();
const collection = value => strict(value, ["id", "title", "references"]) && id(value.id) && text(value.title, 100, true) &&
  list(value.references, LIMITS.references, validReference) && unique(value.references, referenceKey);
const comparison = value => strict(value, ["id", "title", "context"]) && id(value.id) && text(value.title, 100, true) && validContext(value.context);
const note = value => strict(value, ["id", "body", "target"]) && id(value.id) && text(value.body, 2800, true) &&
  (value.target === null || strict(value.target, ["kind", "id"]) && (
    value.target.kind === "comparison" ? id(value.target.id) : validReference({ ...value.target, label: "ref" })
  ));

export function validReport(value) {
  return strict(value, ["title", "description", "codes", "sections", "indicators", "first", "last", "contextIds", "table", "chart"]) &&
    text(value.title, 100, true) && text(value.description, 1400) && list(value.codes, 5, isCode) && unique(value.codes, x => x) &&
    list(value.sections, REPORT_SECTIONS.length, item => REPORT_SECTIONS.includes(item)) && value.sections.length > 0 && unique(value.sections, x => x) &&
    list(value.indicators, INDICATORS.length, item => INDICATORS.includes(item)) && unique(value.indicators, x => x) &&
    Number.isInteger(value.first) && Number.isInteger(value.last) && year(value.first) && year(value.last) &&
    value.first <= value.last && value.last - value.first <= 24 && list(value.contextIds, 12, id) && unique(value.contextIds, x => x) &&
    typeof value.table === "boolean" && typeof value.chart === "boolean";
}

const report = value => strict(value, ["id", "config"]) && id(value.id) && validReport(value.config);
const projectFields = ["id", "title", "description", "created", "updated", "collections", "comparisons", "notes"];

export function validProject(value) {
  return strict(value, [...projectFields, "reports", "pins"]) &&
    id(value.id) && text(value.title, 100, true) && text(value.description, 1400) && date(value.created) && date(value.updated) &&
    list(value.collections, LIMITS.collections, collection) && unique(value.collections, x => x.id) &&
    list(value.comparisons, LIMITS.comparisons, comparison) && unique(value.comparisons, x => x.id) &&
    list(value.notes, LIMITS.notes, note) && unique(value.notes, x => x.id) &&
    value.notes.every(item => item.target?.kind !== "comparison" || value.comparisons.some(c => c.id === item.target.id)) &&
    list(value.reports, 20, report) && unique(value.reports, item => item.id) &&
    list(value.pins, 16, item => text(item, 460, true)) && unique(value.pins, item => item);
}

export { decode, strict, list, unique, text, id, isCode };

function decode(raw) {
  if (typeof raw !== "string" || raw.length > MAX_BYTES || bytes(raw) > MAX_BYTES) throw new Error("size");
  try { return JSON.parse(raw); } catch { throw new Error("json"); }
}

export function parseLibrary(raw) {
  if (raw === null) return { version: VERSION, projects: [] };
  if (raw === false) throw new Error("version");
  const value = decode(raw);
  if (!strict(value, ["version", "projects"]) || ![1, VERSION].includes(value.version)) throw new Error("version");
  if (value.version === 1 && Array.isArray(value.projects)) {
    if (value.projects.length > LIMITS.projects) throw new Error("structure");
    value.projects = value.projects.map(migrateProject);
    value.version = VERSION;
  }
  if (!list(value.projects, LIMITS.projects, validProject) || !unique(value.projects, p => p.id) ||
    !unique(value.projects, p => nameKey(p.title))) throw new Error("structure");
  return value;
}

function migrateProject(project) {
  if (!strict(project, projectFields)) throw new Error("structure");
  return { ...project, reports: [], pins: [] };
}

export function decodeProject(raw) {
  const value = decode(raw);
  if (!strict(value, ["format", "version", "project"]) || value.format !== "georisk-research" || ![1, VERSION].includes(value.version)) throw new Error("version");
  if (value.version === 1) value.project = migrateProject(value.project);
  if (!validProject(value.project)) throw new Error("structure");
  return value.project;
}

export function decodeReport(raw) {
  const value = decode(raw);
  if (!strict(value, ["format", "version", "config"]) || value.format !== "georisk-report" || value.version !== 1) throw new Error("version");
  if (!validReport(value.config)) throw new Error("structure");
  return value.config;
}

export function encodeProject(project, includeNotes = false) {
  return JSON.stringify({ format: "georisk-research", version: VERSION, project: {
    ...project, notes: includeNotes ? project.notes : []
  } });
}

export function createResearchStore(read, write) {
  return createLocalStore(read, write, parseLibrary, projects => ({ version: VERSION, projects }));
}

export function createLocalStore(read, write, parse, encode) {
  let raw = read();
  const open = () => parse(raw);
  return {
    open,
    backup: () => typeof raw === "string" && raw.length <= MAX_BYTES ? raw : null,
    save(records) {
      const next = JSON.stringify(encode(records));
      const validated = parse(next);
      if (read() !== raw) throw new Error("changed");
      if (!write(next)) throw new Error("storage");
      raw = next;
      return validated;
    }
  };
}

export function projectNameAvailable(projects, title, ignoredId) {
  return !projects.some(p => p.id !== ignoredId && nameKey(p.title) === nameKey(title));
}

export function newProject(projects, title, description = "", template) {
  if (!projectNameAvailable(projects, title)) throw new Error("name");
  const now = new Date().toISOString();
  return { collections: [], comparisons: [], notes: [], reports: [], pins: [], ...template, id: crypto.randomUUID(), title, description, created: now, updated: now };
}

export function sameReference(a, b) {
  return a.kind === b.kind && a.id === b.id;
}
