import type { TimelineEvent, TimelinePeriod } from "../types/timeline";
import { intersectsPeriodRange } from "./periods";

function normalize(text: string) {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

export function filterTimelineEvents(events: TimelineEvent[], query: string, category: string, period?: TimelinePeriod) {
  const words = normalize(query).trim().split(/\s+/).filter(Boolean);
  return events.filter(event => {
    if (category && event.category !== category) return false;
    if (period && !intersectsPeriodRange(event.start, event.end, period.rangeStart, period.rangeEnd)) return false;
    const text = normalize([event.title, event.shortTitle ?? "", event.summary].join(" "));
    return words.every(word => text.includes(word));
  });
}
