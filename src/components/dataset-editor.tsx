"use client";
import { useDemoLanguage } from "./demo-language";

import { useEffect, useMemo, useRef, useState } from "react";
import { exportTimelineCsv, exportTimelineJson, importTimelineCsv, importTimelineJson, MAX_DATASET_CHARS, type EditableTimelineDataset, type TimelineValidationIssue } from "chronovis-react-kit";

type Format = "json" | "csv";
const serialize = (dataset: EditableTimelineDataset, format: Format) => format === "json" ? exportTimelineJson(dataset) : exportTimelineCsv(dataset);

function download(text: string, format: Format, filename = "chronovis") {
  const blob = new Blob([text], { type: format === "json" ? "application/json" : "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = `${filename}.${format}`;
  document.body.append(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DatasetEditor({ dataset, onApply, onDirty }: { dataset: EditableTimelineDataset; onApply: (dataset: EditableTimelineDataset) => void; onDirty?: (dirty: boolean) => void }) {
  const { t, diagnostic, locale } = useDemoLanguage();
  const [format, setFormat] = useState<Format>("json");
  const [draft, setDraft] = useState(() => serialize(dataset, "json"));
  const [issues, setIssues] = useState<TimelineValidationIssue[]>([]);
  const [status, setRawStatus] = useState("");
  const [statusDetail, setStatusDetail] = useState<{ kind: "file"; name: string } | { kind: "count"; count: number } | null>(null);
  const setStatus = (value: string) => { setRawStatus(value); setStatusDetail(null); };
  const input = useRef<HTMLInputElement>(null);
  const readId = useRef(0);
  const baseline = useMemo(() => serialize(dataset, format), [dataset, format]);
  const dirty = draft !== baseline;
  useEffect(() => { onDirty?.(dirty); }, [dirty, onDirty]);

  function switchFormat(next: Format) {
    if (next === format) return;
    if (dirty) { setStatus("Aplicá o descartá los cambios antes de cambiar de formato."); return; }
    ++readId.current;
    setFormat(next); setDraft(serialize(dataset, next)); setIssues([]); setStatus("");
  }

  async function loadFile(file: File | undefined) {
    if (!file) return;
    const id = ++readId.current;
    const extension = file.name.split(".").pop()?.toLowerCase();
    if (extension !== "json" && extension !== "csv") { setStatus("Elegí un archivo .json o .csv."); return; }
    if (file.size > MAX_DATASET_CHARS) { setStatus("El archivo supera el límite de 3 MB."); return; }
    try {
      const contents = await file.text();
      if (id !== readId.current) return;
      setFormat(extension); setDraft(contents); setIssues([]);
      setRawStatus(""); setStatusDetail({ kind: "file", name: file.name });
    } catch {
      if (id === readId.current) setStatus("No se pudo leer el archivo.");
    }
  }

  function apply() {
    const result = format === "json" ? importTimelineJson(draft) : importTimelineCsv(draft);
    if (!result.ok) {
      setIssues(result.issues); setStatus("No se aplicaron los cambios. La vista anterior se conserva."); return;
    }
    setIssues([]); onApply(result.dataset); setDraft(serialize(result.dataset, format));
    setRawStatus(""); setStatusDetail({ kind: "count", count: result.dataset.events.length });
  }

  return <section className="playground-editor" aria-labelledby="editor-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id="editor-title">{t("Datos de la timeline")}</h2>
      <div className="playground-format" aria-label={t("Formato de edición")}>
        {(["json", "csv"] as const).map(value => <button key={value} type="button" aria-pressed={format === value} onClick={() => switchFormat(value)}>{value.toUpperCase()}</button>)}
      </div>
    </div>
    <p className="playground-help">{t("Editá el contenido o cargá un archivo local. Los cambios se aplican sólo después de validarlos.")}</p>
    <div className="playground-actions">
      <input ref={input} type="file" accept=".json,.csv,application/json,text/csv" hidden onChange={e => { void loadFile(e.target.files?.[0]); e.target.value = ""; }} />
      <button type="button" onClick={() => { if (!dirty || window.confirm(t("¿Reemplazar los cambios sin aplicar?"))) input.current?.click(); }}>{t("Importar archivo")}</button>
      <button type="button" onClick={() => { download(`id,title,start,end,group,category,summary\r\nexample,${t("Primer evento")},2026-01-01,,General,General,${t("Descripción")}\r\n`, "csv", "chronovis-template"); }}>{t("Plantilla CSV")}</button>
    </div>
    <label htmlFor="dataset-draft" className="text-sm font-semibold">{t("Contenido")} {format.toUpperCase()}</label>
    <textarea id="dataset-draft" spellCheck={false} value={draft} maxLength={MAX_DATASET_CHARS}
      onChange={e => { ++readId.current; setDraft(e.target.value); setIssues([]); setStatus(""); }} />
    <div className="playground-actions">
      <button type="button" className="playground-primary" onClick={apply}>{t("Aplicar datos")}</button>
      <button type="button" disabled={!dirty} onClick={() => { ++readId.current; setDraft(serialize(dataset, format)); setIssues([]); setStatus("Cambios descartados."); }}>{t("Descartar cambios")}</button>
      <span className="playground-help">{t(dirty ? "Cambios sin aplicar" : "Datos sincronizados")}</span>
    </div>
    <div role="status" className="playground-status">{statusDetail?.kind === "file" ? (locale === "en" ? `${statusDetail.name} loaded in the editor. Apply data to update the preview.` : `${statusDetail.name} cargado en el editor. Aplicá los datos para actualizar la vista.`) : statusDetail?.kind === "count" ? (locale === "en" ? `Data applied: ${statusDetail.count} events.` : `Datos aplicados: ${statusDetail.count} eventos.`) : diagnostic(status)}</div>
    {issues.length > 0 && <ul className="playground-errors" aria-label={t("Errores de validación")}>
      {issues.map((entry, i) => <li key={i}><strong>{entry.path}:</strong> {entry.message}</li>)}
    </ul>}
    <div className="playground-export">
      <span className="text-sm font-semibold">{t("Exportar datos aplicados")}</span>
      <div className="playground-actions">
        <button type="button" onClick={() => download(exportTimelineJson(dataset), "json")}>{t("Descargar JSON")}</button>
        <button type="button" onClick={() => download(exportTimelineCsv(dataset), "csv")}>{t("Descargar CSV")}</button>
      </div>
    </div>
  </section>;
}
