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
