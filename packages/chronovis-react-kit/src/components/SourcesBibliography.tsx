"use client";

import { useTimelineLocale } from "./TimelineLocaleProvider";

import { safeSourceUrl } from "../lib/source-url";
import type { TimelineSource } from "../types/timeline";

interface SourcesBibliographyEntry extends TimelineSource {
  kindLabel?: string;
}

interface SourcesBibliographyProps {
  entries: SourcesBibliographyEntry[];
  title?: string;
  description?: string;
  countLabel?: string;
  consultLabel?: string;
}

export function SourcesBibliography({
  entries,
  title, description, countLabel, consultLabel
}: SourcesBibliographyProps) {
  const { messages: m } = useTimelineLocale();
  return (
    <section className="chronovis-bibliography">
      <div className="chronovis-bibliography__intro">
        <p className="chronovis-bibliography__title">{title ?? m.bibliographyTitle}</p>
        <p className="chronovis-bibliography__description">{description ?? m.bibliographyDescription}</p>
        <p className="chronovis-bibliography__count">
          {entries.length} {countLabel ?? m.bibliographyCount}
        </p>
      </div>

      <ol className="chronovis-bibliography__list">
        {entries.map((source, index) => {
          const href = safeSourceUrl(source.url);
          return (
          <li key={source.id} className="chronovis-bibliography__item">
            <div className="chronovis-bibliography__item-row">
              <span className="chronovis-bibliography__index">{index + 1}.</span>

              <div className="chronovis-bibliography__body">
                <div className="chronovis-bibliography__meta">
                  {source.kindLabel ? (
                    <span className="chronovis-bibliography__kind">
                      {source.kindLabel}
                    </span>
                  ) : null}
                  <span className="chronovis-bibliography__publisher">{source.publisher}</span>
                </div>
                <p className="chronovis-bibliography__text">
                  <span className="chronovis-bibliography__work" title={source.fullTitle ?? source.title}>
                    {source.title}
                  </span>
                  {"."}
                </p>
                {href && <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="chronovis-bibliography__link"
                >
                  {consultLabel ?? m.consultSource}
                </a>}
              </div>
            </div>
          </li>
        ); })}
      </ol>
    </section>
  );
}
