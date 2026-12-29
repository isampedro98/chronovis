import type { TimelineEvent } from "../types/timeline";

/** Visible-only, bidirectional highlighting; outgoing order first, then incoming dataset order. */
export function buildRelatedEventMap(events: readonly TimelineEvent[]): Map<string, string[]> {
  const byId = new Map(events.map(event => [event.id, new Set<string>()]));
  for (const event of events) {
    const related = byId.get(event.id)!;
    for (const id of event.relatedEventIds) {
      if (id !== event.id && byId.has(id)) related.add(id);
    }
  }
  for (const event of events) {
    for (const id of event.relatedEventIds) {
      if (id !== event.id) byId.get(id)?.add(event.id);
    }
  }
  return new Map(Array.from(byId, ([id, links]) => [id, Array.from(links)]));
}
