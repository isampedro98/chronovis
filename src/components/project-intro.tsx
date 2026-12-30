import Link from "next/link";
import { events, categoryMeta } from "@/data/events";
import { sources } from "@/data/sources";

export function ProjectIntro() {
  return (
    <section className="atlas-hero">
      <div className="atlas-masthead">
        <span>ATLAS / HISTORIA DE LA TECNOLOGÍA</span>
        <a href="https://github.com/isampedro98/tech-advancements-timeline" target="_blank" rel="noreferrer">Proyecto en GitHub ↗</a>
      </div>
      <div className="atlas-hero__main">
        <div>
          <p className="atlas-kicker">1914 — 2026</p>
          <h1>Guerra y<br className="hidden sm:block" /> tecnología</h1>
          <p className="atlas-intro">Dos líneas temporales, un siglo de transformaciones. Explorá la relación entre conflictos geopolíticos y avances científicos sobre un mismo eje cronológico.</p>
          <a className="atlas-cta" href="#explorar">Explorar los eventos ↓</a>
          <Link className="atlas-cta atlas-cta--secondary" href="/playground">Playground →</Link>
        </div>
        <div className="atlas-hero__data">
          <div><strong>{events.length}</strong><span>Eventos históricos</span></div>
          <div><strong>{categoryMeta.length}</strong><span>Categorías temáticas</span></div>
          <div><strong>{sources.filter(source => events.some(event => event.sourceIds.includes(source.id))).length}</strong><span>Fuentes consultadas</span></div>
        </div>
      </div>
      <details className="atlas-method">
        <summary>Contexto y metodología</summary>
        <div>
          <p>El siglo XX estuvo marcado por una relación estrecha entre conflicto geopolítico, capacidad industrial y aceleración tecnológica. La visualización compara coincidencias, ritmos y momentos de intensificación.</p>
          <p><strong>La coincidencia temporal no demuestra causalidad.</strong> Algunos avances fueron impulsados por contextos bélicos; otros surgieron de procesos industriales, científicos o políticos más amplios y luego se adaptaron a usos militares.</p>
        </div>
      </details>
    </section>
  );
}
