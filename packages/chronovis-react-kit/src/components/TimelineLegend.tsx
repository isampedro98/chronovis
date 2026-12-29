"use client";

import { useTimelineLocale } from "./TimelineLocaleProvider";

import type { TimelineCategory, TimelineGroup } from "../types/timeline";

export interface TimelineLegendProps {
  categories: TimelineCategory[];
  groups?: TimelineGroup[];
  title?: string;
  description?: string;
  warsHeading?: string;
  technologyHeading?: string;
}

export function TimelineLegend({
  categories, groups = [], title,
  description,
  warsHeading, technologyHeading
}: TimelineLegendProps) {
  const { messages: m } = useTimelineLocale();
  const tracks = [...new Set(categories.map(category => category.track))];
  return (
    <section className="chronovis-legend">
      <div className="chronovis-legend__intro">
        <h2 className="chronovis-legend__title">{title ?? m.legendTitle}</h2>
        <p className="chronovis-legend__description">{description ?? m.legendDescription}</p>
      </div>
      <div className="chronovis-legend__grid">
        {tracks.map(track => (
          <div key={track}>
            <h3 className="chronovis-legend__column-title">{groups.find(group => group.id === track)?.content
              ?? (track === "wars" ? warsHeading : track === "technology" ? technologyHeading : undefined) ?? track}</h3>
            <div className="chronovis-legend__items">
              {categories.filter(category => category.track === track).map(category => (
                <div key={category.id} className="chronovis-legend__item">
                  <span aria-hidden className="chronovis-legend__swatch" style={{ backgroundColor: category.color }} />
                  <p className="chronovis-legend__label">{category.label}</p>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
