"use client";

import { useEffect, useMemo, useState } from "react";
import { useTimelineLocale } from "./TimelineLocaleProvider";
import { formatTimelineEventDate } from "../lib/date";
import { getListPage } from "../lib/window";
import type { TimelineCategory, TimelineEvent } from "../types/timeline";

export function TimelineEventList({ events, categories, onSelect, pageSize }: {
  events: TimelineEvent[];
  categories: TimelineCategory[];
  onSelect: (id: string) => void;
  pageSize?: number;
}) {
  const { locale, messages: m } = useTimelineLocale();
  const sorted = useMemo(() => [...events].sort((a,b)=>a.start.localeCompare(b.start)||a.id.localeCompare(b.id)),[events]);
  const categoryById = useMemo(() => new Map(categories.map(category=>[category.id,category])),[categories]);
  const [page, setPage] = useState(0);
  useEffect(() => setPage(0), [events,pageSize]);
  const window = getListPage(sorted,page,pageSize);
  const formatCount = new Intl.NumberFormat(locale);
  return (
    <>
      {window.pageCount > 1 && <nav className="chronovis-list-pagination" aria-label={m.listPagination}>
        <span aria-live="polite">{formatCount.format(window.start+1)}–{formatCount.format(window.end)} / {formatCount.format(events.length)} · {m.pageLabel} {window.page+1}/{window.pageCount}</span>
        <div>
          <button type="button" disabled={window.page===0} onClick={()=>setPage(window.page-1)}>{m.previousPage}</button>
          <button type="button" disabled={window.page===window.pageCount-1} onClick={()=>setPage(window.page+1)}>{m.nextPage}</button>
        </div>
      </nav>}
      <ol className="chronovis-event-list" start={window.start+1}>
        {window.items.map(event => {
          const category = categoryById.get(event.category);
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
    </>
  );
}
