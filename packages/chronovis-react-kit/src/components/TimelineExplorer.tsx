"use client";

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
  return (
    <section className="chronovis-explorer" aria-label="Explorar eventos">
      <div className="chronovis-explorer__top">
        <h2>Explorar la cronología</h2>
        <div className="chronovis-segment" aria-label="Tipo de visualización">
          <button type="button" aria-pressed={props.view === "timeline"} onClick={() => props.onView("timeline")}>Timeline</button>
          <button type="button" aria-pressed={props.view === "list"} onClick={() => props.onView("list")}>Lista</button>
        </div>
      </div>
      <div className="chronovis-explorer__fields">
        <label>Buscar<input type="search" placeholder="Nombre o descripción" value={props.query} onChange={e => props.onQuery(e.target.value)} /></label>
        <label>Categoría<select value={props.category} onChange={e => props.onCategory(e.target.value)}>
          <option value="">Todas las categorías</option>
          {props.categories.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select></label>
        <label>Período<select value={props.period} onChange={e => props.onPeriod(e.target.value)}>
          <option value="">Todos los períodos</option>
          {props.periods.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
        </select></label>
      </div>
      <div className="chronovis-explorer__footer">
        <span aria-live="polite">{props.count} {props.count === 1 ? "evento" : "eventos"}</span>
        <button type="button" onClick={props.onReset}>Limpiar filtros</button>
      </div>
    </section>
  );
}
