"use client";

import { useTimelineLocale } from "./TimelineLocaleProvider";

import type { TimelineCategory, TimelinePeriod } from "../types/timeline";

interface TimelineExplorerProps {
  categories: TimelineCategory[];
  periods: TimelinePeriod[];
  query: string;
  category: string;
  period: string;
  view: "timeline" | "list";
  count: number;
  onQuery: (value: string) => void;
  onCategory: (value: string) => void;
  onPeriod: (value: string) => void;
  onView: (value: "timeline" | "list") => void;
  onReset: () => void;
}

export function TimelineExplorer(props: TimelineExplorerProps) {
  const { messages: m } = useTimelineLocale();
  return (
    <section className="chronovis-explorer" aria-label={m.explorerLabel}>
      <div className="chronovis-explorer__top">
        <h2>{m.explorerTitle}</h2>
        <div className="chronovis-segment" aria-label={m.viewLabel}>
          <button type="button" aria-pressed={props.view === "timeline"} onClick={() => props.onView("timeline")}>{m.timeline}</button>
          <button type="button" aria-pressed={props.view === "list"} onClick={() => props.onView("list")}>{m.list}</button>
        </div>
      </div>
      <div className="chronovis-explorer__fields">
        <label>{m.search}<input type="search" placeholder={m.searchPlaceholder} value={props.query} onChange={e => props.onQuery(e.target.value)} /></label>
        <label>{m.category}<select value={props.category} onChange={e => props.onCategory(e.target.value)}>
          <option value="">{m.allCategories}</option>
          {props.categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select></label>
        <label>{m.period}<select value={props.period} onChange={e => props.onPeriod(e.target.value)}>
          <option value="">{m.allPeriods}</option>
          {props.periods.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select></label>
      </div>
      <div className="chronovis-explorer__footer">
        <span aria-live="polite">{props.count} {props.count === 1 ? m.eventSingular : m.events}</span>
        <button type="button" onClick={props.onReset}>{m.clearFilters}</button>
      </div>
    </section>
  );
}
