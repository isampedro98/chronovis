# Performance baseline — 0.3.0-beta.1

## Reproduce

```sh
npm ci
npm run benchmark:kit
```

The deterministic script generates 100, 1,000 and 10,000 events across three tracks with two sparse relationships per event. It warms each operation once and reports the median of seven samples in milliseconds. Search batches contain six queries (including empty, category, date and accent-insensitive searches). The indexed results are compared against one-off results; relationship maps are compared against a reference nested scan, including order. The index build cost is reported separately. No runtime timing threshold is enforced in CI (shared-runner noise).

To compare against the previous version, build 0.2.0-beta.1 (commit `b27cbf1d5ebf9e1eb6eab62dc436787c5f7b4a2b`) and point `CHRONOVIS_BENCH_DIST` to its compiled kit dist folder when running `node scripts/benchmark-kit.cjs`. The benchmark uses a reference implementation of the previous nested relationship scan when no exported relationship helper exists.

## Observed results

Local Linux x64, Node v24.24.0, 2026-12-29. Milliseconds, median of seven, warm runs (not a guarantee).

| Events | Old direct search (6 queries) | Index build | Indexed search (6 queries) | Old relationship scan (reference) | New adjacency map | Old date formatting | Cached date formatting |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 0.817 | 0.383 | 0.042 | 0.424 | 0.079 | 5.601 | 0.289 |
| 1,000 | 8.023 | 2.309 | 0.261 | 12.515 | 0.427 | 46.735 | 1.464 |
| 10,000 | 88.747 | 24.918 | 1.492 | 1351.010 | 4.551 | 501.070 | 13.884 |

At 10,000 events the indexed batch plus its initial build took about 26.4 ms versus 88.7 ms previously; subsequent batches reuse the index. The graph changes from repeated full scans to O(events + relationship references) time and space for valid unique IDs. Cached date formatting uses at most 96 formatter entries. Mapping inputs to vis items measured 11.790 ms before and 8.505 ms after at 10,000; this is not evidence of a significant item-mapping speedup.

## Scope and limitations

These measurements exclude React rendering, DOM/vis-timeline layout, memory profiling, interaction latency and network/bundle loading. Cached search increases memory use by storing normalized text and timestamps. Benchmark browser startup, typing, zoom, layout, memory, and filtered instance recreation separately before claiming acceptable interactive performance at 10,000 events. Assess CommonJS versus ESM and verify Vite as separate milestones. The historical dataset is unchanged; the validation script verifies its references and dates in CI.

## 0.3.0-beta.2 — bundle and browser exploration

Fixture: [benchmarks/browser](../benchmarks/browser/README.md). Vite 7.3.8,
React 19.2.6, vis-timeline 7.7.4, Linux x64, Node 24.24.0. The same consumer
was built against the packed CommonJS-only 0.3.0-beta.1 and the dual-format
0.3.0-beta.2. Vite emitted informational warnings about client directives in
its client-only build and about the large standalone renderer chunk.

| Consumer scenario | CommonJS-only (gzip kB JS) | ESM (gzip kB JS) |
|---|---:|---:|
| Date utility only | 226.89 | 0.74 |
| Complete timeline, initial chunk | 286.15 | 69.58 |
| Complete timeline, all JS chunks | 286.15 | 283.42 |

Initial bundle excludes asynchronous vis-data (44.80 kB gzip) and standalone
renderer (169.04 kB gzip). They are still loaded when the timeline mounts;
the aggregate reduction is small. This is code splitting/tree-shaking, not
a 75% reduction of the entire renderer. The distributable itself grew because
it includes both formats.

Browser measurements were obtained in Chromium using the initial beta.2
candidate before the final CSS baseline-alignment adjustment. Median of three
trials for 100 and 1,000 events; single exploratory trial at 10,000 list
events. No successful 10,000-event dense canvas result within the 65-second
external process limit for the large cases. Times are milliseconds.

| events | view | mount | search | used JS heap MiB | DOM nodes |
|---:|---|---:|---:|---:|---:|
| 100 | list | 68.8 | 42.5 | 2.65 | 1,335 |
| 100 | timeline | 161.4 | 54.4 | 5.21 | 1,463 |
| 1,000 | list | 131.7 | 54.1 | 4.72 | 12,135 |
| 1,000 | timeline | 1074.4 | 217.4 | 9.10 | 12,038 |
| 10,000 | list | 1278.9 | 234.7 | 24.59 | 120,135 |
| 10,000 | timeline | no sample | — | — | — |

These are exploratory mount-to-observable-DOM and interaction timings, not
complete page loads or total memory use. Dense overlap makes vis-timeline
stacking expensive even after kit CPU optimizations. Next: window-aware
item limiting/virtualization, preserve overview counts and related links,
profile layout/stacking and list virtualization. Do not claim support for
10,000 simultaneously visible events until measured.

## 0.3.0-beta.4 — window-aware density summaries and paginated lists

Same Vite 7.3.8 / React 19.2.6 / vis-timeline 7.7.4 fixture, Chromium, Node 24.24.0,
Linux x64; three trials per case in the same environment on 2026-12-30. Baseline
is the packed beta.2 (pre-adaptive-height) and candidate is beta.4. Runs were
sequential rather than interleaved, so timings remain exploratory. Old 10,000-event
canvas was not retried because the previous benchmark timed out; no baseline
number is asserted for it.

| Events | View | Old mount ms | New mount ms | Old DOM nodes | New DOM nodes | New mode |
|---:|---|---:|---:|---:|---:|---|
| 100 | list | 331.4 | 200.4 | 1,335 | 1,335 | individual |
| 100 | timeline | 481.1 | 529.2 | 1,463 | 1,463 | individual |
| 1,000 | list | 799.3 | 174.8 | 12,135 | 1,353 | paginated |
| 1,000 | timeline | 2630.2 | 336.5 | 12,038 | 311 | summary |
| 10,000 | list | 2705.1 | 206.7 | 120,135 | 1,353 | paginated |
| 10,000 | timeline | not measured | 248.1 | — | 311 | summary |

| Events | View | Old search ms | New search ms | Old used JS heap MiB | New used JS heap MiB |
|---:|---|---:|---:|---:|---:|
| 100 | list | 146.4 | 93.7 | 2.65 | 2.66 |
| 100 | timeline | 98.3 | 129.1 | 5.24 | 5.25 |
| 1,000 | list | 182.7 | 87.6 | 4.72 | 2.98 |
| 1,000 | timeline | 575.1 | 100.7 | 9.10 | 4.94 |
| 10,000 | list | 615.6 | 134.6 | 24.59 | 5.81 |
| 10,000 | timeline | — | 114.6 | — | 8.88 |

The list now mounts no more than 100 rows by default, with all matches accessible
by paging and searching. At 10,000 events the measured list had 98.9% fewer DOM
nodes and 76.4% less used JS heap. Timeline mode draws at most 300 events per
period/window by default. Above that density the count by track is shown explicitly,
the timeline axis remains usable, and users can zoom, pan, filter or open the list.
This changes the rendering workload, **not** the speed of drawing 10,000 individual
events. In the 10,000-event fixture, zooming seven times reached a window with
individual items (132 rendered vis-item elements, including marker nodes).
If events coincide too densely even at minimum zoom, use filters or the list.
The event limit and page size can be configured; large limits may be slow.

A real demo smoke test verified the same renderer DOM instance and window
dates survive a filter with the period still mounted. Periods that unmount
(e.g., no matches or a view switch) reset when remounted. The 100-event canvas
measurement was slightly slower, and we make no claim of a small-dataset
speedup. The comparison measures observable DOM mount and search, not complete
network load or native/GPU memory.
