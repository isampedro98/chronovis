# chronovis-react-kit

React toolkit for comparative historical and editorial timelines. Supports arbitrary tracks and categories, point/range events, contextual bands, zoom, search, filters, list view, details and source bibliography.

**Status:** 0.1.0-beta.1 release candidate, not yet published to npm. UI defaults are Spanish; full localization and dark theme are future work.

## Install after the first npm beta release

```sh
npm install chronovis-react-kit@beta vis-timeline
npx chronovis-react-kit@beta init ChronovisExample.tsx
```

Requires React 19, React DOM 19 and Node.js 20+ for development/CLI. The CLI creates a sample component without overwriting files, installing packages or modifying your application.

Until publication, build and install a local tarball from the repository:

```sh
npm ci
npm run build:kit
npm pack ./packages/chronovis-react-kit
# in an existing React application:
npm install /path/to/chronovis-react-kit-0.1.0-beta.1.tgz vis-timeline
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
| `timelineTabLabel`, `bibliographyTabLabel` | Custom tab labels |

Types and utility functions are exported from the package root. Point/range items can override label placement using `labelPlacement: "external"`. Context bands require a valid start/end range. Dates are interpreted in UTC by date formatting helpers; range membership is inclusive. The bibliography covers the full supplied dataset, not just filtered events.

## Theming

Customize CSS variables on the instance (e.g. wrap it and target its `.chronovis-comparative`):

```css
.my-timeline .chronovis-comparative {
  --chronovis-surface: #f6f2e9;
  --chronovis-border: #c8c3bb;
  --chronovis-ink: #22333b;
  --chronovis-muted: #52636b;
  --chronovis-accent: #215d63;
}
```

Canvas category colors are supplied by data, not predefined historical categories. The dense desktop canvas supports horizontal scrolling on small screens; list mode provides an alternative for mobile.

## Contributing

Run the repository's `npm run check` from its root. See root AGENTS.md and docs/RELEASING.md. [MIT License](LICENSE). Third-party dependencies retain their own licenses.
