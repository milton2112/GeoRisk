export const VERSION = 1;
export const MAX_BYTES = 384 * 1024;
export const LIMITS = { projects: 20, collections: 12, references: 80, comparisons: 40, notes: 80 };
export const REFERENCE_KINDS = ["country", "territory", "entity", "event", "conflict", "organization", "indicator"];
export const COMPARE_KINDS = ["statistical", "historical", "trade", "bilateral", "radar"];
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

export function validProject(value) {
  return strict(value, ["id", "title", "description", "created", "updated", "collections", "comparisons", "notes"]) &&
    id(value.id) && text(value.title, 100, true) && text(value.description, 1400) && date(value.created) && date(value.updated) &&
    list(value.collections, LIMITS.collections, collection) && unique(value.collections, x => x.id) &&
    list(value.comparisons, LIMITS.comparisons, comparison) && unique(value.comparisons, x => x.id) &&
    list(value.notes, LIMITS.notes, note) && unique(value.notes, x => x.id) &&
    value.notes.every(item => item.target?.kind !== "comparison" || value.comparisons.some(c => c.id === item.target.id));
}

function decode(raw) {
  if (typeof raw !== "string" || raw.length > MAX_BYTES || bytes(raw) > MAX_BYTES) throw new Error("size");
  try { return JSON.parse(raw); } catch { throw new Error("json"); }
}

export function parseLibrary(raw) {
  if (raw === null) return { version: VERSION, projects: [] };
  if (raw === false) throw new Error("version");
  const value = decode(raw);
  if (!strict(value, ["version", "projects"]) || value.version !== VERSION) throw new Error("version");
  if (!list(value.projects, LIMITS.projects, validProject) || !unique(value.projects, p => p.id) ||
    !unique(value.projects, p => nameKey(p.title))) throw new Error("structure");
  return value;
}

export function decodeProject(raw) {
  const value = decode(raw);
  if (!strict(value, ["format", "version", "project"]) || value.format !== "georisk-research" || value.version !== VERSION) throw new Error("version");
  if (!validProject(value.project)) throw new Error("structure");
  return value.project;
}

export function encodeProject(project, includeNotes = false) {
  return JSON.stringify({ format: "georisk-research", version: VERSION, project: {
    ...project, notes: includeNotes ? project.notes : []
  } });
}

export function createResearchStore(read, write) {
  let raw = read();
  const open = () => parseLibrary(raw);
  return {
    open,
    backup: () => typeof raw === "string" && raw.length <= MAX_BYTES ? raw : null,
    save(projects) {
      const next = JSON.stringify({ version: VERSION, projects });
      const validated = parseLibrary(next);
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
  return { collections: [], comparisons: [], notes: [], ...template, id: crypto.randomUUID(), title, description, created: now, updated: now };
}

export function sameReference(a, b) {
  return a.kind === b.kind && a.id === b.id;
}
