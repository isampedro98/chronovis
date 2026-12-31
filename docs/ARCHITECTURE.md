# Architecture

## Dependency direction

```text
Next.js demo (src)
  -> public Chronovis types and components
     -> TimelineExplorer / TimelineEventList / TimelineModal / TimelineLegend
     -> TimelineBlock + TimelineWindowControls
        -> items / labels / dates / periods / search helpers
        -> vis-data + vis-timeline (client-only runtime)
```

No imports from the kit back into the demo. The demo owns period titles, historical labels and citations. Each package layer has distinct responsibilities; the renderer adapts domain items into vis records and maps synthetic context-band IDs back to domain IDs.

`ComparativeTimeline` owns selection, filters, view type and tabs. Filtering uses a memoized search index (rebuild when immutable event input changes). Visible relationship highlighting uses an adjacency map rather than scanning all events for each event. Date formatters use a bounded cache. Filtering changes the visible event set, while the event modal and bibliography resolve against the full dataset. `TimelineBlock` owns the underlying timeline instance and current window. Zoom is constrained by period limits. `TimelineLocaleProvider` scopes translated UI text and date formatting per instance. Optional callbacks expose filters, view, tab and selection; selection can be controlled by the consumer. The detail renderer retains the native dialog title and accessible dismissal.

## CSS

The `base.css` entry point imports scoped tokens, layout, canvas overrides, details and explorer styles. Category colors are passed in hexadecimal form to the renderer. Editorial hero styling stays in the demo. Do not add dataset identifiers to kit styles.

## Distribution

The demo resolves source through tsconfig aliases for fast iteration. The npm package uses compiled CommonJS and native ESM with corresponding TypeScript declarations with copied CSS, bin entry and license. The CLI is a dependency-free Node scaffold tool. Publishing is manual, never a side effect of demo deploy.

## Next steps

- Extract timeline lifecycle and DOM decoration further into hooks, cover resize/zoom and cleanup with browser tests.
- Filtering now updates the existing timeline dataset when its period remains mounted; preserve zoom across temporary period unmounts as a possible follow-up. Dense windows use explicit group counts until narrowed; lists page all matches.
- Extend localization beyond the built-in EN/ES strings and axis languages; additional nonhistorical examples.
- Verify estimated contrast and responsive behavior for more datasets. Semantic dataset validation now runs against the demo in CI; add CI coverage for packaged consumer bundlers.

## Demo localization

The static Pages demo uses a client locale provider, initialized to English during prerender and resolved from browser language or a persisted explicit choice after hydration. The shared shell and editor vocabulary is in `src/lib/demo-i18n.ts`. The historical atlas overlays English presentation text using stable IDs, leaving the Spanish editorial dataset, dates, relationships and citations intact. The playground retains a separately configurable preview locale and does not translate user-created or imported project data. Low-level interchange diagnostics from the published kit remain in their original language. None of this requires a new npm package release.
