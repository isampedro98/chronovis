import { safeSourceUrl } from "./source-url";
import type { TimelineCategory, TimelineEvent, TimelineGroup, TimelinePeriod, TimelineSource } from "../types/timeline";

export interface TimelineDataset {
  events: readonly TimelineEvent[];
  categories: readonly TimelineCategory[];
  groups: readonly TimelineGroup[];
  periods: readonly TimelinePeriod[];
  sources?: readonly TimelineSource[];
}
export interface TimelineValidationIssue {
  code: string;
  path: string;
  message: string;
}

/** Check semantic integrity of a typed dataset, not the structure of arbitrary JSON. */
export function validateTimelineDataset(dataset: TimelineDataset): TimelineValidationIssue[] {
  const issues: TimelineValidationIssue[] = [];
  function report(code: string, path: string, message: string) {
    issues.push({ code, path, message });
  }
  function ids(collection: readonly { id: string }[], path: string) {
    const found = new Set<string>();
    collection.forEach((item, i) => {
      if (!item.id.trim()) report("empty-id", `${path}[${i}].id`, "ID must not be empty.");
      if (found.has(item.id)) report("duplicate-id", `${path}[${i}].id`, `Duplicate ID: ${item.id}`);
      found.add(item.id);
    });
    return found;
  }
  // YYYY, YYYY-MM, YYYY-MM-DD: reject calendar rollovers rather than accepting Date's normalization.
  function date(value: string, path: string) {
    const match = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(value);
    const parsed = new Date(value);
    if (!match || !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, value.length) !== value) {
      report("invalid-date", path, "Expected a valid ISO calendar date (YYYY, YYYY-MM or YYYY-MM-DD).");
      return NaN;
    }
    return parsed.getTime();
  }
  const groupIds = ids(dataset.groups, "groups");
  const categoryIds = ids(dataset.categories, "categories");
  const eventIds = ids(dataset.events, "events");
  ids(dataset.periods, "periods");
  const sourceIds = ids(dataset.sources ?? [], "sources");
  dataset.sources?.forEach((source, i) => {
    if (!safeSourceUrl(source.url)) report("invalid-source-url", `sources[${i}].url`, "Expected an absolute HTTP or HTTPS URL without credentials.");
  });
  const categoryById = new Map(dataset.categories.map(category => [category.id, category]));
  const renderIds = new Set<string>();
  const hex = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  dataset.categories.forEach((category, i) => {
    if (!groupIds.has(category.track)) report("unknown-group", `categories[${i}].track`, category.track);
    for (const field of ["color", "textColor"] as const) {
      if (!hex.test(category[field])) report("invalid-color", `categories[${i}].${field}`, "Expected a hexadecimal CSS color.");
    }
  });
  dataset.periods.forEach((period, i) => {
    const path = `periods[${i}]`;
    const start = date(period.rangeStart, path + ".rangeStart"), end = date(period.rangeEnd, path + ".rangeEnd");
    if (end <= start) report("invalid-period-range", path, "Period end must be later than start.");
  });
  dataset.events.forEach((event, i) => {
    const path = `events[${i}]`;
    if (!groupIds.has(event.group)) report("unknown-group", path + ".group", event.group);
    if (!categoryIds.has(event.category)) report("unknown-category", path + ".category", event.category);
    else if (categoryById.get(event.category)?.track !== event.group) report("category-track-mismatch", path + ".category", "Category track differs from event group.");
    const start = date(event.start, path + ".start");
    const end = event.end === undefined ? start : date(event.end, path + ".end");
    if ((event.type === "range" || event.renderAsContextBand) && event.end === undefined) report("missing-end", path + ".end", "Range and context band events need an end.");
    if (end < start) report("reversed-range", path, "Event end precedes start.");
    event.relatedEventIds.forEach((id, j) => {
      if (!eventIds.has(id)) report("unknown-related-event", `${path}.relatedEventIds[${j}]`, id);
    });
    event.sourceIds?.forEach((id, j) => {
      if (!sourceIds.has(id)) report("unknown-source", `${path}.sourceIds[${j}]`, id);
    });
    for (const id of event.renderAsContextBand ? [event.id + "--band", event.id + "--label"] : [event.id]) {
      if (renderIds.has(id)) report("duplicate-render-id", path + ".id", id);
      renderIds.add(id);
    }
  });
  return issues;
}
