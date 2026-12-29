"use client";

import { useTimelineLocale } from "./TimelineLocaleProvider";

import { formatTimelineEventDate } from "../lib/date";
import type { TimelineCategory, TimelineEvent } from "../types/timeline";

export function TimelineEventList({ events, categories, onSelect }: {
  events: TimelineEvent[];
  categories: TimelineCategory[];
  onSelect: (id: string) => void;
}) {
  const { locale, messages: m } = useTimelineLocale();
  return (
    <ol className="chronovis-event-list">
      {[...events].sort((a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id)).map(event => {
        const category = categories.find(item => item.id === event.category);
        return <li key={event.id}>
          <button type="button" onClick={() => onSelect(event.id)}>
            <span className="chronovis-event-list__date">{formatTimelineEventDate(event, locale, m.ongoing)}</span>
            <span className="chronovis-event-list__body">
              <span className="chronovis-event-list__category"><i style={{ backgroundColor: category?.color }} />{category?.label ?? event.category}</span>
              <strong>{event.title}</strong>
            </span>
            <span aria-hidden>↗</span>
          </button>
        </li>;
      })}
    </ol>
  );
}
