const test = require("node:test");
const assert = require("node:assert/strict");
const { importTimelineJson, exportTimelineJson, importTimelineCsv, exportTimelineCsv, parseTimelineDataset } = require("../dist/lib/interchange");

const fixture = {
  groups: [{ id: "g", content: "Group <literal>", order: 0, className: "group-css" }],
  categories: [{ id: "c", label: "Category", track: "g", color: "#215d63", textColor: "#ffffff" }],
  periods: [{ id: "p", title: "Timeline", rangeStart: "2020-01-01", rangeEnd: "2030-01-01", description: 'Quotes, "commas"\nand newlines' }],
  events: [
    { id: "a", title: "=SUM(1,2)", group: "g", category: "c", type: "range", start: "2022", end: "2024", summary: 'First, "quoted"\nSecond line', relatedEventIds: ["b"], sourceIds: ["s"], isOngoing: false, renderAsContextBand: true, labelPlacement: "external" },
    { id: "b", title: "'literal", group: "g", category: "c", type: "point", start: "2025-02-01", summary: "", relatedEventIds: ["a"] }
  ],
  sources: [{ id: "s", title: "Source", fullTitle: "Full source", publisher: "Publisher", kind: "article", url: "https://example.org/article" }]
};
test("JSON roundtrip preserves the full project and does not accept arbitrary JSON", () => {
  assert.deepEqual(importTimelineJson(exportTimelineJson(fixture)), { ok: true, dataset: fixture });
  for (const bad of ["{", "null", "[]", '{"events":42}', JSON.stringify({...fixture, events:[null]})]) assert.equal(importTimelineJson(bad).ok, false);
});
test("canonical CSV roundtrip keeps metadata, quoted multiline text, boolean flags, references and formula-like text", () => {
  const csv = exportTimelineCsv(fixture);
  assert.match(csv, /"'=SUM\(1,2\)"/);
  assert.match(csv, /"''literal"/);
  assert.deepEqual(importTimelineCsv(csv), { ok: true, dataset: fixture });
});
test("simple comma and semicolon tables derive categories, periods and event types", () => {
  const comma = importTimelineCsv('id,title,start,end,group,category,summary\na,"One, two",2024-01-01,2024-04-01,Team,Work,"Line 1\nLine 2"\nb,Milestone,2025-01-01,,Team,Work,Done\n');
  assert.equal(comma.ok, true);
  assert.equal(comma.dataset.events[0].type, "range");
  assert.equal(comma.dataset.events[1].type, "point");
  assert.equal(comma.dataset.groups.length, 1);
  assert.equal(comma.dataset.periods[0].rangeEnd, "2025-01-01");
  const single = importTimelineCsv('\uFEFFid;title;start\n1;"Meeting; review";2025-02-01\n');
  assert.equal(single.ok, true);
  assert.equal(single.dataset.events[0].title, "Meeting; review");
  assert.equal(single.dataset.periods[0].rangeEnd, "2025-02-02");
});
test("malformed CSV, unknown columns, invalid dates and broken references are rejected", () => {
  for (const bad of ['id,title,start\na,"Unclosed,2020', 'id,title,start\na,X', 'id,title,start,bogus\na,X,2020,Z', 'id,title,start\na,X,2025-02-30', 'id,title,start,sourceIds\na,X,2020,"[""missing""]"', 'id,title,start,group,category\na,A,2020,G,C\nb,B,2021,H,C']) assert.equal(importTimelineCsv(bad).ok, false, bad);
  assert.equal(parseTimelineDataset({...fixture, sources: [{...fixture.sources[0], url: "javascript:alert(1)"}]}).ok, false);
  assert.equal(parseTimelineDataset({...fixture, periods:[{...fixture.periods[0],rangeStart:"1900", rangeEnd:"1901"}]}).ok, false);
  assert.equal(parseTimelineDataset({...fixture, events:[{...fixture.events[0], relatedEventIds: 5}]}).ok, false);
  assert.equal(parseTimelineDataset({...fixture, groups:[{...fixture.groups[0], hidden: true}]}).ok, false);
});
test("empty projects and invalid file sizes behave predictably", () => {
  const blank = { groups: [], categories: [], periods: [], events: [] };
  assert.equal(importTimelineJson(exportTimelineJson(blank)).ok, true);
  assert.equal(importTimelineCsv(exportTimelineCsv(blank)).ok, true);
  assert.equal(importTimelineJson(" ".repeat(3000001)).ok, false);
  assert.equal(importTimelineCsv(" ".repeat(3000001)).ok, false);
});

test("typed validation and untrusted import enforce the same source URL policy", () => {
  const { validateTimelineDataset } = require("../dist");
  for (const url of ["https:example.org", "//example.org", "file:///tmp/x", "https://user:pass@example.org", "data:text/html,x"]) {
    const bad = { ...fixture, sources: [{ ...fixture.sources[0], url }] };
    assert.equal(parseTimelineDataset(bad).ok, false);
    assert.ok(validateTimelineDataset(bad).some(issue => issue.code === "invalid-source-url"));
  }
  assert.ok(validateTimelineDataset({ ...fixture, sources: undefined }).some(issue => issue.code === "unknown-source"));
  assert.deepEqual(validateTimelineDataset(fixture), []);
});
