"use client";

import { useCallback, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { TimelineLocaleProvider, useTimelineLocale } from "./TimelineLocaleProvider";
import type { TimelineMessages } from "../lib/locale";

import { TimelineExplorer } from "./TimelineExplorer";
import { TimelineEventList } from "./TimelineEventList";
import { createTimelineSearchIndex } from "../lib/search";
import { intersectsPeriodRange } from "../lib/periods";
import type {
  TimelineCategory,
  TimelineEvent,
  TimelineGroup,
  TimelinePeriod,
  TimelineSource, TimelineTheme, TimelineView, TimelineTab, TimelineFilters
} from "../types/timeline";
import { SourcesBibliography } from "./SourcesBibliography";
import { TimelineBlock } from "./TimelineBlock";
import { TimelineLegend } from "./TimelineLegend";
import { TimelineModal, type TimelineDetailContext } from "./TimelineModal";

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
  locale?: string;
  messages?: Partial<TimelineMessages>;
  theme?: TimelineTheme;
  className?: string;
  style?: CSSProperties & { [key: `--${string}`]: string | number | undefined };
  /** Pass a string or null to control selection; omit for internal selection. */
  selectedEventId?: string | null;
  defaultSelectedEventId?: string | null;
  defaultView?: TimelineView;
  onEventSelect?: (event: TimelineEvent | null) => void;
  onFiltersChange?: (filters: TimelineFilters) => void;
  onViewChange?: (view: TimelineView) => void;
  onTabChange?: (tab: TimelineTab) => void;
  /** Maximum individual events drawn in one period/window (default 300). */
  maxVisibleEvents?: number;
  /** Number of events per accessible list page (default 100). */
  listPageSize?: number;
  showEventDetails?: boolean;
  renderEventDetails?: (context: TimelineDetailContext) => ReactNode;
}

const EMPTY_SOURCES: TimelineSource[] = [];

export function ComparativeTimeline(props: ComparativeTimelineProps) {
  return <TimelineLocaleProvider locale={props.locale} messages={props.messages}>
    <ComparativeTimelineContent {...props} />
  </TimelineLocaleProvider>;
}

function ComparativeTimelineContent({
  categories,
  events,
  groups,
  periods,
  sources = EMPTY_SOURCES,
  sourceKindLabels,
  showLegend = true,
  showExplorer = true,
  showBibliography = true,
  timelineTabLabel, bibliographyTabLabel,
  theme = "light", className, style,
  selectedEventId: controlledSelection,
  defaultSelectedEventId = null,
  defaultView = "timeline",
  onEventSelect, onFiltersChange, onViewChange, onTabChange,
  maxVisibleEvents, listPageSize, showEventDetails = true, renderEventDetails
}: ComparativeTimelineProps) {
  const { locale, messages } = useTimelineLocale();
  const [activeTab, setActiveTab] = useState<TimelineTab>("timeline");
  const [internalSelection, setInternalSelection] = useState<string | null>(defaultSelectedEventId);
  const selectedEventId = controlledSelection === undefined ? internalSelection : controlledSelection;


  const [filters, setFilters] = useState<TimelineFilters>({ query: "", category: "", period: "" });
  const { query, category: categoryFilter, period: periodFilter } = filters;
  const [view, setView] = useState<TimelineView>(defaultView);
  function updateFilters(patch: Partial<TimelineFilters>) {
    const next = { ...filters, ...patch };
    setFilters(next);
    onFiltersChange?.(next);
  }
  function updateView(next: TimelineView) {
    setView(next);
    onViewChange?.(next);
  }
  function updateTab(next: TimelineTab) {
    setActiveTab(next);
    onTabChange?.(next);
    if (next === "bibliography") handleSelect(null);
  }
  const filterPeriod = periods.find(period => period.id === periodFilter);
  const searchIndex = useMemo(() => showExplorer ? createTimelineSearchIndex(events) : null, [events, showExplorer]);
  const filteredEvents = useMemo(
    () => searchIndex && (query.trim() || categoryFilter || filterPeriod)
      ? searchIndex.filter(query, categoryFilter, filterPeriod) : events,
    [events, searchIndex, query, categoryFilter, filterPeriod]
  );

  const eventsById = useMemo(
    () => new Map(events.map((event) => [event.id, event])),
    [events]
  );
  const handleSelect = useCallback((id: string | null) => {
    const event = id ? eventsById.get(id) ?? null : null;
    if (controlledSelection === undefined) setInternalSelection(event?.id ?? null);
    onEventSelect?.(event);
  }, [controlledSelection, eventsById, onEventSelect]);
  const sourcesById = useMemo(
    () => new Map(sources.map((source) => [source.id, source])),
    [sources]
  );

  const periodsWithEvents = useMemo(
    () =>
      showExplorer && view === "list" ? [] : periods.filter(period => !showExplorer || !periodFilter || period.id === periodFilter).map((period) => ({
        ...period,
        events: filteredEvents.filter((event) =>
          intersectsPeriodRange(event.start, event.end, period.rangeStart, period.rangeEnd)
        )
      })),
    [filteredEvents, periods, periodFilter, showExplorer, view]
  );

  const bibliographyEntries = useMemo(() => {
    if (!showBibliography) {
      return [];
    }

    return Array.from(new Set(events.flatMap((event) => event.sourceIds ?? [])))
      .map((sourceId) => sourcesById.get(sourceId))
      .filter(source => source !== undefined)
      .sort((left, right) => {
        const leftKindLabel = left.kind
          ? (sourceKindLabels && Object.prototype.hasOwnProperty.call(sourceKindLabels, left.kind) ? sourceKindLabels[left.kind] : messages.otherSources)
          : messages.otherSources;
        const rightKindLabel = right.kind
          ? (sourceKindLabels && Object.prototype.hasOwnProperty.call(sourceKindLabels, right.kind) ? sourceKindLabels[right.kind] : messages.otherSources)
          : messages.otherSources;
        const kindCompare = leftKindLabel.localeCompare(rightKindLabel, locale);

        if (kindCompare !== 0) {
          return kindCompare;
        }

        const publisherCompare = left.publisher.localeCompare(right.publisher, locale);

        if (publisherCompare !== 0) {
          return publisherCompare;
        }

        return left.title.localeCompare(right.title, locale);
      })
      .map((source) => ({
        ...source,
        kindLabel: source.kind
          ? (sourceKindLabels && Object.prototype.hasOwnProperty.call(sourceKindLabels, source.kind) ? sourceKindLabels[source.kind] : messages.otherSources)
          : messages.otherSources
      }));
  }, [events, showBibliography, sourceKindLabels, sourcesById, locale, messages.otherSources]);

  const selectedEvent = selectedEventId ? eventsById.get(selectedEventId) ?? null : null;
  const selectedCategory = selectedEvent
    ? categories.find((item) => item.id === selectedEvent.category) ?? null
    : null;
  const selectedRelatedEvents = selectedEvent
    ? selectedEvent.relatedEventIds.map((eventId) => eventsById.get(eventId)).filter(event => event !== undefined)
    : [];
  const selectedSources: ComparativeTimelineSource[] = selectedEvent
    ? (selectedEvent.sourceIds ?? [])
        .map((sourceId) => sourcesById.get(sourceId))
        .filter(source => source !== undefined)
        .map((source) => ({
          ...source,
          kindLabel: source.kind
            ? (sourceKindLabels && Object.prototype.hasOwnProperty.call(sourceKindLabels, source.kind) ? sourceKindLabels[source.kind] : messages.otherSources)
            : messages.otherSources
        }))
    : [];

  return (
    <div className={["chronovis-comparative", className].filter(Boolean).join(" ")} data-chronovis-theme={theme} style={style} lang={locale}>
      {showBibliography ? (
        <section className="chronovis-tabs-panel">
          <div className="chronovis-tabs">
            <button
              type="button"
              aria-pressed={activeTab === "timeline"}
              onClick={() => updateTab("timeline")}
              className={`chronovis-tab ${
                activeTab === "timeline" ? "chronovis-tab--active" : ""
              }`}
            >
              {timelineTabLabel ?? messages.timelineTab}
            </button>
            <button
              type="button"
              aria-pressed={activeTab === "bibliography"}
              onClick={() => updateTab("bibliography")}
              className={`chronovis-tab ${
                activeTab === "bibliography" ? "chronovis-tab--active" : ""
              }`}
            >
              {bibliographyTabLabel ?? messages.bibliographyTab}
            </button>
          </div>
        </section>
      ) : null}

      {!showBibliography || activeTab === "timeline" ? (
        <>
          {showExplorer && <TimelineExplorer
            categories={categories} periods={periods} query={query} category={categoryFilter}
            period={periodFilter} view={view} count={filteredEvents.length}
            onQuery={query => updateFilters({ query })} onCategory={category => updateFilters({ category })} onPeriod={period => updateFilters({ period })} onView={updateView}
            onReset={() => updateFilters({ query: "", category: "", period: "" })}
          />}
          {filteredEvents.length === 0 ? <p className="chronovis-empty" role="status">{messages.noEvents}</p>
            : showExplorer && view === "list" ? <TimelineEventList events={filteredEvents} categories={categories} onSelect={handleSelect} pageSize={listPageSize} />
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
              onSelect={handleSelect}
              maxVisibleEvents={maxVisibleEvents}
              onOpenList={showExplorer ? () => updateView("list") : undefined}
            />
          ))}

          {showLegend ? <TimelineLegend categories={categories} groups={groups} /> : null}
        </>
      ) : (
        <SourcesBibliography entries={bibliographyEntries} />
      )}

      {showEventDetails && <TimelineModal
        category={selectedCategory}
        event={selectedEvent}
        onClose={() => handleSelect(null)}
        onSelectEvent={handleSelect}
        relatedEvents={selectedRelatedEvents}
        sources={selectedSources}
        renderEventDetails={renderEventDetails}
      />}
    </div>
  );
}
