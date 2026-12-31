"use client";
import { useDemoLanguage } from "./demo-language";

import { useMemo, useState } from "react";
import { type EditableTimelineDataset, type TimelineEvent } from "chronovis-react-kit";
import { eventDraft, saveVisualEvent, removeVisualEvent, type EventDraft } from "@/lib/playground-project";

export function VisualEventEditor({ dataset, onApply, onDirty }: { dataset: EditableTimelineDataset; onApply: (data: EditableTimelineDataset) => void; onDirty: (dirty: boolean) => void }) {
  const { t, diagnostic, locale } = useDemoLanguage();
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<EventDraft>(() => eventDraft(dataset));
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [dirty, setDirty] = useState(false);
  const matches = useMemo(() => dataset.events.filter(event => (event.title + " " + event.summary).toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())), [dataset.events, query]);
  const lastPage = Math.max(0, Math.ceil(matches.length / 20) - 1);
  const shownPage = Math.min(page, lastPage);
  const categories = dataset.categories.filter(category => category.track === draft.group);
  function change(patch: Partial<EventDraft>) { setDraft(current => ({ ...current, ...patch })); setDirty(true); onDirty(true); setError(false); setMessage(""); }
  function reset(data: EditableTimelineDataset, event?: TimelineEvent) {
    setEditing(event?.id ?? null); setDraft(eventDraft(data, event)); setDirty(false); onDirty(false);
  }
  function select(event?: TimelineEvent) {
    if (dirty && !window.confirm(t("¿Descartar los cambios sin guardar del evento?"))) return;
    reset(dataset, event); setMessage(""); setError(false);
  }
  function save() {
    const result = saveVisualEvent(dataset, draft, editing ?? undefined, locale);
    if (!result.ok) { setError(true); setMessage(result.message); return; }
    onApply(result.dataset); reset(result.dataset); setError(false); setMessage(editing ? "Evento actualizado." : "Evento agregado.");
  }
  function remove(event: TimelineEvent) {
    if (!window.confirm(locale === "en" ? `Delete "${event.title}"? References to this event will also be removed. Other events and their sources are preserved.` : `¿Eliminar "${event.title}"? También se quitarán las referencias a este evento. Los otros eventos y sus fuentes se conservan.`)) return;
    const result = removeVisualEvent(dataset, event.id);
    if (!result.ok) { setError(true); setMessage(result.message); return; }
    onApply(result.dataset); reset(result.dataset); setError(false); setMessage("Evento eliminado.");
  }
  return <section className="playground-editor visual-editor" aria-labelledby="visual-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 id="visual-title">{t(editing ? "Editar evento" : "Nuevo evento")}</h2>
      {editing && <button type="button" onClick={() => select()}>{t("Crear otro evento")}</button>}</div>
    <form className="visual-editor-form" onSubmit={event => { event.preventDefault(); save(); }}>
      <label className="visual-wide">{t("Título")}<input required value={draft.title} onChange={e => change({ title:e.target.value })} /></label>
      <label>{t("Tipo")}<select value={draft.type} onChange={e => change({ type: e.target.value as EventDraft["type"] })}><option value="point">{t("Hito puntual")}</option><option value="range">{t("Período / duración")}</option></select></label>
      <label>{t("Inicio")}<input required placeholder={t("AAAA-MM-DD")} value={draft.start} onChange={e => change({ start:e.target.value })} /></label>
      {draft.type === "range" && <label>{t("Fin")}<input required placeholder={t("AAAA-MM-DD")} value={draft.end} onChange={e => change({ end:e.target.value })} /></label>}
      <label>{t("Grupo")}<select value={draft.group} onChange={e => change({ group: e.target.value, category: dataset.categories.find(c => c.track === e.target.value)?.id ?? "" })}>
        {dataset.groups.map(group => <option key={group.id} value={group.id}>{group.content}</option>)}<option value="">{t("+ Nuevo grupo")}</option></select></label>
      {!draft.group && <label>{t("Nombre del grupo")}<input required value={draft.newGroup} onChange={e => change({ newGroup:e.target.value })} /></label>}
      <label>{t("Categoría")}<select value={draft.category} onChange={e => change({ category:e.target.value })}>
        {categories.map(category => <option key={category.id} value={category.id}>{category.label}</option>)}<option value="">{t("+ Nueva categoría")}</option></select></label>
      {!draft.category && <><label>{t("Nombre de categoría")}<input required value={draft.newCategory} onChange={e => change({ newCategory:e.target.value })} /></label>
        <label>{t("Color de categoría")}<input type="color" value={draft.color} onChange={e => change({ color:e.target.value })} /></label></>}
      <label className="visual-wide">{t("Descripción")}<textarea rows={3} value={draft.summary} onChange={e => change({ summary:e.target.value })} /></label>
      <div className="visual-wide playground-actions"><button className="playground-primary" type="submit">{t(editing ? "Guardar evento" : "Agregar evento")}</button><button type="button" disabled={!dirty && !editing} onClick={() => select()}>{t("Cancelar")}</button></div>
    </form>
    <p className="playground-help">{t("Si el evento no entra en los períodos actuales, se crea o amplía un período automático. Las relaciones y fuentes existentes se conservan al editar; su edición avanzada sigue disponible en JSON.")}</p>
    <p role={error ? "alert" : "status"} className={error ? "playground-errors" : "playground-status"}>{diagnostic(message)}</p>
    <div className="visual-editor-list">
      <h3>{t("Eventos del proyecto")} ({dataset.events.length})</h3>
      <label>{t("Buscar eventos")}<input type="search" value={query} onChange={e => {setQuery(e.target.value); setPage(0);}} /></label>
      {matches.length === 0 && <p className="playground-help">{t("No hay eventos para mostrar.")}</p>}
      <ul>{matches.slice(shownPage * 20, shownPage * 20 + 20).map(event => <li key={event.id}><div><strong>{event.title}</strong><span>{event.start}{event.end ? ` — ${event.end}` : ""}</span></div>
        <div className="playground-actions"><button type="button" aria-label={`${t("Editar")} ${event.title}`} onClick={() => select(event)}>{t("Editar")}</button><button type="button" aria-label={`${t("Eliminar")} ${event.title}`} onClick={() => {if (!dirty || window.confirm(t("¿Descartar los cambios sin guardar?"))) remove(event);}}>{t("Eliminar")}</button></div></li>)}</ul>
      {lastPage > 0 && <div className="playground-actions"><button type="button" disabled={shownPage === 0} onClick={() => setPage(shownPage-1)}>{t("Anterior")}</button><span>{t("Página")} {shownPage+1} {t("de")} {lastPage+1}</span><button type="button" disabled={shownPage === lastPage} onClick={() => setPage(shownPage+1)}>{t("Siguiente")}</button></div>}
    </div>
  </section>;
}
