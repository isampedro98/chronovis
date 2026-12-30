"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";

import { escapeHtml, buildTimelineItems, type TimelineItemRecord } from "../lib/items";
import { buildWindowEventIndex, planTimelineWindow, normalizePositiveLimit, DEFAULT_VISIBLE_EVENT_LIMIT } from "../lib/window";
import { buildRelatedEventMap } from "../lib/relations";
import { TimelineCanvasScroller } from "./TimelineCanvasScroller";
import { TimelineWindowControls } from "./TimelineWindowControls";
import { useTimelineLocale } from "./TimelineLocaleProvider";
import type { TimelineMessages } from "../lib/locale";
import { formatTimelineEventDate } from "../lib/date";
import { getTimelineDisplayLabel } from "../lib/labels";
import type { TimelineCategory, TimelineEvent, TimelineGroup } from "../types/timeline";

interface TimelineBlockProps {
  events: TimelineEvent[];
  categories: TimelineCategory[];
  groups: TimelineGroup[];
  title: string;
  description: string;
  rangeStart: string;
  rangeEnd: string;
  contextNote?: string;
  onSelect: (eventId: string | null) => void;
  maxVisibleEvents?: number;
  onOpenList?: () => void;
}

interface TimelineEventProperties {
  items?: Array<string | number>;
  item?: string | number;
  start?: Date;
  end?: Date;
  event?: {
    target?: EventTarget | null;
  };
}

interface TimelineApi {
  destroy: () => void;
  on: (eventName: string, handler: (properties: TimelineEventProperties) => void) => void;
  redraw: () => void;
  setSelection: (
    ids: Array<string | number>,
    options?: { focus?: boolean; animation?: boolean }
  ) => void;
  setItems: (items: unknown) => void;
  setWindow: (
    start: string | Date,
    end: string | Date,
    options?: { animation?: boolean }
  ) => void;
}

interface VisTimelineDomItem {
  data?: {
    id?: string | number;
  };
}

interface TooltipState {
  eventId: string;
  left: number;
  top: number;
  placement: "top" | "bottom";
}

const DAY_IN_MS = 1000 * 60 * 60 * 24;
const EMPTY_EVENTS: TimelineEvent[] = [];
const TOOLTIP_WIDTH_PX = 290;
const TOOLTIP_SUMMARY_MAX_LENGTH = 128;

function getPrimaryTimelineCanvasItemId(properties: TimelineEventProperties) {
  if (Array.isArray(properties.items) && properties.items.length > 0) {
    return String(properties.items[0]);
  }

  if (properties.item !== undefined && properties.item !== null) {
    return String(properties.item);
  }

  return null;
}

function getRelatedEventIds(event: TimelineEvent) {
  return event.relatedEventIds;
}

function getTooltipSummary(summary: string) {
  const normalized = summary.replace(/\s+/g, " ").trim();

  if (normalized.length <= TOOLTIP_SUMMARY_MAX_LENGTH) {
    return normalized;
  }

  const sliced = normalized.slice(0, TOOLTIP_SUMMARY_MAX_LENGTH - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${sliced.slice(0, lastSpace > 0 ? lastSpace : sliced.length)}…`;
}

function getEventAriaLabel(event: TimelineEvent, categories: TimelineCategory[], locale: string, messages: TimelineMessages) {
  const category = categories.find((item) => item.id === event.category);
  const parts = [event.title, formatTimelineEventDate(event, locale, messages.ongoing)];

  if (category) {
    parts.push(category.label);
  }

  parts.push(messages.openDetails);
  return parts.join(". ");
}

export const TimelineBlock = memo(function TimelineBlock({
  events,
  categories,
  groups,
  title,
  description,
  rangeStart,
  rangeEnd,
  contextNote,
  onSelect, maxVisibleEvents, onOpenList
}: TimelineBlockProps) {
  const { locale, messages } = useTimelineLocale();
  const windowFormatter = useMemo(() => new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }), [locale]);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<TimelineApi | null>(null);
  const datasetFactoryRef = useRef<((items: TimelineItemRecord[]) => unknown) | null>(null);
  const eventItemMapRef = useRef<Record<string, string[]>>({});
  const itemEventMapRef = useRef<Record<string, string>>({});
  const onSelectRef = useRef(onSelect);
  const eventsByIdRef = useRef<Record<string, TimelineEvent>>({});
  const currentWindowRef = useRef({
    start: new Date(rangeStart),
    end: new Date(rangeEnd)
  });
  const [windowBounds, setWindowBounds] = useState(() => ({ start: Date.parse(rangeStart), end: Date.parse(rangeEnd) }));
  const [windowPositionValue, setWindowPositionValue] = useState(0);
  const [windowLabel, setWindowLabel] = useState({
    start: windowFormatter.format(new Date(rangeStart)),
    end: windowFormatter.format(new Date(rangeEnd))
  });
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const rangeStartMs = useMemo(() => new Date(rangeStart).getTime(), [rangeStart]);
  const rangeEndMs = useMemo(() => new Date(rangeEnd).getTime(), [rangeEnd]);
  const fullRangeMs = useMemo(() => rangeEndMs - rangeStartMs, [rangeEndMs, rangeStartMs]);
  const minimumVisibleMs = Math.min(fullRangeMs, DAY_IN_MS);
  const limit = normalizePositiveLimit(maxVisibleEvents, DEFAULT_VISIBLE_EVENT_LIMIT);
  const eventIndex = useMemo(() => buildWindowEventIndex(events), [events]);
  const windowPlan = useMemo(() => planTimelineWindow(eventIndex, windowBounds.start, windowBounds.end, limit), [eventIndex, windowBounds, limit]);
  // Small datasets retain all items so panning behaves exactly as before.
  const renderEvents = events.length <= limit ? events : windowPlan.dense ? EMPTY_EVENTS : windowPlan.events;
  const builtData = useMemo(() => buildTimelineItems(renderEvents, categories), [renderEvents, categories]);
  const builtDataRef = useRef(builtData);
  const eventsById = useMemo(
    () => Object.fromEntries(events.map((event) => [event.id, event])) as Record<string, TimelineEvent>,
    [events]
  );
  const relatedEventMap = useMemo(() => buildRelatedEventMap(events), [events]);
  const relatedEventMapRef = useRef(relatedEventMap);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    eventsByIdRef.current = eventsById;
    relatedEventMapRef.current = relatedEventMap;
  }, [eventsById, relatedEventMap]);

  // Update the renderer data without replacing its instance or current window.
  useEffect(() => {
    builtDataRef.current = builtData;
    eventItemMapRef.current = builtData.eventToItemIds;
    itemEventMapRef.current = builtData.itemToEventId;
    const timeline = timelineRef.current;
    const createDataset = datasetFactoryRef.current;
    if (!timeline || !createDataset) return;
    clearSemanticHighlights();
    hideTooltip();
    timeline.setItems(createDataset(builtData.items));
    requestAnimationFrame(() => { if (timelineRef.current === timeline) decorateInteractiveItems(); });
  }, [builtData]);

  function hideTooltip() {
    setTooltip(null);
  }

  function clearSemanticHighlights() {
    if (!containerRef.current) {
      return;
    }

    const highlightedElements = containerRef.current.querySelectorAll(
      ".timeline-hover-source, .timeline-hover-related"
    );

    highlightedElements.forEach((element) => {
      element.classList.remove("timeline-hover-source", "timeline-hover-related");
    });
  }

  function getResolvedItemId(element: HTMLElement) {
    if (element.dataset.id) {
      return String(element.dataset.id);
    }

    const visItem = (element as HTMLElement & { "vis-item"?: VisTimelineDomItem })["vis-item"];

    if (visItem?.data?.id !== undefined && visItem.data.id !== null) {
      return String(visItem.data.id);
    }

    return null;
  }

  function getTimelineItemElement(itemId: string) {
    if (!containerRef.current) {
      return null;
    }

    const itemElements = containerRef.current.querySelectorAll<HTMLElement>(".vis-item");

    for (const itemElement of itemElements) {
      if (getResolvedItemId(itemElement) === itemId) {
        return itemElement;
      }
    }

    return null;
  }

  function setVisualHighlightState(
    itemId: string,
    className: "timeline-hover-source" | "timeline-hover-related"
  ) {
    const itemElement = getTimelineItemElement(itemId);

    if (!itemElement) {
      return;
    }

    itemElement.classList.add(className);
    itemElement.querySelector(".vis-dot")?.classList.add(className);
  }

  function applySemanticHighlights(eventId: string) {
    if (!containerRef.current) {
      return;
    }

    clearSemanticHighlights();

    const sourceItemIds = eventItemMapRef.current[eventId] ?? [];

    sourceItemIds.forEach((itemId) => {
      setVisualHighlightState(itemId, "timeline-hover-source");
    });

    for (const relatedEventId of relatedEventMapRef.current.get(eventId) ?? []) {
      for (const itemId of eventItemMapRef.current[relatedEventId] ?? []) {
        setVisualHighlightState(itemId, "timeline-hover-related");
      }
    }
  }

  function updateTooltipFromElement(itemId: string, itemElement: HTMLElement) {
    const eventId = itemEventMapRef.current[itemId];
    const event = eventId ? eventsByIdRef.current[eventId] : null;

    if (!event) {
      return;
    }

    const itemRect = itemElement.getBoundingClientRect();
    const centeredLeft = itemRect.left + itemRect.width / 2;
    const maxLeft = Math.max(12, window.innerWidth - TOOLTIP_WIDTH_PX - 12);
    const left = Math.max(12, Math.min(maxLeft, centeredLeft - TOOLTIP_WIDTH_PX / 2));
    const hasRoomAbove = itemRect.top > 120;

    setTooltip({
      eventId,
      left,
      top: hasRoomAbove ? itemRect.top - 10 : itemRect.bottom + 10,
      placement: hasRoomAbove ? "top" : "bottom"
    });
  }

  function decorateInteractiveItems() {
    if (!containerRef.current) {
      return;
    }

    const itemElements = containerRef.current.querySelectorAll<HTMLElement>(
      ".vis-item:not(.timeline-item-background)"
    );

    itemElements.forEach((itemElement) => {
      const itemId = getResolvedItemId(itemElement);
      const eventId = itemId ? itemEventMapRef.current[itemId] : null;
      const event = eventId ? eventsByIdRef.current[eventId] : null;

      if (!itemId || !event) {
        return;
      }

      itemElement.tabIndex = 0;
      itemElement.setAttribute("role", "button");
      itemElement.setAttribute("aria-haspopup", "dialog");
      itemElement.setAttribute("aria-label", getEventAriaLabel(event, categories, locale, messages));
    });
  }

  useEffect(() => {
    let isMounted = true;
    let handleResize: (() => void) | null = null;
    let removeKeyboardSupport: (() => void) | null = null;

    async function initializeTimeline() {
      if (!containerRef.current) {
        return;
      }

      const [{ DataSet }, { Timeline }] = await Promise.all([
        import("vis-data"),
        import("vis-timeline/standalone")
      ]);

      if (!isMounted || !containerRef.current) {
        return;
      }

      const currentData = builtDataRef.current;
      eventItemMapRef.current = currentData.eventToItemIds;
      itemEventMapRef.current = currentData.itemToEventId;
      datasetFactoryRef.current = items => new DataSet(items);

      const timeline = new Timeline(
        containerRef.current,
        new DataSet(currentData.items),
        groups.map(group => ({ ...group, content: escapeHtml(group.content) })),
        {
          editable: false,
          locale: locale.startsWith("es") ? "es" : "en",
          groupOrder: "order",
          end: rangeEnd,
          horizontalScroll: true,
          margin: {
            axis: 10,
            item: {
              horizontal: 10,
              vertical: 12
            }
          },
          max: rangeEnd,
          min: rangeStart,
          moveable: true,
          multiselect: false,
          orientation: {
            axis: "top"
          },
          showCurrentTime: false,
          start: rangeStart,
          stack: true,
          stackSubgroups: true,
          tooltip: {
            overflowMethod: "cap"
          },
          zoomMax: fullRangeMs,
          zoomMin: minimumVisibleMs,
          zoomable: true
        }
      ) as TimelineApi;

      timeline.on("select", (properties) => {
        const selectedItemId = getPrimaryTimelineCanvasItemId(properties);
        const selectedId = selectedItemId ? itemEventMapRef.current[selectedItemId] : null;
        clearSemanticHighlights();
        hideTooltip();
        onSelectRef.current(selectedId ?? null);

        window.requestAnimationFrame(() => {
          timeline.setSelection([], { animation: false });

        });
      });

      timeline.on("itemover", (properties) => {
        const itemId = getPrimaryTimelineCanvasItemId(properties);

        if (!itemId) {
          return;
        }

        const itemElement =
          getTimelineItemElement(itemId) ??
          (properties.event?.target instanceof HTMLElement
            ? properties.event.target.closest(".vis-item")
            : null);

        if (itemElement instanceof HTMLElement) {
          updateTooltipFromElement(itemId, itemElement);
          const eventId = itemEventMapRef.current[itemId];

          if (eventId) {
            applySemanticHighlights(eventId);
          }
        }
      });

      timeline.on("itemout", () => {
        clearSemanticHighlights();
        hideTooltip();
      });

      timeline.on("rangechanged", (properties) => {
        if (properties.start && properties.end) {
          currentWindowRef.current = {
            start: new Date(properties.start),
            end: new Date(properties.end)
          };

          const currentStartMs = currentWindowRef.current.start.getTime();
          const currentEndMs = currentWindowRef.current.end.getTime();
          setWindowBounds(previous => previous.start === currentStartMs && previous.end === currentEndMs ? previous : { start: currentStartMs, end: currentEndMs });
          const visibleSpanMs = currentEndMs - currentStartMs;
          const availableTravelMs = Math.max(0, fullRangeMs - visibleSpanMs);

          setWindowLabel({
            start: windowFormatter.format(currentWindowRef.current.start),
            end: windowFormatter.format(currentWindowRef.current.end)
          });

          if (availableTravelMs === 0) {
            setWindowPositionValue(0);
          } else {
            const nextValue = ((currentStartMs - rangeStartMs) / availableTravelMs) * 1000;
            setWindowPositionValue(Math.max(0, Math.min(1000, Math.round(nextValue))));
          }

          hideTooltip();
          clearSemanticHighlights();
          window.requestAnimationFrame(decorateInteractiveItems);
        }
      });

      timeline.setWindow(rangeStart, rangeEnd, { animation: false });
      currentWindowRef.current = {
        start: new Date(rangeStart),
        end: new Date(rangeEnd)
      };
      setWindowBounds(previous => previous.start === rangeStartMs && previous.end === rangeEndMs ? previous : { start: rangeStartMs, end: rangeEndMs });
      setWindowPositionValue(0);
      setWindowLabel({
        start: windowFormatter.format(new Date(rangeStart)),
        end: windowFormatter.format(new Date(rangeEnd))
      });
      timelineRef.current = timeline;

      window.requestAnimationFrame(decorateInteractiveItems);

      handleResize = () => {
        timeline.redraw();
        window.requestAnimationFrame(decorateInteractiveItems);
      };
      window.addEventListener("resize", handleResize);

      const containerNode = containerRef.current;

      const handleFocusIn = (event: FocusEvent) => {
        if (!(event.target instanceof HTMLElement)) {
          return;
        }

        const itemElement = event.target.closest(".vis-item");

        if (!(itemElement instanceof HTMLElement)) {
          return;
        }

        const itemId = getResolvedItemId(itemElement);

        if (itemId) {
          updateTooltipFromElement(itemId, itemElement);
          const eventId = itemEventMapRef.current[itemId];

          if (eventId) {
            applySemanticHighlights(eventId);
          }
        }
      };

      const handleFocusOut = () => {
        clearSemanticHighlights();
        hideTooltip();
      };

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key !== "Enter" && event.key !== " ") {
          return;
        }

        if (!(event.target instanceof HTMLElement)) {
          return;
        }

        const itemElement = event.target.closest(".vis-item");

        if (!(itemElement instanceof HTMLElement)) {
          return;
        }

        const itemId = getResolvedItemId(itemElement);
        const eventId = itemId ? itemEventMapRef.current[itemId] : null;

        if (!eventId) {
          return;
        }

        event.preventDefault();
        hideTooltip();
        onSelectRef.current(eventId);
      };

      containerNode.addEventListener("focusin", handleFocusIn);
      containerNode.addEventListener("focusout", handleFocusOut);
      containerNode.addEventListener("keydown", handleKeyDown);

      removeKeyboardSupport = () => {
        containerNode.removeEventListener("focusin", handleFocusIn);
        containerNode.removeEventListener("focusout", handleFocusOut);
        containerNode.removeEventListener("keydown", handleKeyDown);
      };
    }

    initializeTimeline();

    return () => {
      isMounted = false;

      if (handleResize) {
        window.removeEventListener("resize", handleResize);
      }

      removeKeyboardSupport?.();
      clearSemanticHighlights();
      hideTooltip();
      timelineRef.current?.destroy();
      timelineRef.current = null;
      datasetFactoryRef.current = null;
    };
  }, [categories, fullRangeMs, groups, minimumVisibleMs, rangeEnd, rangeStart, rangeStartMs, rangeEndMs, locale, messages, windowFormatter]);

  function handleWindowPositionChange(nextValue: number) {
    if (!timelineRef.current) {
      return;
    }

    const currentStartMs = currentWindowRef.current.start.getTime();
    const currentEndMs = currentWindowRef.current.end.getTime();
    const visibleSpanMs = currentEndMs - currentStartMs;
    const availableTravelMs = Math.max(0, fullRangeMs - visibleSpanMs);

    if (availableTravelMs === 0) {
      setWindowPositionValue(0);
      return;
    }

    const nextStartMs = rangeStartMs + (nextValue / 1000) * availableTravelMs;
    const nextEndMs = nextStartMs + visibleSpanMs;

    hideTooltip();
    timelineRef.current.setWindow(new Date(nextStartMs), new Date(nextEndMs), {
      animation: false
    });
  }

  function handleZoom(factor: number) {
    const timeline = timelineRef.current;
    if (!timeline) return;
    const { start, end } = currentWindowRef.current;
    const span = Math.min(fullRangeMs, Math.max(minimumVisibleMs, (end.getTime() - start.getTime()) * factor));
    const center = (start.getTime() + end.getTime()) / 2;
    const nextStart = Math.max(rangeStartMs, Math.min(rangeEndMs - span, center - span / 2));
    timeline.setWindow(new Date(nextStart), new Date(nextStart + span), { animation: false });
  }

  const tooltipEvent = tooltip ? eventsById[tooltip.eventId] : null;
  const tooltipCategory = tooltipEvent
    ? categories.find((item) => item.id === tooltipEvent.category)
    : null;
  const tooltipRelatedCount = tooltipEvent ? getRelatedEventIds(tooltipEvent).length : 0;

  return (
    <div className="chronovis-block">
      <div className="chronovis-block__header">
        <div>
          <h2 className="chronovis-block__eyebrow">{title}</h2>
          <p className="chronovis-block__description">{description}</p>
        </div>
      </div>

      {contextNote ? (
        <div className="chronovis-block__context-note">
          {contextNote}
        </div>
      ) : null}

      <TimelineWindowControls
        title={title}
        position={windowPositionValue}
        start={windowLabel.start}
        end={windowLabel.end}
        onPositionChange={handleWindowPositionChange}
        onZoom={handleZoom}
        onReset={() => timelineRef.current?.setWindow(rangeStart, rangeEnd, { animation: false })}
      />

      {windowPlan.dense ? <div className="chronovis-density-notice" role="status" data-chronovis-density="summary">
        <p><strong>{new Intl.NumberFormat(locale).format(windowPlan.visibleCount)} {messages.windowEvents}</strong></p>
        <p>{messages.denseWindow}</p>
        <ul>{groups.filter(group => windowPlan.countsByGroup.has(group.id)).map(group => <li key={group.id}>{group.content}: {new Intl.NumberFormat(locale).format(windowPlan.countsByGroup.get(group.id)!)}</li>)}</ul>
        {onOpenList && <button type="button" onClick={onOpenList}>{messages.list}</button>}
      </div> : windowPlan.visibleCount === 0 ? <p className="chronovis-density-notice" role="status">{messages.emptyWindow}</p> : null}

      <TimelineCanvasScroller title={title}>
        <div className="chronovis-block__canvas-frame">
          <div
            ref={containerRef}
            className="timeline-surface chronovis-block__canvas"
          />

          {tooltip && tooltipEvent ? (
            <div
              className={`chronovis-tooltip ${
                tooltip.placement === "top" ? "chronovis-tooltip--top" : ""
              }`}
              style={{
                left: `${tooltip.left}px`,
                top: `${tooltip.top}px`
              }}
            >
              <div className="chronovis-tooltip__header">
                <p className="chronovis-tooltip__eyebrow">
                  {tooltipCategory?.label ?? messages.event}
                </p>
                {tooltipRelatedCount > 0 ? (
                  <span className="chronovis-tooltip__related-count">
                    {tooltipRelatedCount} {messages.relatedCount}
                  </span>
                ) : null}
              </div>
              <p className="chronovis-tooltip__title">{getTimelineDisplayLabel(tooltipEvent)}</p>
              <p className="chronovis-tooltip__date">{formatTimelineEventDate(tooltipEvent, locale, messages.ongoing)}</p>
              <p className="chronovis-tooltip__summary">{getTooltipSummary(tooltipEvent.summary)}</p>
            </div>
          ) : null}
        </div>
      </TimelineCanvasScroller>
    </div>
  );
});
