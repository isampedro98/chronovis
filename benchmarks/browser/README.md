# Browser and bundle benchmark

Use a fresh temporary directory rather than installing dependencies in the demo.
From the repository root, pack the kit, copy this directory's fixture files into
another directory, then install the tarball alongside pinned consumer versions:

```sh
npm pack ./packages/chronovis-react-kit
# In a separate temporary directory containing the fixture:
npm init -y
npm install react@19.2.6 react-dom@19.2.6 vis-timeline@7.7.4 vite@7.3.8 /absolute/path/chronovis-react-kit-0.3.0-beta.4.tgz
npx vite build --mode utility
npx vite build
npx vite preview --host 127.0.0.1 --port 4173
```

Utility mode imports just the date formatter; compare JS sizes from the Vite
output. The regular build uses the complete timeline and reports initial and
dynamic chunks. Repeat with an earlier tarball and the same dependencies.

Install Python Playwright and Chromium (`pip install playwright`, then
`python -m playwright install chromium`) if needed. With the built fixture
served locally run `python measure.py`. Set `CHROMOVIS_BENCH_URL`,
`CHRONOVIS_BENCH_SIZES=100,1000,10000`, `CHRONOVIS_BENCH_VIEWS=list,timeline`,
`CHRONOVIS_BENCH_SAMPLES=3`, or `CHRONOVIS_BENCH_TIMEOUT=30000` to customize.
`CHROMIUM_EXECUTABLE` is optional for a local headless binary. Use an external
process timeout for very dense datasets because renderer layout can block the JS
thread. A timeout or missing sample is a failure to obtain a result, not zero ms.

The dataset spans 50 years with three tracks, repeated dates, 25% ranges and two
relationships per event. Initial mount is measured from before React render to
observable item insertion plus two animation frames, not overall network
navigation or full layout completion. Search measures typing and matching DOM
updates. Heap is **used JS heap after requested GC**, and DOM node counts include
all retained nodes, not total process or GPU memory. Item counts are DOM nodes
(the renderer may generate multiple per event). Results depend on density,
machine, viewport (1440×1000), engine and versions.

From beta.4 the default list mounts at most 100 rows and a window above 300 events uses a density summary. The harness reports the mode (individual, paginated, summary) explicitly. Compare mount times together with mode and DOM counts, not as equivalent rendering work. Run `python smoke-window.py` against the beta.4 fixture to verify the overview, zoom-to-detail, reset, list pagination and selection.

Run the Next.js demo locally (`npm run dev` or a production build with
`npm start`), then `python smoke-mobile.py` to verify the physical canvas
slider on a 390px touch viewport, keyboard endpoints, native scroll sync,
independent date window, playground settings, and disappearance when the
canvas fits on desktop. Override `CHRONOVIS_DEMO_URL` for another host or
GitHub Pages base path.

For the data editor, run `python smoke-editor.py` against the running demo
(`CHRONOVIS_DEMO_URL` optional). Covers invalid drafts, file imports, actual
JSON/CSV downloads and reimports, search/details, source links, literal group
labels and mobile overflow.

Run `python smoke-interaction.py` against the packed Vite fixture to check canvas keyboard selection, category/period filters and the empty state.
