import type { TimelineEvent, TimelinePeriod } from "../types/timeline";
import { intersectsPeriodRange } from "./periods";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
const queryWords = (query: string) => normalize(query).trim().split(/\s+/).filter(Boolean);
const searchText = (event: TimelineEvent) => normalize([event.title, event.shortTitle ?? "", event.summary].join(" "));

/** One-off filtering. For repeated searches on an unchanged dataset, use createTimelineSearchIndex. */
export function filterTimelineEvents(events: TimelineEvent[], query: string, category: string, period?: TimelinePeriod) {
  const words = queryWords(query);
  return events.filter(event => {
    if (category && event.category !== category) return false;
    if (period && !intersectsPeriodRange(event.start, event.end, period.rangeStart, period.rangeEnd)) return false;
    if (!words.length) return true;
    const text = searchText(event);
    return words.every(word => text.includes(word));
  });
}

export interface TimelineSearchIndex {
  filter(query: string, category: string, period?: TimelinePeriod): TimelineEvent[];
}

/** Build once per immutable dataset. Rebuild if event fields or membership change. */
export function createTimelineSearchIndex(events: readonly TimelineEvent[]): TimelineSearchIndex {
  const entries = events.map(event => ({
    event, text: searchText(event),
    start: new Date(event.start).getTime(), end: new Date(event.end ?? event.start).getTime()
  }));
  return {
    filter(query, category, period) {
      const words = queryWords(query);
      const periodStart = period ? new Date(period.rangeStart).getTime() : 0;
      const periodEnd = period ? new Date(period.rangeEnd).getTime() : 0;
      return entries.filter(entry => {
        if (category && entry.event.category !== category) return false;
        if (period && !(entry.start <= periodEnd && entry.end >= periodStart)) return false;
        return words.every(word => entry.text.includes(word));
      }).map(entry => entry.event);
    }
  };
}
