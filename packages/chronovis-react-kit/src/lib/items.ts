import { getTimelineDisplayLabel, shouldUseExternalLabel } from "./labels";
import type { TimelineCategory, TimelineEvent } from "../types/timeline";

export interface TimelineItemRecord {
  id: string;
  group: string;
  content: string;
  subgroup: string;
  start: string;
  end?: string;
  type: "point" | "range" | "background";
  className: string;
  title: string;
  style?: string;
}

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function isNarrowEvent(event: TimelineEvent) {
  return event.labelPlacement === "external" || shouldUseExternalLabel(event);
}

function buildLabelMarkup(event: TimelineEvent) {
  const label = escapeHtml(getTimelineDisplayLabel(event));

  if (isNarrowEvent(event)) {
    return `
      <span class="timeline-label timeline-label--external" aria-hidden="true">
        <span class="timeline-label__text">${label}</span>
      </span>
    `;
  }

  return `<span class="timeline-label timeline-label--internal">${label}</span>`;
}

function getItemClassName(event: TimelineEvent, baseClassName: string) {
  if (event.renderAsContextBand) {
    return baseClassName;
  }

  if (!isNarrowEvent(event)) {
    return `${baseClassName} timeline-item--internal-label`;
  }

  if (event.type === "point") {
    return `${baseClassName} timeline-item--external-label timeline-item--external-point`;
  }

  return `${baseClassName} timeline-item--external-label timeline-item--external-range`;
}

// Restrict inline styles to hexadecimal colors; never interpolate arbitrary CSS or HTML.
function categoryStyle(category: TimelineCategory) {
  const hex = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
  if (!hex.test(category.color) || !hex.test(category.textColor)) return undefined;
  return `--item-bg:${category.color};--item-border:${category.color};--item-fg:${category.textColor};`;
}

interface BuiltTimelineData {
  eventToItemIds: Record<string, string[]>;
  itemToEventId: Record<string, string>;
  items: TimelineItemRecord[];
}

export function buildTimelineItems(events: TimelineEvent[], categories: TimelineCategory[]): BuiltTimelineData {
  const itemToEventId: Record<string, string> = Object.create(null);
  const eventToItemIds: Record<string, string[]> = Object.create(null);
  const items: TimelineItemRecord[] = [];

  const categoryById = new Map(categories.map(category => [category.id, category]));
  for (const event of events) {
    const baseClassName = "timeline-item";
    const category = categoryById.get(event.category);
    const style = category ? categoryStyle(category) : undefined;
    const itemIds: string[] = [];

    if (event.renderAsContextBand) {
      const bandId = `${event.id}--band`;
      const labelId = `${event.id}--label`;

      items.push({
        id: bandId,
        group: event.group,
        content: "",
        subgroup: `${event.category}-background`,
        start: event.start,
        end: event.end,
        type: "background",
        className: `${baseClassName} timeline-item-background`,
        style,
        title: ""
      });

      items.push({
        id: labelId,
        group: event.group,
        content: buildLabelMarkup(event),
        subgroup: event.category,
        start: event.start,
        type: "point",
        className: `${baseClassName} timeline-item--external-label timeline-item--external-point`,
        style,
        title: ""
      });

      itemToEventId[bandId] = event.id;
      itemToEventId[labelId] = event.id;
      itemIds.push(bandId, labelId);
    } else {
      items.push({
        id: event.id,
        group: event.group,
        content: buildLabelMarkup(event),
        subgroup: event.category,
        start: event.start,
        end: event.end,
        type: event.type,
        className: getItemClassName(event, baseClassName),
        style,
        title: ""
      });

      itemToEventId[event.id] = event.id;
      itemIds.push(event.id);
    }

    eventToItemIds[event.id] = itemIds;
  }

  return { eventToItemIds, itemToEventId, items };
}

