"use client";

import { useState } from "react";
import { ComparativeTimeline, type TimelineTheme, type EditableTimelineDataset } from "chronovis-react-kit";
import { research, software } from "./playground-data";
import { DatasetEditor } from "./dataset-editor";

const blank: EditableTimelineDataset = { groups: [], categories: [], periods: [], events: [] };

export function TimelinePlayground() {
  const [example, setExample] = useState<"software" | "research" | "blank" | "custom">("software");
  const [data, setData] = useState<EditableTimelineDataset>(software);
  const [revision, setRevision] = useState(0);
  const [editorRevision, setEditorRevision] = useState(0);
  const [theme, setTheme] = useState<TimelineTheme>("light");
  const [locale, setLocale] = useState("en");
  const [legend, setLegend] = useState(true);
  const [radius, setRadius] = useState(999);
  const [copyStatus, setCopyStatus] = useState("");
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
    if (!window.confirm("¿Reemplazar los datos del editor? Exportá los cambios que quieras conservar.")) return;
    setExample(value); setData(value === "software" ? software : value === "research" ? research : blank);
    setRevision(n => n + 1); setEditorRevision(n => n + 1); setCopyStatus("");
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
      <h2 id="settings-title">Configuración</h2>
      <label>Proyecto<select value={example} onChange={e => selectExample(e.target.value as typeof example)}>
        <option value="software">Desarrollo de software</option><option value="research">Investigación</option>
        <option value="blank">Proyecto vacío</option>{example === "custom" && <option value="custom">Proyecto personalizado</option>}
      </select></label>
      <label>Tema<select value={theme} onChange={e => setTheme(e.target.value as TimelineTheme)}>
        <option value="light">Claro</option><option value="dark">Oscuro</option><option value="system">Sistema</option>
      </select></label>
      <label>Idioma<select value={locale} onChange={e => setLocale(e.target.value)}>
        <option value="en">English</option><option value="es-AR">Español</option>
      </select></label>
      <label>Barras<select value={radius} onChange={e => setRadius(Number(e.target.value))}>
        <option value={999}>Ovaladas</option><option value={6}>Redondeadas</option><option value={0}>Rectas</option>
      </select></label>
      <label className="playground-check"><input type="checkbox" checked={legend} onChange={e => setLegend(e.target.checked)} /> Mostrar leyenda</label>
      <p className="playground-help">Los datos se procesan en tu navegador. Descargá una copia antes de cerrar la página.</p>
    </section>
    <div className="playground-workspace">
      <DatasetEditor key={editorRevision} dataset={data} onApply={applyData} />
      <section className="playground-preview" aria-label="Vista previa">
        <div className="playground-preview-heading"><h2>Vista previa</h2><span>{data.events.length} eventos · {data.groups.length} grupos</span></div>
        <ComparativeTimeline key={revision} {...data} theme={theme} locale={locale} showLegend={legend} showBibliography={hasSources}
          style={{ "--chronovis-bar-radius": `${radius}px` }} />
      </section>
    </div>
    <section className="playground-code">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Tu código React</h2><button type="button" onClick={copyCode}>Copiar código</button>
      </div>
      <p role="status">{copyStatus}</p>
      <pre tabIndex={0}><code>{code}</code></pre>
    </section>
  </div>;
}
