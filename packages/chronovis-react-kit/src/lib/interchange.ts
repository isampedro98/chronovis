import type { TimelineCategory, TimelineEvent, TimelineGroup, TimelinePeriod, TimelineSource } from "../types/timeline";
import { validateTimelineDataset, type TimelineValidationIssue } from "./validation";
import { intersectsPeriodRange } from "./periods";

export interface EditableTimelineDataset {
  groups: TimelineGroup[];
  categories: TimelineCategory[];
  periods: TimelinePeriod[];
  events: TimelineEvent[];
  sources?: TimelineSource[];
}
export type DatasetImportResult = { ok: true; dataset: EditableTimelineDataset } | { ok: false; issues: TimelineValidationIssue[] };
export const MAX_DATASET_CHARS = 3_000_000;
const MAX_RECORDS = 20_000;
type FieldType = "string" | "strings" | "boolean" | "number" | "eventType" | "placement";
type Schema = Record<string, readonly [FieldType, boolean]>;
const required = (type: FieldType = "string") => [type, true] as const;
const optional = (type: FieldType = "string") => [type, false] as const;
const schemas = {
  group: { id: required(), content: required(), className: optional(), order: optional("number") },
  category: { id: required(), label: required(), track: required(), color: required(), textColor: required() },
  period: { id: required(), title: required(), rangeStart: required(), rangeEnd: required(), description: optional(), contextNote: optional() },
  event: { id: required(), title: required(), group: required(), category: required(), type: required("eventType"), start: required(), end: optional(), summary: required(), relatedEventIds: required("strings"), sourceIds: optional("strings"), shortTitle: optional(), labelPlacement: optional("placement"), renderAsContextBand: optional("boolean"), isOngoing: optional("boolean") },
  source: { id: required(), title: required(), publisher: required(), url: required(), fullTitle: optional(), kind: optional() }
} satisfies Record<string, Schema>;
type RecordKind = keyof typeof schemas;
const collectionNames = { group: "groups", category: "categories", period: "periods", event: "events", source: "sources" } as const;
const kinds = Object.keys(schemas) as RecordKind[];
const csvFields = ["record", ...new Set(kinds.flatMap(kind => Object.keys(schemas[kind])))];
const plainObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const issue = (path: string, message: string, code = "invalid-data"): TimelineValidationIssue => ({ path, message, code });
const failure = (path: string, message: string): DatasetImportResult => ({ ok: false, issues: [issue(path, message)] });
const isKind = (value: string): value is RecordKind => Object.hasOwn(schemas, value);

function validField(value: unknown, kind: FieldType): boolean {
  switch (kind) {
    case "string": return typeof value === "string";
    case "strings": return Array.isArray(value) && value.every(item => typeof item === "string");
    case "boolean": return typeof value === "boolean";
    case "number": return typeof value === "number" && Number.isFinite(value);
    case "eventType": return value === "point" || value === "range";
    case "placement": return value === "external";
  }
}

/** Strict structural + semantic validation of untrusted data, without executing it. */
export function parseTimelineDataset(value: unknown): DatasetImportResult {
  if (!plainObject(value)) return failure("$", "Expected an object with groups, categories, periods, events and optional sources.");
  const issues: TimelineValidationIssue[] = [];
  const output: Record<string, unknown[]> = {};
  for (const key of Object.keys(value)) {
    if (!Object.values(collectionNames).includes(key as typeof collectionNames[RecordKind])) issues.push(issue(key, "Unknown dataset field."));
  }
  for (const kind of kinds) {
    const name = collectionNames[kind], records = value[name];
    if (records === undefined && kind === "source") continue;
    if (!Array.isArray(records)) { issues.push(issue(name, "Expected an array.")); continue; }
    if (records.length > MAX_RECORDS) return failure(name, "Too many records (maximum 20,000 per collection).");
    const schema: Schema = schemas[kind];
    output[name] = records.map((record, index) => {
      const path = `${name}[${index}]`;
      if (!plainObject(record)) { issues.push(issue(path, "Expected an object.")); return {}; }
      const clean: Record<string, unknown> = {};
      for (const field of Object.keys(record)) {
        if (!Object.hasOwn(schema, field)) issues.push(issue(`${path}.${field}`, "Unknown field."));
      }
      for (const [field, [type, mandatory]] of Object.entries(schema)) {
        const val = record[field];
        if (val === undefined && !mandatory) continue;
        if (!validField(val, type)) { issues.push(issue(`${path}.${field}`, `Expected ${type}.`)); continue; }
        clean[field] = val;
      }
      if (typeof clean.id === "string" && (!clean.id.trim() || clean.id === "__proto__")) issues.push(issue(path + ".id", "Invalid ID."));
      if (kind === "source" && typeof clean.url === "string") {
        try { if (!["http:", "https:"].includes(new URL(clean.url).protocol)) throw new Error(); }
        catch { issues.push(issue(path + ".url", "Expected an absolute HTTP or HTTPS URL.")); }
      }
      return clean;
    });
  }
  if (issues.length) return { ok: false, issues: issues.slice(0, 100) };
  const dataset = output as unknown as EditableTimelineDataset;
  if (dataset.events.length && !dataset.periods.length) return failure("periods", "At least one period is required when events exist.");
  issues.push(...validateTimelineDataset({ ...dataset, sources: dataset.sources ?? [] }));
  if (!issues.length) {
    for (const [index, event] of dataset.events.entries()) {
      if (!dataset.periods.some(period => intersectsPeriodRange(event.start, event.end, period.rangeStart, period.rangeEnd))) {
        issues.push(issue(`events[${index}]`, "Event does not intersect any period."));
      }
    }
  }
  return issues.length ? { ok: false, issues: issues.slice(0, 100) } : { ok: true, dataset };
}

export function importTimelineJson(text: string): DatasetImportResult {
  if (text.length > MAX_DATASET_CHARS) return failure("$", "File exceeds the 3 million character limit.");
  try { return parseTimelineDataset(JSON.parse(text.replace(/^\uFEFF/, ""))); }
  catch { return failure("$", "Invalid JSON syntax."); }
}
export function exportTimelineJson(dataset: EditableTimelineDataset): string {
  return JSON.stringify(dataset, null, 2) + "\n";
}

/** A strict CSV parser with quoted fields, escaped quotes and multiline records. */
function csvRows(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, "");
  const header = text.split(/\r?\n/, 1)[0];
  const delimiter = header.includes(";") && !header.includes(",") ? ";" : ",";
  const result: string[][] = [];
  let row: string[] = [], field = "", quoted = false, closed = false;
  const push = () => { row.push(field); field = ""; closed = false; };
  const finish = () => { push(); if (row.some(cell => cell !== "")) result.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; }
        else { quoted = false; closed = true; }
      } else field += char;
    } else if (char === delimiter) push();
    else if (char === "\r" || char === "\n") { if (char === "\r" && text[i + 1] === "\n") i++; finish(); }
    else if (char === '"' && field === "" && !closed) quoted = true;
    else if (closed || char === '"') throw new Error("Unexpected character after a quoted field.");
    else field += char;
  }
  if (quoted) throw new Error("Unclosed quoted field.");
  if (field || row.length || closed) finish();
  return result;
}

// Prefix spreadsheet formula-like fields; the canonical importer reverses only our escape.
const formulaLike = (value: string) => /^[\s]*[=+\-@]|^[\t\r\n]/.test(value);
const escapeCell = (value: string) => formulaLike(value) || value.startsWith("'") ? "'" + value : value;
const unescapeCell = (value: string) => value.startsWith("'") && (formulaLike(value.slice(1)) || value[1] === "'") ? value.slice(1) : value;
const quote = (value: string) => '"' + value.replaceAll('"', '""') + '"';

/** Complete canonical format: one row per record, retaining metadata and cross-references. */
export function exportTimelineCsv(dataset: EditableTimelineDataset): string {
  const rows = [csvFields.join(",")];
  for (const kind of kinds) {
    for (const record of dataset[collectionNames[kind]] ?? []) {
      const values = record as unknown as Record<string, unknown>;
      rows.push(csvFields.map(field => {
        const value = field === "record" ? kind : values[field];
        return quote(value === undefined ? "" : escapeCell(typeof value === "string" ? value : JSON.stringify(value)));
      }).join(","));
    }
  }
  return rows.join("\r\n") + "\r\n";
}

function convertField(raw: string, type: FieldType): unknown {
  if (type === "strings") return JSON.parse(raw);
  if (type === "number") return Number(raw);
  if (type === "boolean") return raw === "true" ? true : raw === "false" ? false : raw;
  return raw;
}

const colors = ["#215d63", "#a35d23", "#315c73", "#8254a3", "#167c4d", "#b13c51"];
function inferMetadata(events: TimelineEvent[]): Pick<EditableTimelineDataset, "groups" | "categories" | "periods"> {
  const groups = new Map<string, TimelineGroup>(), categories = new Map<string, TimelineCategory>();
  let minimum = Infinity, maximum = -Infinity;
  for (const event of events) {
    if (!groups.has(event.group)) groups.set(event.group, { id: event.group, content: event.group, order: groups.size });
    if (!categories.has(event.category)) categories.set(event.category, { id: event.category, label: event.category, track: event.group, color: colors[categories.size % colors.length], textColor: "#ffffff" });
    for (const date of [event.start, event.end]) {
      if (!date) continue;
      const stamp = Date.parse(date);
      if (Number.isFinite(stamp)) { minimum = Math.min(minimum, stamp); maximum = Math.max(maximum, stamp); }
    }
  }
  const day = 86400000;
  if (!Number.isFinite(minimum)) minimum = maximum = Date.parse("2000-01-01");
  if (maximum === minimum) {
    if (maximum < Date.parse("9999-12-31")) maximum += day;
    else minimum -= day;
  }
  const iso = (date: number) => new Date(date).toISOString().slice(0, 10);
  return { groups: [...groups.values()], categories: [...categories.values()], periods: events.length ? [{ id: "imported", title: "Imported timeline", rangeStart: iso(minimum), rangeEnd: iso(maximum) }] : [] };
}

/** Import canonical CSV or a simple event table (id,title,start required). */
export function importTimelineCsv(text: string): DatasetImportResult {
  if (text.length > MAX_DATASET_CHARS) return failure("$", "File exceeds the 3 million character limit.");
  try {
    const [headersRaw, ...rows] = csvRows(text);
    if (!headersRaw) return failure("header", "CSV is empty.");
    const headers = headersRaw.map(header => header.trim());
    if (new Set(headers).size !== headers.length) return failure("header", "Duplicate column.");
    if (rows.length > MAX_RECORDS) return failure("$", "Too many rows (maximum 20,000).");
    const canonical = headers.includes("record");
    const allowed = canonical ? csvFields : Object.keys(schemas.event);
    const unknown = headers.find(header => !allowed.includes(header));
    if (unknown !== undefined) return failure("header", `Unknown column: ${unknown}`);
    if (!canonical && !["id", "title", "start"].every(field => headers.includes(field))) return failure("header", "Simple CSV requires id, title and start.");
    const output: Record<string, Record<string, unknown>[]> = { groups: [], categories: [], periods: [], events: [], sources: [] };
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i], path = `row ${i + 2}`;
      if (row.length !== headers.length) return failure(path, "Column count differs from the header.");
      const cells = Object.fromEntries(headers.map((header, index) => [header, canonical ? unescapeCell(row[index]) : row[index]]));
      const kind = canonical ? cells.record : "event";
      if (!isKind(kind)) return failure(path, "Unknown record type.");
      const schema: Schema = schemas[kind], record: Record<string, unknown> = {};
      for (const [field, raw] of Object.entries(cells)) {
        if (field === "record") continue;
        if (!Object.hasOwn(schema, field)) { if (raw !== "") return failure(path + "." + field, "Field does not belong to this record."); continue; }
        const [type, mandatory] = schema[field];
        if (raw === "" && (!mandatory || (!canonical && field !== "summary"))) continue;
        try { record[field] = convertField(raw, type); }
        catch { return failure(path + "." + field, "Invalid value (array fields use JSON syntax)."); }
      }
      if (!canonical) {
        record.group ??= "general"; record.category ??= record.group;
        record.type ??= record.end ? "range" : "point"; record.summary ??= ""; record.relatedEventIds ??= [];
      }
      output[collectionNames[kind]].push(record);
    }
    if (!canonical) {
      // Check event shape before deriving dates and category IDs.
      for (const [i, event] of output.events.entries()) for (const [field, [type, mandatory]] of Object.entries(schemas.event)) {
        if (event[field] === undefined && !mandatory) continue;
        if (!validField(event[field], type)) return failure(`row ${i + 2}.${field}`, `Expected ${type}.`);
      }
      Object.assign(output, inferMetadata(output.events as unknown as TimelineEvent[]));
    }
    return parseTimelineDataset(output);
  } catch (error) {
    return failure("$", error instanceof Error ? error.message : "Invalid CSV.");
  }
}
