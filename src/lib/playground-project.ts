import { parseTimelineDataset, type EditableTimelineDataset, type TimelineEvent, type TimelineTheme } from "chronovis-react-kit";

export type ProjectExample = "software" | "research" | "blank" | "custom";
export interface ProjectSnapshot {
  version: 1;
  example: ProjectExample;
  data: EditableTimelineDataset;
  theme: TimelineTheme;
  locale: "en" | "es-AR";
  legend: boolean;
  radius: number;
}
export const PROJECT_KEY = "chronovis.playground.v1";

export function parseProjectSnapshot(raw: string): ProjectSnapshot | null {
  try {
    if (raw.length > 4_000_000) return null;
    const value = JSON.parse(raw);
    if (!value || value.version !== 1 || !["software", "research", "blank", "custom"].includes(value.example)
      || !["light", "dark", "system"].includes(value.theme) || !["en", "es-AR"].includes(value.locale)
      || typeof value.legend !== "boolean" || ![0, 6, 999].includes(value.radius)) return null;
    const result = parseTimelineDataset(value.data);
    if (!result.ok) return null;
    return { version: 1, example: value.example, data: result.dataset, theme: value.theme, locale: value.locale, legend: value.legend, radius: value.radius };
  } catch { return null; }
}

export interface EventDraft {
  title: string; summary: string; start: string; end: string; type: "point" | "range";
  group: string; newGroup: string; category: string; newCategory: string; color: string;
}
export function eventDraft(dataset: EditableTimelineDataset, event?: TimelineEvent): EventDraft {
  const group = event?.group ?? dataset.groups[0]?.id ?? "";
  return {
    title: event?.title ?? "", summary: event?.summary ?? "", start: event?.start ?? "", end: event?.end ?? "",
    type: event?.type ?? "point", group, newGroup: "", category: event?.category ?? dataset.categories.find(item => item.track === group)?.id ?? "",
    newCategory: "", color: "#215d63"
  };
}

const uniqueId = (prefix: string, used: string[]) => {
  const ids = new Set(used);
  let i = 1;
  while (ids.has(`${prefix}-${i}`) || ids.has(`${prefix}-${i}--band`) || ids.has(`${prefix}-${i}--label`)) i++;
  return `${prefix}-${i}`;
};
const AUTO_PERIOD_ID = "chronovis-auto-period";
const AUTO_PERIOD_TITLE = "Período automático";
const validDate = (text: string) => /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/.test(text)
  && Number.isFinite(Date.parse(text)) && new Date(text).toISOString().slice(0, text.length) === text;
const isoDate = (stamp: number) => new Date(stamp).toISOString().slice(0, 10);

type EditResult = { ok: true; dataset: EditableTimelineDataset } | { ok: false; message: string };
const fail = (message: string): EditResult => ({ ok: false, message });
function validate(dataset: EditableTimelineDataset): EditResult {
  const checked = parseTimelineDataset(dataset);
  return checked.ok ? { ok: true, dataset: checked.dataset } : fail(checked.issues.map(issue => `${issue.path}: ${issue.message}`).join("\n"));
}

/** Keep original IDs and advanced metadata; validate before committing an edit. */
export function saveVisualEvent(dataset: EditableTimelineDataset, draft: EventDraft, id?: string, locale: "en" | "es-AR" = "es-AR"): EditResult {
  const old = id ? dataset.events.find(event => event.id === id) : undefined;
  if (id && !old) return fail("El evento ya no existe.");
  if (!draft.title.trim()) return fail("Ingresá un título.");
  if (!validDate(draft.start) || (draft.type === "range" && !validDate(draft.end))) return fail("Usá fechas válidas: AAAA, AAAA-MM o AAAA-MM-DD.");
  if (draft.type === "range" && Date.parse(draft.end) < Date.parse(draft.start)) return fail("La fecha final no puede ser anterior al inicio.");
  if (old?.renderAsContextBand && draft.type === "point") return fail("El evento es una banda contextual. Cambiá el tipo desde JSON si querés quitar esa configuración.");
  const groups = [...dataset.groups], categories = [...dataset.categories], periods = [...dataset.periods];
  let group = draft.group, category = draft.category;
  if (!group) {
    if (!draft.newGroup.trim()) return fail("Ingresá un nombre de grupo.");
    group = uniqueId("group", groups.map(item => item.id));
    groups.push({ id: group, content: draft.newGroup.trim(), order: Math.max(0, ...groups.map(item => item.order ?? 0)) + 1 });
  } else if (!groups.some(item => item.id === group)) return fail("Seleccioná un grupo válido.");
  if (!category) {
    if (!draft.newCategory.trim()) return fail("Ingresá una categoría.");
    if (!/^#[0-9a-f]{6}$/i.test(draft.color)) return fail("Seleccioná un color válido.");
    category = uniqueId("category", categories.map(item => item.id));
    // Choose readable foreground by relative luminance.
    const rgb = [1, 3, 5].map(i => parseInt(draft.color.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    const luminance = .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
    categories.push({ id: category, label: draft.newCategory.trim(), track: group, color: draft.color, textColor: luminance > .179 ? "#000000" : "#ffffff" });
  } else if (!categories.some(item => item.id === category && item.track === group)) return fail("Seleccioná una categoría del grupo.");
  const event: TimelineEvent = {
    ...old, id: old?.id ?? uniqueId("event", dataset.events.map(item => item.id)), title: draft.title.trim(),
    group, category, type: draft.type, start: draft.start, summary: draft.summary, relatedEventIds: old?.relatedEventIds ?? []
  };
  if (draft.type === "range") event.end = draft.end;
  else { delete event.end; delete event.isOngoing; }
  const start = Date.parse(event.start), end = Date.parse(event.end ?? event.start);
  const autoIndex = periods.findIndex(item => item.id === AUTO_PERIOD_ID && [AUTO_PERIOD_TITLE, "Automatic period"].includes(item.title));
  const covered = periods.some(item => Date.parse(item.rangeStart) <= start && Date.parse(item.rangeEnd) >= end);
  if (!covered) {
    // Only expand the app's own generated period, never rewrite imported periods.
    const prior = autoIndex >= 0 ? periods[autoIndex] : undefined;
    let min = Math.min(start, prior ? Date.parse(prior.rangeStart) : start);
    let max = Math.max(end, prior ? Date.parse(prior.rangeEnd) : end);
    if (min === max) { if (max < Date.parse("9999-12-31")) max += 86400000; else min -= 86400000; }
    const period = { id: prior?.id ?? (periods.some(p => p.id === AUTO_PERIOD_ID) ? uniqueId("period", periods.map(p => p.id)) : AUTO_PERIOD_ID),
      title: prior?.title ?? (locale === "en" ? "Automatic period" : AUTO_PERIOD_TITLE), rangeStart: isoDate(min), rangeEnd: isoDate(max) };
    if (prior) periods[autoIndex] = { ...prior, ...period }; else periods.push(period);
  }
  return validate({ ...dataset, groups, categories, periods, events: old ? dataset.events.map(item => item.id === old.id ? event : item) : [...dataset.events, event] });
}

export function removeVisualEvent(dataset: EditableTimelineDataset, id: string): EditResult {
  if (!dataset.events.some(event => event.id === id)) return fail("El evento ya no existe.");
  return validate({ ...dataset, events: dataset.events.filter(event => event.id !== id).map(event => ({
    ...event, relatedEventIds: event.relatedEventIds.filter(related => related !== id)
  })) });
}
