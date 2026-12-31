"use client";
import { LanguageSelector, useDemoLanguage } from "./demo-language";
import Link from "next/link";
import { events, categoryMeta } from "@/data/events";
import { sources } from "@/data/sources";

export function ProjectIntro() {
  const { t } = useDemoLanguage();
  return (
    <section className="atlas-hero">
      <div className="atlas-masthead">
        <span>{t("ATLAS / HISTORIA DE LA TECNOLOGÍA")}</span>
        <div className="flex flex-wrap items-center gap-3"><LanguageSelector /><a href="https://github.com/isampedro98/chronovis" target="_blank" rel="noreferrer">{t("Proyecto en GitHub ↗")}</a></div>
      </div>
      <div className="atlas-hero__main">
        <div>
          <p className="atlas-kicker">1914 — 2026</p>
          <h1>{t("Guerra y")}<br className="hidden sm:block" /> {t("tecnología")}</h1>
          <p className="atlas-intro">{t("Dos líneas temporales, un siglo de transformaciones. Explorá la relación entre conflictos geopolíticos y avances científicos sobre un mismo eje cronológico.")}</p>
          <a className="atlas-cta" href="#explorar">{t("Explorar los eventos ↓")}</a>
          <Link className="atlas-cta atlas-cta--secondary" href="/playground">Playground →</Link>
        </div>
        <div className="atlas-hero__data">
          <div><strong>{events.length}</strong><span>{t("Eventos históricos")}</span></div>
          <div><strong>{categoryMeta.length}</strong><span>{t("Categorías temáticas")}</span></div>
          <div><strong>{sources.filter(source => events.some(event => event.sourceIds.includes(source.id))).length}</strong><span>{t("Fuentes consultadas")}</span></div>
        </div>
      </div>
      <details className="atlas-method">
        <summary>{t("Contexto y metodología")}</summary>
        <div>
          <p>{t("El siglo XX estuvo marcado por una relación estrecha entre conflicto geopolítico, capacidad industrial y aceleración tecnológica. La visualización compara coincidencias, ritmos y momentos de intensificación.")}</p>
          <p><strong>{t("La coincidencia temporal no demuestra causalidad.")}</strong>{t(" Algunos avances fueron impulsados por contextos bélicos; otros surgieron de procesos industriales, científicos o políticos más amplios y luego se adaptaron a usos militares.")}</p>
        </div>
      </details>
    </section>
  );
}
