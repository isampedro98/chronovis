# Changelog

## Demo 0.5.0-beta.1 / Kit unchanged (1.0.0)

- English-first repository README and published npm/release links.
- English and Spanish demo shell, atlas display translations, browser language detection and persistent language selector. Localized playground editor, settings and feedback; project data and npm kit remain unchanged.

## Kit 1.0.0 / Demo unchanged (0.4.0-beta.3)

- First stable kit version: comparative timelines, point and range events, context bands, zoom/pan, search, filters, accessible list and details, bibliography, theme tokens, locale overrides and React integration callbacks.
- JSON/CSV import and export with validation; CLI scaffolding; native ESM and CommonJS, TypeScript declarations and scoped CSS.
- MIT license; independent demo version. Finalized public API and package metadata for the first npm release.

## Demo unchanged (0.4.0-beta.3) / Kit 0.9.0-beta.1

- Pre-1.0 API reference, source-link policy and semantic validation; safe lookup for prototype-like IDs and missing references.
- Move focus to the detail title when opening or navigating between related events, retaining opener focus restoration.

## Demo 0.4.0-beta.3 / Kit unchanged (0.4.0-beta.2)

- Visual event editor for creating, updating and deleting point/range events; create groups/categories and automatic periods from blank projects, retain advanced metadata.
- Browser-local persistence of applied data and appearance with validated restoration and failure feedback. JSON/CSV remains available for advanced editing and backup.

## Demo 0.4.0-beta.2 / Kit 0.4.0-beta.2

- Browser-only dataset editor, local JSON/CSV import, validation, explicit apply, export, CSV template and custom previews.
- Public JSON/CSV interchange helpers, canonical multi-record CSV and simple event CSV inference. Reject unsafe source URLs and render group names as text.

## Demo 0.4.0-beta.1 / Kit 0.4.0-beta.1

- Synchronized horizontal canvas slider when the canvas overflows, independently of the temporal zoom/pan controls. Larger touch targets and configurable minimum canvas width.
- Start developer playground with two fictional datasets, live theme/locale/bar style/legend controls and generated React code. JSON import and further examples remain future work.

## Demo 0.3.0-beta.4 / Kit 0.3.0-beta.4

- Window-aware renderer with explicit density summaries above the configurable event limit; preserve overlapping ranges and exact counts.
- Reuse timeline instances for filtering; keep zoom on mounted periods.
- Accessible paginated event list and narrower zoom limits for dense data.

## Demo 0.3.0-beta.3 / Kit 0.3.0-beta.3

- Let the timeline canvas follow the renderer’s track height instead of reserving a fixed 500px per period. Keep a configurable minimum height.

## Demo 0.3.0-beta.2 / Kit 0.3.0-beta.2

- Slimmer capsule-shaped range bars, configurable height and radius; prevent hover scaling from stretching dates.
- Native ESM and CommonJS exports, separate declarations, lazy renderer chunks, and parity tests.
- Reproducible Vite browser and bundle performance fixture; measured dense timelines and documented rendering limits.

## Demo 0.3.0-beta.1 / Kit 0.3.0-beta.1

- Reuse normalized search index across queries and cache locale-specific date formatters (bounded size).
- Replace quadratic relationship scans with a linear adjacency map; skip period partitioning in list view.
- Add semantic dataset validation and verify the demo dataset in the test suite.
- Add reproducible synthetic CPU benchmarks for 100, 1,000 and 10,000 events.
- Reserve first npm publication for stable kit 1.0.0.

## Demo 0.2.1-beta.1 / Kit 0.2.0-beta.1

- Built-in Spanish and English UI localization; BCP 47 dates, sorting and overrideable messages.
- Scoped light, dark and system themes, demo theme selector and customizable CSS tokens.
- Controlled/uncontrolled selection, callbacks for filters, view and tabs, optional internal details and custom detail rendering.
- Added unit and server-rendering coverage for localization, multiple tracks, custom details and theme configuration.
- Relicense original Chronovis code under MIT with owner approval; clarify third-party rights and retain the historical GPL-3.0 record.

## Demo 0.2.0-beta.1 / Kit 0.1.0-beta.1

- Editorial atlas header with compact methodology and dataset-derived metrics.
- Search, period/category filters, list view and explicit zoom controls.
- Keyboard-accessible native detail dialog and source links.
- Reusable arbitrary category colors/track legend; dataset-specific label overrides live in demo data.
- Extracted item builder, search helper, explorer, list and window controls. Split CSS into focused modules.
- Built package with public JS/types/CSS exports, GPL license, and non-overwriting CLI scaffold.
- Added contributor instructions, unit tests, CI checks, architecture and release checklist.

Not yet published; browser performance, renderer lifecycle improvements and ESM compatibility remain planned.
