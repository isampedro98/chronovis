"use client";
import { useDemoLanguage } from "./demo-language";

import { useEffect, useState } from "react";
import { ComparativeTimeline, type TimelineTheme, type EditableTimelineDataset } from "chronovis-react-kit";
import { research, software } from "./playground-data";
import { DatasetEditor } from "./dataset-editor";
import { VisualEventEditor } from "./visual-event-editor";
import { parseProjectSnapshot, PROJECT_KEY, type ProjectSnapshot, type ProjectExample } from "@/lib/playground-project";

const blank: EditableTimelineDataset = { groups: [], categories: [], periods: [], events: [] };

export function TimelinePlayground() {
  const { t, diagnostic } = useDemoLanguage();
  const [example, setExample] = useState<ProjectExample>("software");
  const [data, setData] = useState<EditableTimelineDataset>(software);
  const [revision, setRevision] = useState(0);
  const [editorRevision, setEditorRevision] = useState(0);
  const [theme, setTheme] = useState<TimelineTheme>("light");
  const [locale, setLocale] = useState<"en" | "es-AR">("en");
  const [legend, setLegend] = useState(true);
  const [radius, setRadius] = useState(999);
  const [copyStatus, setCopyStatus] = useState("");
  const [mode, setMode] = useState<"visual" | "data">("visual");
  const [dirty, setDirty] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageStatus, setStorageStatus] = useState("Cargando proyecto local…");
  const [storageBlocked, setStorageBlocked] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROJECT_KEY);
      if (raw) {
        const saved = parseProjectSnapshot(raw);
        if (saved) {
          setExample(saved.example); setData(saved.data); setTheme(saved.theme); setLocale(saved.locale);
          setLegend(saved.legend); setRadius(saved.radius); setEditorRevision(n => n + 1); setRevision(n => n + 1);
        } else { setStorageBlocked(true); setStorageStatus("Hay una copia local inválida. No se sobrescribirá automáticamente."); }
      }
    } catch { setStorageBlocked(true); setStorageStatus("Almacenamiento local no disponible."); }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready || storageBlocked) return;
    try {
      const snapshot: ProjectSnapshot = { version: 1, example, data, theme, locale, legend, radius };
      const serialized = JSON.stringify(snapshot);
      if (serialized.length > 4_000_000) throw new Error("Project too large");
      localStorage.setItem(PROJECT_KEY, serialized);
      setStorageStatus("Proyecto guardado en este navegador.");
    } catch { setStorageStatus("No se pudo guardar localmente. Descargá una copia JSON."); }
  }, [ready, storageBlocked, example, data, theme, locale, legend, radius]);
  function switchMode(next: typeof mode) {
    if (next === mode || (dirty && !window.confirm(t("¿Descartar los cambios sin aplicar?")))) return;
    setDirty(false); setMode(next);
  }
  const hasSources = Boolean(data.sources?.length);
  const code = `"use client";
import { ComparativeTimeline, type EditableTimelineDataset } from "chronovis-react-kit";
import "vis-timeline/styles/vis-timeline-graph2d.min.css";
import "chronovis-react-kit/styles/base.css";

const dataset: EditableTimelineDataset = ${JSON.stringify(data, null, 2)};

export default function MyTimeline() {
  return (
    <ComparativeTimeline
      {...dataset}
      theme="${theme}"
      locale="${locale}"
      showLegend={${legend}}
      showBibliography={${hasSources}}
      style={{ "--chronovis-bar-radius": "${radius}px" }}
    />
  );
}`;
  function selectExample(value: typeof example) {
    if (value === "custom") return;
    if (!window.confirm(t("¿Reemplazar los datos del editor? Exportá los cambios que quieras conservar."))) return;
    setExample(value); setData(value === "software" ? software : value === "research" ? research : blank);
    setRevision(n => n + 1); setEditorRevision(n => n + 1); setCopyStatus(""); setDirty(false);
  }
  function applyData(dataset: EditableTimelineDataset) {
    setData(dataset); setExample("custom"); setRevision(n => n + 1); setCopyStatus("");
  }
  async function copyCode() {
    try { await navigator.clipboard.writeText(code); setCopyStatus("Código copiado."); }
    catch { setCopyStatus("No se pudo copiar automáticamente. Seleccioná el código manualmente."); }
  }
  return <div className="playground">
    <section className="playground-settings" aria-labelledby="settings-title">
      <h2 id="settings-title">{t("Configuración")}</h2>
      <label>{t("Proyecto")}<select value={example} onChange={e => selectExample(e.target.value as typeof example)}>
        <option value="software">{t("Desarrollo de software")}</option><option value="research">{t("Investigación")}</option>
        <option value="blank">{t("Proyecto vacío")}</option>{example === "custom" && <option value="custom">{t("Proyecto personalizado")}</option>}
      </select></label>
      <label>{t("Tema")}<select value={theme} onChange={e => setTheme(e.target.value as TimelineTheme)}>
        <option value="light">{t("Claro")}</option><option value="dark">{t("Oscuro")}</option><option value="system">{t("Sistema")}</option>
      </select></label>
      <label>{t("Idioma de la timeline")}<select value={locale} onChange={e => setLocale(e.target.value as "en" | "es-AR")}>
        <option value="en">English</option><option value="es-AR">Español</option>
      </select></label>
      <label>{t("Barras")}<select value={radius} onChange={e => setRadius(Number(e.target.value))}>
        <option value={999}>{t("Ovaladas")}</option><option value={6}>{t("Redondeadas")}</option><option value={0}>{t("Rectas")}</option>
      </select></label>
      <label className="playground-check"><input type="checkbox" checked={legend} onChange={e => setLegend(e.target.checked)} /> {t("Mostrar leyenda")}</label>
      <p className="playground-help">{t("Los cambios aplicados y el diseño se guardan en este navegador. No hay sincronización entre dispositivos; descargá copias JSON.")}</p>
    <p role="status" className="playground-help">{diagnostic(storageStatus)}</p>
      {storageBlocked && <button type="button" onClick={() => { if (window.confirm(t("¿Reemplazar la copia local con el proyecto actual?"))) setStorageBlocked(false); }}>{t("Reactivar guardado local")}</button>}
    </section>
    <div className="playground-workspace">
      <div className="playground-editor-switch" aria-label={t("Modo de edición")}>
        <button type="button" aria-pressed={mode === "visual"} onClick={() => switchMode("visual")}>{t("Editor visual")}</button>
        <button type="button" aria-pressed={mode === "data"} onClick={() => switchMode("data")}>JSON / CSV</button>
      </div>
      {ready && (mode === "visual" ? <VisualEventEditor key={editorRevision} dataset={data} onApply={applyData} onDirty={setDirty} /> : <DatasetEditor key={editorRevision} dataset={data} onApply={applyData} onDirty={setDirty} />)}
      <section className="playground-preview" aria-label={t("Vista previa")}>
        <div className="playground-preview-heading"><h2>{t("Vista previa")}</h2><span>{data.events.length} {t("eventos")} · {data.groups.length} {t("grupos")}</span></div>
        <ComparativeTimeline key={revision} {...data} theme={theme} locale={locale} showLegend={legend} showBibliography={hasSources}
          style={{ "--chronovis-bar-radius": `${radius}px` }} />
      </section>
    </div>
    <section className="playground-code">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>{t("Tu código React")}</h2><button type="button" onClick={copyCode}>{t("Copiar código")}</button>
      </div>
      <p role="status">{diagnostic(copyStatus)}</p>
      <pre tabIndex={0}><code>{code}</code></pre>
    </section>
  </div>;
}
