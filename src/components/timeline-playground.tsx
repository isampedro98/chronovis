"use client";

import { useState } from "react";
import { ComparativeTimeline, type TimelineTheme } from "chronovis-react-kit";
import { research, software } from "./playground-data";

export function TimelinePlayground() {
  const [example, setExample] = useState<"software" | "research">("software");
  const [theme, setTheme] = useState<TimelineTheme>("light");
  const [locale, setLocale] = useState("en");
  const [legend, setLegend] = useState(true);
  const [radius, setRadius] = useState(999);
  const [copyStatus, setCopyStatus] = useState("");
  const data = example === "software" ? software : research;
  const code = `import { ComparativeTimeline } from "chronovis-react-kit";
import "vis-timeline/styles/vis-timeline-graph2d.min.css";
import "chronovis-react-kit/styles/base.css";

const dataset = ${JSON.stringify(data, null, 2)} as const;

export default function MyTimeline() {
  return (
    <ComparativeTimeline
      groups={[...dataset.groups]}
      categories={[...dataset.categories]}
      periods={[...dataset.periods]}
      events={dataset.events.map(event => ({
        ...event, relatedEventIds: [...event.relatedEventIds]
      }))}
      theme="${theme}"
      locale="${locale}"
      showLegend={${legend}}
      showBibliography={false}
      style={{ "--chronovis-bar-radius": "${radius}px" }}
    />
  );
}`;
  async function copyCode() {
    try { await navigator.clipboard.writeText(code); setCopyStatus("Código copiado."); }
    catch { setCopyStatus("No se pudo copiar automáticamente. Seleccioná el código manualmente."); }
  }
  return <div className="playground">
    <section className="playground-settings" aria-labelledby="settings-title">
      <h2 id="settings-title">Configuración</h2>
      <label>Ejemplo<select value={example} onChange={e => setExample(e.target.value as typeof example)}>
        <option value="software">Desarrollo de software</option><option value="research">Investigación</option>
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
    </section>
    <section className="playground-preview" aria-label="Vista previa">
      <ComparativeTimeline key={example} {...data} theme={theme} locale={locale} showLegend={legend} showBibliography={false}
        style={{ "--chronovis-bar-radius": `${radius}px` }} />
    </section>
    <section className="playground-code">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Tu código React</h2><button type="button" onClick={copyCode}>Copiar código</button>
      </div>
      <p role="status">{copyStatus}</p>
      <pre tabIndex={0}><code>{code}</code></pre>
    </section>
  </div>;
}
