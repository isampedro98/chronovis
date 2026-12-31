# chronovis-react-kit

React toolkit for comparative historical and editorial timelines. Supports arbitrary tracks and categories, point/range events, contextual bands, zoom, search, filters, list view, details and source bibliography.

**Status:** 0.9.0-beta.1 development candidate, not yet published to npm. Spanish and English UI translations, locale-specific dates, custom message overrides, light/dark/system themes and integration callbacks are available.

## Install after the first stable npm release (1.0.0)

```sh
npm install chronovis-react-kit@1.0.0 vis-timeline
npx chronovis-react-kit@1.0.0 init ChronovisExample.tsx
```

Requires React 19, React DOM 19 and Node.js 20+ for development/CLI. The CLI creates a sample component without overwriting files, installing packages or modifying your application.

Until publication, build and install a local tarball from the repository:

```sh
npm ci
npm run build:kit
npm pack ./packages/chronovis-react-kit
# in an existing React application:
npm install /path/to/chronovis-react-kit-0.9.0-beta.1.tgz vis-timeline
```

## Quick start

Import both stylesheets once at your application's CSS entry point (in Next.js, import in the root layout):

```tsx
import "vis-timeline/styles/vis-timeline-graph2d.css";
import "chronovis-react-kit/styles/base.css";
```

```tsx
"use client";
import { ComparativeTimeline, type TimelineEvent } from "chronovis-react-kit";

const groups = [{ id: "science", content: "Science" }, { id: "industry", content: "Industry" }];
const categories = [{ id: "research", label: "Research", track: "science", color: "#215d63", textColor: "#ffffff" }];
const periods = [{ id: "decade", title: "Example decade", rangeStart: "2000-01-01", rangeEnd: "2010-12-31" }];
const events: TimelineEvent[] = [{
  id: "discovery", title: "Example discovery", group: "science", category: "research",
  type: "point", start: "2005-01-01", summary: "Describe the event here.", relatedEventIds: []
}];

export default function Example() {
  return <ComparativeTimeline categories={categories} events={events} groups={groups} periods={periods} showBibliography={false} />;
}
```

## API

| Prop | Meaning |
|---|---|
| `groups` | Track definitions (unique ID, display content, optional order) |
| `categories` | Color legend; track must match a group ID. Use hexadecimal colors. |
| `events` | Unique ID, title, group, category, start, type, summary, and related-event IDs |
| `periods` | One or more inclusive date windows |
| `sources` | Optional source catalog referenced by event source IDs |
| `sourceKindLabels` | Optional mapping of source type to display label |
| `showLegend`, `showBibliography`, `showExplorer` | Enable or disable optional UI (default true) |
| `timelineTabLabel`, `bibliographyTabLabel` | Custom tab labels (take precedence over locale messages) |
| `locale`, `messages` | BCP 47 locale for dates and sorting; optional partial `TimelineMessages` overrides |
| `theme` | `light` (default), `dark`, or `system` following the user's OS |
| `className`, `style` | Root styling, including CSS custom properties |
| `selectedEventId` | Controlled selection (string or null); omit for internal selection |
| `defaultSelectedEventId`, `defaultView` | Initial uncontrolled selection and timeline/list view |
| `onEventSelect` | Selected event object or null on deselection/dismissal |
| `onFiltersChange`, `onViewChange`, `onTabChange` | User interaction notifications |
| `maxVisibleEvents`, `listPageSize` | Individual event limit per window (300) and accessible list page size (100) |
| `showEventDetails`, `renderEventDetails` | Disable internal dialog or replace its content while retaining accessible header/close button |

Types and utility functions are exported from the package root. Point/range items can override label placement using `labelPlacement: "external"`. Context bands require a valid start/end range. Dates are interpreted in UTC by date formatting helpers; range membership is inclusive. The bibliography covers the full supplied dataset, not just filtered events.

## Localization and integration

The default locale remains `es-AR`. All kit UI labels have built-in Spanish and English translations. Other valid locales use English controls by default, but localized date formatting and sorting; override messages to translate your UI. The vis canvas axis uses Spanish or English. Event content and citation metadata are your own data and are not translated.

```tsx
<ComparativeTimeline
  groups={groups}
  categories={categories}
  events={events}
  periods={periods}
  locale="en-GB"
  messages={{ explorerTitle: "Browse milestones" }}
  theme="system"
  selectedEventId={selectedId}
  onEventSelect={event => setSelectedId(event?.id ?? null)}
  onFiltersChange={filters => console.log(filters)}
  renderEventDetails={({ event, category, relatedEvents, sources, onClose, onSelectEvent }) => (
    <p>{event.summary}</p>
  )}
/>
```

`selectedId` is React state held by the consumer. In controlled mode, update it in the callback; an externally changed selection does not itself fire the callback. Callbacks are notifications on user interactions, not on initial render. Set `showEventDetails={false}` if you render an external detail panel. For separately mounted components use `TimelineLocaleProvider`.

## Theming

Select a theme with `theme="light"`, `theme="dark"`, or `theme="system"`. Customize CSS variables on the instance (e.g. wrap it and target its `.chronovis-comparative`):

```css
.my-timeline .chronovis-comparative {
  --chronovis-surface: #f6f2e9;
  --chronovis-border: #c8c3bb;
  --chronovis-ink: #22333b;
  --chronovis-muted: #52636b;
  --chronovis-accent: #215d63;
  --chronovis-canvas-min-height: 96px;
  --chronovis-bar-height: 26px;
  --chronovis-bar-radius: 999px;
}
```

The canvas grows and shrinks to the rendered tracks, with a configurable minimum height. Range bars default to a compact, capsule-shaped surface. The height token is a minimum, and text retains its readable size. Canvas category colors are supplied by data, not predefined historical categories. Choose contrasting category foreground/background combinations suitable for your theme. The dense desktop canvas supports horizontal scrolling on small screens; list mode provides an alternative for mobile.

## Large datasets

By default, at most 300 events per period/window are drawn individually. Above the limit the canvas displays an explicit summary with counts by track, and controls can narrow the window down to a day. Events spanning the window remain included. Search/filter results are never truncated; list view pages all matches (100 per page). Filters update the existing renderer when the period stays mounted, preserving its window. Switching views or hiding an entire period remounts it. The thresholds are configurable with `maxVisibleEvents` and `listPageSize`; increasing them can make dense layouts slow.

## Module formats

The package supplies native ESM for imports and CommonJS for require, with separate TypeScript declarations. Prefer ESM for tree-shaking and asynchronous renderer loading. Use one module format consistently per application to avoid separate React context instances. Vite and Next.js consumers are tested with the packed artifact.

## Data validation and performance

`validateTimelineDataset({ events, categories, groups, periods, sources })` returns structured issues (`code`, `path`, `message`) for duplicate IDs, invalid ISO calendar dates, missing or reversed ranges, broken references, track mismatches, invalid colors and renderer ID collisions. It checks **typed** data semantics, not arbitrary JSON shapes. Providing no source catalog skips source-reference checks. Validation is opt-in and does not mutate data.

For repeated searches outside the component, use `createTimelineSearchIndex(events).filter(query, category, period)`. Rebuild when event inputs change. Treat event arrays and fields as immutable: `ComparativeTimeline` memoizes its index by array identity. For one-off search use `filterTimelineEvents`. The benchmark measures CPU operations, not browser rendering; no large-dataset rendering guarantee is made.

## Contributing

Run the repository's `npm run check` from its root. See root AGENTS.md and docs/RELEASING.md. [MIT License](LICENSE). Third-party dependencies retain their own licenses.

### Horizontal navigation on small screens

When the canvas is wider than its container, a touch-friendly horizontal slider
appears immediately below it. This moves the physical canvas without changing
the selected dates or zoom. Native scrolling and keyboard arrows remain
available; the slider stays synchronized with scroll and resize. The date
slider above the timeline remains independent and pans the time window after
zooming in. Set `--chronovis-canvas-min-width` (default `960px`) to tune the
minimum readable chart width. A smaller value may truncate event labels on phones.

### Data interchange

The package exports `parseTimelineDataset`, `importTimelineJson`, `importTimelineCsv`, `exportTimelineJson`, `exportTimelineCsv` and the `EditableTimelineDataset` type. Import results are discriminated by `ok` and contain either a typed dataset or validation issues with paths. JSON retains the complete schema; CSV supports canonical typed record rows and simple event tables. See the [format specification](https://github.com/isampedro98/chronovis/blob/main/docs/DATA_INTERCHANGE.md).

See the [public API reference](https://github.com/isampedro98/chronovis/blob/main/docs/API.md) for data contracts, selection, callbacks, theming and validation.
