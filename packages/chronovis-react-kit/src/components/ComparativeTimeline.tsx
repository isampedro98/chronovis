"use client";

import { useMemo, useState } from "react";

import { TimelineExplorer } from "./TimelineExplorer";
import { TimelineEventList } from "./TimelineEventList";
import { filterTimelineEvents } from "../lib/search";
import { intersectsPeriodRange } from "../lib/periods";
import type {
  TimelineCategory,
  TimelineEvent,
  TimelineGroup,
  TimelinePeriod,
  TimelineSource
} from "../types/timeline";
import { SourcesBibliography } from "./SourcesBibliography";
import { TimelineBlock } from "./TimelineBlock";
import { TimelineLegend } from "./TimelineLegend";
import { TimelineModal } from "./TimelineModal";

interface ComparativeTimelineSource extends TimelineSource {
  kindLabel?: string;
}

export interface ComparativeTimelineProps {
  categories: TimelineCategory[];
  events: TimelineEvent[];
  groups: TimelineGroup[];
  periods: TimelinePeriod[];
  sources?: TimelineSource[];
  sourceKindLabels?: Record<string, string>;
  showLegend?: boolean;
  showExplorer?: boolean;
  showBibliography?: boolean;
  timelineTabLabel?: string;
  bibliographyTabLabel?: string;
}

const DEFAULT_SOURCE_KIND_LABEL = "Otras fuentes";

export function ComparativeTimeline({
  categories,
  events,
  groups,
  periods,
  sources = [],
  sourceKindLabels,
  showLegend = true,
  showExplorer = true,
  showBibliography = true,
  timelineTabLabel = "Visualización",
  bibliographyTabLabel = "Bibliografía"
}: ComparativeTimelineProps) {
  const [activeTab, setActiveTab] = useState<"timeline" | "bibliography">("timeline");
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");
  const [view, setView] = useState<"timeline" | "list">("timeline");
  const filterPeriod = periods.find(period => period.id === periodFilter);
  const filteredEvents = useMemo(
    () => showExplorer ? filterTimelineEvents(events, query, categoryFilter, filterPeriod) : events,
    [events, query, categoryFilter, filterPeriod, showExplorer]
  );

  const eventsById = useMemo(
    () => Object.fromEntries(events.map((event) => [event.id, event])) as Record<string, TimelineEvent>,
    [events]
  );
  const sourcesById = useMemo(
    () => Object.fromEntries(sources.map((source) => [source.id, source])) as Record<string, TimelineSource>,
    [sources]
  );

  const periodsWithEvents = useMemo(
    () =>
      periods.filter(period => !showExplorer || !periodFilter || period.id === periodFilter).map((period) => ({
        ...period,
        events: filteredEvents.filter((event) =>
          intersectsPeriodRange(event.start, event.end, period.rangeStart, period.rangeEnd)
        )
      })),
    [filteredEvents, periods, periodFilter, showExplorer]
  );

  const bibliographyEntries = useMemo(() => {
    if (!showBibliography) {
      return [];
    }

    return Array.from(new Set(events.flatMap((event) => event.sourceIds ?? [])))
      .map((sourceId) => sourcesById[sourceId])
      .filter(Boolean)
      .sort((left, right) => {
        const leftKindLabel = left.kind
          ? sourceKindLabels?.[left.kind] ?? DEFAULT_SOURCE_KIND_LABEL
          : DEFAULT_SOURCE_KIND_LABEL;
        const rightKindLabel = right.kind
          ? sourceKindLabels?.[right.kind] ?? DEFAULT_SOURCE_KIND_LABEL
          : DEFAULT_SOURCE_KIND_LABEL;
        const kindCompare = leftKindLabel.localeCompare(rightKindLabel, "es");

        if (kindCompare !== 0) {
          return kindCompare;
        }

        const publisherCompare = left.publisher.localeCompare(right.publisher, "es");

        if (publisherCompare !== 0) {
          return publisherCompare;
        }

        return left.title.localeCompare(right.title, "es");
      })
      .map((source) => ({
        ...source,
        kindLabel: source.kind
          ? sourceKindLabels?.[source.kind] ?? DEFAULT_SOURCE_KIND_LABEL
          : DEFAULT_SOURCE_KIND_LABEL
      }));
  }, [events, showBibliography, sourceKindLabels, sourcesById]);

  const selectedEvent = selectedEventId ? eventsById[selectedEventId] ?? null : null;
  const selectedCategory = selectedEvent
    ? categories.find((item) => item.id === selectedEvent.category) ?? null
    : null;
  const selectedRelatedEvents = selectedEvent
    ? selectedEvent.relatedEventIds.map((eventId) => eventsById[eventId]).filter(Boolean)
    : [];
  const selectedSources: ComparativeTimelineSource[] = selectedEvent
    ? (selectedEvent.sourceIds ?? [])
        .map((sourceId) => sourcesById[sourceId])
        .filter(Boolean)
        .map((source) => ({
          ...source,
          kindLabel: source.kind
            ? sourceKindLabels?.[source.kind] ?? DEFAULT_SOURCE_KIND_LABEL
            : DEFAULT_SOURCE_KIND_LABEL
        }))
    : [];

  return (
    <div className="chronovis-comparative">
      {showBibliography ? (
        <section className="chronovis-tabs-panel">
          <div className="chronovis-tabs">
            <button
              type="button"
              aria-pressed={activeTab === "timeline"}
              onClick={() => setActiveTab("timeline")}
              className={`chronovis-tab ${
                activeTab === "timeline" ? "chronovis-tab--active" : ""
              }`}
            >
              {timelineTabLabel}
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "bibliography"}
              onClick={() => {
                setActiveTab("bibliography");
                setSelectedEventId(null);
              }}
              className={`chronovis-tab ${
                activeTab === "bibliography" ? "chronovis-tab--active" : ""
              }`}
            >
              {bibliographyTabLabel}
            </button>
          </div>
        </section>
      ) : null}

      {!showBibliography || activeTab === "timeline" ? (
        <>
          {showExplorer && <TimelineExplorer
            categories={categories} periods={periods} query={query} category={categoryFilter}
            period={periodFilter} view={view} count={filteredEvents.length}
            onQuery={setQuery} onCategory={setCategoryFilter} onPeriod={setPeriodFilter} onView={setView}
            onReset={() => { setQuery(""); setCategoryFilter(""); setPeriodFilter(""); }}
          />}
          {filteredEvents.length === 0 ? <p className="chronovis-empty" role="status">No hay eventos para estos filtros.</p>
            : showExplorer && view === "list" ? <TimelineEventList events={filteredEvents} categories={categories} onSelect={setSelectedEventId} />
            : periodsWithEvents.filter(period => period.events.length > 0).map((period) => (
            <TimelineBlock
              key={period.id}
              categories={categories}
              events={period.events}
              groups={groups}
              title={period.title}
              description={period.description ?? ""}
              rangeStart={period.rangeStart}
              rangeEnd={period.rangeEnd}
              contextNote={period.contextNote}
              onSelect={setSelectedEventId}
            />
          ))}

          {showLegend ? <TimelineLegend categories={categories} groups={groups} /> : null}
        </>
      ) : (
        <SourcesBibliography entries={bibliographyEntries} />
      )}

      <TimelineModal
        category={selectedCategory}
        event={selectedEvent}
        onClose={() => setSelectedEventId(null)}
        onSelectEvent={setSelectedEventId}
        relatedEvents={selectedRelatedEvents}
        sources={selectedSources}
      />
    </div>
  );
}
