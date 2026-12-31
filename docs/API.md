# React kit API

The stable entry point is `chronovis-react-kit` (ESM or CommonJS); load `vis-timeline/styles/vis-timeline-graph2d.css` and `chronovis-react-kit/styles/base.css` once (in this order). React and React DOM 19 are peer dependencies. The CLI requires Node 20 or newer. The interactive canvas initializes in the browser; pure data helpers and initial React markup can be used on the server. In Next.js, put interactive callbacks in a client component.

## Data model

`TimelineDataset` contains arrays of `TimelineGroup`, `TimelineCategory`, `TimelinePeriod`, `TimelineEvent` and optional `TimelineSource`. `EditableTimelineDataset` is the mutable interchange equivalent.

- IDs are nonempty and unique within each collection; references use IDs, not labels.
- Groups contain `id`, `content`, optional `className` and `order`. Categories contain `id`, `label`, `track` (group ID), `color` and `textColor` (hexadecimal CSS colors).
- Periods contain `id`, `title`, `rangeStart`, `rangeEnd`, optional `description` and `contextNote`.
- Events contain `id`, `title`, `group`, `category`, `type` (point/range), `start`, `summary` and `relatedEventIds`. Optional fields: `end`, `shortTitle`, `labelPlacement: "external"`, `renderAsContextBand`, `isOngoing`, `sourceIds`. Ranges and context bands require an end; ongoing events still have a concrete display endpoint. Date strings use YYYY, YYYY-MM or YYYY-MM-DD. Period intersection is inclusive.
- Sources contain `id`, `title`, `publisher`, `url`, optional `fullTitle` and `kind`. Links must be absolute HTTP(S) URLs without embedded credentials; invalid links are not rendered as links.

For untrusted data, call `parseTimelineDataset(value)`, `importTimelineJson(text)` or `importTimelineCsv(text)`. Each returns `{ ok: true, dataset }` or `{ ok: false, issues }`. Each issue includes `code`, `path`, `message`. `validateTimelineDataset(dataset)` checks semantic integrity of already typed data; it does not validate arbitrary object shapes. `exportTimelineJson(dataset)` and `exportTimelineCsv(dataset)` return strings. See [format specification](DATA_INTERCHANGE.md). Replace arrays rather than mutating them in place, so memoized indexes update.

## ComparativeTimeline

Pass `categories`, `events`, `groups`, `periods`, and optionally `sources` and `sourceKindLabels`. These are all data props.

| Prop | Default / behavior |
| --- | --- |
| showLegend, showExplorer, showBibliography, showEventDetails | true; independently hide these features |
| defaultView | timeline; alternatively list (requires explorer) |
| selectedEventId | omitted = uncontrolled; string or null = controlled |
| defaultSelectedEventId | null; initial uncontrolled selection |
| onEventSelect | called with event or null on user selection/close; controlled callers must update selectedEventId |
| onFiltersChange | query, category ID, period ID; empty strings mean no filter |
| onViewChange, onTabChange | timeline/list and timeline/bibliography respectively; notifications, not controlled props |
| maxVisibleEvents | 300 individual events per period/window; dense windows display a summary |
| listPageSize | 100 events per accessible list page |
| locale, messages | es-AR; English fallback for other locales; partial message overrides |
| theme | light; dark or system |
| className, style | applied to the outer wrapper |
| timelineTabLabel, bibliographyTabLabel | localized default labels |
| renderEventDetails | optional custom renderer; receives event, category, relatedEvents, sources, onClose, onSelectEvent |

```tsx
import { useState } from "react";
import { ComparativeTimeline, type EditableTimelineDataset } from "chronovis-react-kit";
import "vis-timeline/styles/vis-timeline-graph2d.css";
import "chronovis-react-kit/styles/base.css";

export function ProjectTimeline({ dataset }: { dataset: EditableTimelineDataset }) {
  const [selected, setSelected] = useState<string | null>(null);
  return <ComparativeTimeline {...dataset} locale="en-US" theme="system"
    selectedEventId={selected} onEventSelect={event => setSelected(event?.id ?? null)}
    style={{ "--chronovis-bar-height": "22px" }} />;
}
```

Select events with pointer or keyboard, close the modal with Escape, and use the list view as an alternative to the spatial canvas. Host applications are responsible for readable custom category colors, accessible custom details and surrounding page landmarks.

## Smaller components and helpers

- `TimelineBlock`: one period; events, categories, groups, title, description, rangeStart, rangeEnd, onSelect; optional contextNote, maxVisibleEvents, onOpenList.
- `TimelineModal`: event or null, onClose, onSelectEvent; optional category, relatedEvents, sources, renderEventDetails.
- `TimelineLegend`, `SourcesBibliography`: inspect the exported declaration for their props; bibliography receives entries, optional title/description/countLabel/consultLabel.
- `TimelineLocaleProvider` and `useTimelineLocale`: share locale/messages with individually mounted components.
- `formatTimelineDate`, `formatTimelineEventDate`, `getTimelineEventDurationMs`, `shouldUseExternalLabel`, `getTimelineDisplayLabel`: date and label utilities.
- `intersectsPeriodRange`, `filterTimelineEvents`, `createTimelineSearchIndex` (reusable index with filter method): date intersection and accent-insensitive search.
- `DEFAULT_LOCALE`, `resolveTimelineLocale`, `getTimelineMessages`: localization helpers.
- `MAX_DATASET_CHARS`: import size limit in characters. CSV safeguards formula-like text on export; spreadsheet re-saving may alter escapes.

The shipped TypeScript declarations are the detailed signature reference. Internal dist paths, vis-timeline instances and CSS implementation classes are not public contracts. For supported theming use the `--chronovis-*` tokens (surface, canvas, border, ink, muted, accent, accent-text, subtle, note, note-ink, note-border, grid, canvas-min-height, bar-height, bar-radius). See [performance notes](PERFORMANCE.md) for dense data and [release process](RELEASING.md).
