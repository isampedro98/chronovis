// Deterministic synthetic dataset; measures CPU work, not browser rendering.
const { performance } = require("node:perf_hooks");
const { resolve } = require("node:path");
const assert = require("node:assert/strict");
const dist = resolve(process.env.CHRONOVIS_BENCH_DIST || "packages/chronovis-react-kit/dist");
const { filterTimelineEvents, createTimelineSearchIndex } = require(resolve(dist, "lib/search"));
const { buildTimelineItems } = require(resolve(dist, "lib/items"));
const { formatTimelineDate } = require(resolve(dist, "lib/date"));
let buildRelatedEventMap;
try { ({ buildRelatedEventMap } = require(resolve(dist, "lib/relations"))); } catch (error) { if (error.code !== "MODULE_NOT_FOUND") throw error; }
function oldRelatedEventMap(events) {
  const ids = new Set(events.map(e=>e.id));
  return new Map(events.map(event=> {
    const related = new Set(event.relatedEventIds.filter(id=>ids.has(id)));
    for (const candidate of events) if (candidate.id !== event.id && candidate.relatedEventIds.includes(event.id)) related.add(candidate.id);
    related.delete(event.id); return [event.id, Array.from(related)];
  }));
}
const groups = ["research", "engineering", "culture"];
const categories = groups.map(id => ({ id, label: id, track: id, color: "#215d63", textColor: "#ffffff" }));
const period = { id: "p", title: "Period", rangeStart: "1985-01-01", rangeEnd: "2005-12-31" };
function dataset(n) {
  return Array.from({ length: n }, (_, i) => {
    const year = 1970 + i % 50;
    return { id: "e" + i, title: "Investigación científica " + i, shortTitle: "Milestone " + i,
      group: groups[i % 3], category: groups[i % 3], type: i % 4 ? "point" : "range",
      start: year + "-01-01", ...(i % 4 ? {} : { end: (year + 1) + "-01-01" }),
      summary: "Synthetic discovery and engineering event " + (i % 13), relatedEventIds: ["e" + ((i + 1) % n), "e" + ((i + 13) % n)] };
  });
}
const queries = [["investigacion", "", undefined], ["cientifica 1", "research", period], ["milestone", "", period], ["unmatched", "", undefined], ["", "culture", period], ["", "", undefined]];
function measure(fn, repeats = 7) {
  fn(); // warm-up
  const times = [];
  for (let i = 0; i < repeats; i++) {
    const start = performance.now(); fn(); times.push(performance.now() - start);
  }
  times.sort((a,b)=>a-b);
  return Number(times[Math.floor(times.length/2)].toFixed(3));
}
console.log(JSON.stringify({ node: process.version, platform: process.platform, arch: process.arch, unit: "ms (median)", queriesPerBatch: queries.length, samples: 7 }));
for (const n of [100, 1000, 10000]) {
  const events = dataset(n);
  const runDirect = () => queries.map(args => filterTimelineEvents(events, ...args));
  const expected = runDirect();
  const index = createTimelineSearchIndex?.(events);
  const runIndexed = () => queries.map(args => index.filter(...args));
  if (index) assert.deepEqual(runIndexed(), expected);
  if (buildRelatedEventMap) assert.deepEqual(buildRelatedEventMap(events), oldRelatedEventMap(events));
  console.log(JSON.stringify({ events: n, directSearchBatch: measure(runDirect),
    ...(index ? { indexBuild: measure(()=>createTimelineSearchIndex(events)), indexedSearchBatch: measure(runIndexed) } : {}),
    mapItems: measure(()=>buildTimelineItems(events,categories)),
    relatedMap: measure(()=>(buildRelatedEventMap || oldRelatedEventMap)(events)),
    formatDates: measure(()=>events.forEach(e=>formatTimelineDate(e.start,"en-US"))) }));
}
