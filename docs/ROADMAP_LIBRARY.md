# Public library roadmap

## Package

`chronovis-react-kit` is a React toolkit for interactive comparative timelines using vis-timeline: multiple groups, historical periods, internal and external labels, editorial tooltips, detail dialogs, optional legend and bibliography.

The reusable package lives in `packages/chronovis-react-kit` and includes the public types, date/label/period helpers, timeline blocks, modal, legend, bibliography, comparative component and scoped CSS. The demo in `src/` owns editorial content, the historical dataset, locale overlays and playground.

## Public API

Keep the high-level component small and configurable:

```tsx
<ComparativeTimeline
  categories={categories}
  events={events}
  groups={groups}
  periods={periods}
  sources={sources}
  sourceKindLabels={sourceKindLabels}
/>
```

Core types: `TimelineEvent`, `TimelineSource`, `TimelineGroup`, `TimelinePeriod`, and `TimelineCategory`. The stable kit must remain independent of Next.js, provide solid visual defaults and reusable styles, encapsulate vis-timeline, allow progressive customization, and ship with a working demo. See [API reference](API.md).

## Milestones

- **0.1.x beta:** comparative visualization, filters, search, list, details, CLI and package build.
- **0.2.x beta:** arbitrary tracks, configurable localization, themes, callbacks and custom details.
- **0.3.x beta:** indexed search, cached date formatting, linear relation graph, validation and benchmarks; ESM/CommonJS, window-aware density summary, zoom, dataset updates and paginated list.
- **0.4.x beta:** mobile canvas slider, developer playground, JSON/CSV import/export, visual editor and local project persistence.
- **Kit 1.0.0:** first stable npm publication, API documentation, security and accessibility preflight, packaged consumer and CLI verification.
- **Demo 0.5.0-beta.1:** bilingual demo and playground, persisted site language, and reusable-library-focused documentation. Kit remains 1.0.0.

## Future work

- Add further nonhistorical examples and adoption-focused documentation.
- Expand automated consumer integration tests, accessibility, security and compatibility coverage, test extreme event densities and maintain traceable performance benchmarks.
- Evaluate advanced relation/source editing, image export and advanced CLI commands.
- Evaluate additional translations without changing the stable kit's default locale unexpectedly.

Original code is MIT; dependencies and third-party sources retain their rights. See [licensing](LICENSING.md). Keep the API small and stable and independently version the kit and demo.
