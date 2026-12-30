import type { TimelineEvent } from "../types/timeline";

export const DEFAULT_VISIBLE_EVENT_LIMIT = 300;
export const DEFAULT_LIST_PAGE_SIZE = 100;

export function normalizePositiveLimit(value: number | undefined, fallback: number): number {
  return value !== undefined && Number.isFinite(value) && value >= 1 ? Math.floor(value) : fallback;
}

export interface WindowEventIndexEntry {
  event: TimelineEvent;
  start: number;
  end: number;
}

/** Cache parsed timestamps; the input is immutable, like the search index. */
export function buildWindowEventIndex(events: readonly TimelineEvent[]): WindowEventIndexEntry[] {
  return events.map(event => ({
    event,
    start: Date.parse(event.start),
    end: Date.parse(event.end ?? event.start)
  }));
}

export interface TimelineWindowPlan {
  events: TimelineEvent[];
  visibleCount: number;
  dense: boolean;
  countsByGroup: Map<string, number>;
}

/** Inclusive window intersection. Never silently truncate an overloaded window. */
export function planTimelineWindow(
  index: readonly WindowEventIndexEntry[],
  start: number,
  end: number,
  maxVisibleEvents = DEFAULT_VISIBLE_EVENT_LIMIT
): TimelineWindowPlan {
  const limit = normalizePositiveLimit(maxVisibleEvents, DEFAULT_VISIBLE_EVENT_LIMIT);
  const visible: TimelineEvent[] = [];
  const countsByGroup = new Map<string, number>();
  let visibleCount = 0;
  for (const entry of index) {
    if (!(entry.start <= end && entry.end >= start)) continue;
    visibleCount++;
    countsByGroup.set(entry.event.group, (countsByGroup.get(entry.event.group) ?? 0) + 1);
    if (visibleCount <= limit) visible.push(entry.event);
  }
  const dense = visibleCount > limit;
  return { events: dense ? [] : visible, visibleCount, dense, countsByGroup };
}

export function getListPage<T>(items: readonly T[], page: number, pageSize = DEFAULT_LIST_PAGE_SIZE) {
  const size = normalizePositiveLimit(pageSize, DEFAULT_LIST_PAGE_SIZE);
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.max(0, Math.min(pageCount - 1, Number.isFinite(page) ? Math.floor(page) : 0));
  const start = current * size;
  return { page: current, pageCount, start, end: Math.min(start + size, items.length), items: items.slice(start, start + size) };
}
