const { test } = require("node:test");
const assert = require("node:assert/strict");
const { filterTimelineEvents, intersectsPeriodRange, shouldUseExternalLabel, formatTimelineDate } = require("../dist");
const { buildTimelineItems } = require("../dist/lib/items");
const event = { id: "e1", title: "Investigación científica", group: "research", category: "discovery", type: "range", start: "2001-01-01", end: "2004-01-01", summary: "Un avance", relatedEventIds: [] };
const category = { id: "discovery", label: "Discovery", track: "research", color: "#215d63", textColor: "#ffffff" };
test("intersects an inclusive period boundary", () => {
  assert.equal(intersectsPeriodRange(event.start, event.end, "2004-01-01", "2005-01-01"), true);
  assert.equal(intersectsPeriodRange(event.start, event.end, "2005-01-01", "2006-01-01"), false);
});
test("accent-insensitive search with category and period filtering", () => {
  assert.deepEqual(filterTimelineEvents([event], "cientifica investigacion", "discovery"), [event]);
  assert.deepEqual(filterTimelineEvents([event], "avance", "other"), []);
  assert.deepEqual(filterTimelineEvents([event], "", "", { rangeStart: "2005-01-01", rangeEnd: "2010-01-01" }), []);
});
test("renderer supports arbitrary categories and escapes user labels", () => {
  const built = buildTimelineItems([{ ...event, title: "<img src=x onerror=alert(1)>" }], [category]);
  assert.match(built.items[0].style, /--item-bg:#215d63/);
  assert.match(built.items[0].content, /&lt;img/);
  assert.doesNotMatch(built.items[0].content, /<img/);
  assert.equal(built.itemToEventId.e1, "e1");
  assert.equal(buildTimelineItems([event], [{...category, color: "red;position:fixed"}]).items[0].style, undefined);
});
test("context bands map both visual items to the original event", () => {
  const built = buildTimelineItems([{ ...event, renderAsContextBand: true }], [category]);
  assert.deepEqual(built.eventToItemIds.e1, ["e1--band", "e1--label"]);
  assert.equal(built.itemToEventId["e1--label"], "e1");
});
test("external labels support point events and explicit dataset override", () => {
  assert.equal(shouldUseExternalLabel({ ...event, type: "point" }), true);
  assert.match(buildTimelineItems([{ ...event, labelPlacement: "external" }], [category]).items[0].className, /external-range/);
});
test("date formatting retains precision for a year-only value", () => {
  assert.equal(formatTimelineDate("2003"), "2003");
});

const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { ComparativeTimeline, getTimelineMessages, resolveTimelineLocale, formatTimelineEventDate } = require("../dist");
const baseProps = {
  groups: [{ id: "research", content: "Research" }, { id: "software", content: "Software" }, { id: "other", content: "Operations" }],
  categories: [category, { id: "release", label: "Release", track: "software", color: "#7654aa", textColor: "#fff" }],
  periods: [{ id: "p1", title: "Example period", rangeStart: "2000-01-01", rangeEnd: "2010-01-01" }],
  events: [event, { ...event, id: "e2", group: "software", category: "release", title: "Example release" }],
  defaultView: "list",
};

test("locale uses Spanish by default, English fallback and custom messages", () => {
  assert.equal(getTimelineMessages().search, "Buscar");
  assert.equal(getTimelineMessages("en-GB").search, "Search");
  assert.equal(getTimelineMessages("fr-FR", { search: "Rechercher" }).search, "Rechercher");
  assert.equal(resolveTimelineLocale("not a locale"), "es-AR");
  const ongoing = { ...event, isOngoing: true };
  assert.match(formatTimelineEventDate(ongoing, "en-US"), /Present$/);
  assert.match(formatTimelineEventDate(ongoing, "es-AR", "En curso"), /En curso$/);
});

test("rendering arbitrary tracks and localized controls preserves dataset text", () => {
  const html = renderToStaticMarkup(React.createElement(ComparativeTimeline, {
    ...baseProps, locale: "en-US", theme: "dark", messages: { search: "Find milestones" }
  }));
  assert.match(html, /data-chronovis-theme="dark"/);
  assert.match(html, /lang="en-US"/);
  assert.match(html, /Find milestones/);
  assert.match(html, /Clear filters/);
  assert.match(html, /Example release/);
  assert.match(html, /Investigación científica/);
  assert.match(html, /Jan 1, 2001/);
});

test("controlled event detail can be replaced while preserving the accessible dialog title", () => {
  const html = renderToStaticMarkup(React.createElement(ComparativeTimeline, {
    ...baseProps, selectedEventId: "e2", locale: "en-US",
    renderEventDetails: ({ event: selected, category: selectedCategory }) =>
      React.createElement("div", { "data-custom": true }, selected.id + " " + selectedCategory.label)
  }));
  assert.match(html, /<dialog/);
  assert.match(html, /aria-labelledby=/);
  assert.match(html, /data-custom="true">e2 Release/);
  assert.match(html, /<h2[^>]*>Example release/);
});

test("external detail integrations may disable the built-in dialog", () => {
  const html = renderToStaticMarkup(React.createElement(ComparativeTimeline, {
    ...baseProps, selectedEventId: "e2", showEventDetails: false
  }));
  assert.doesNotMatch(html, /<dialog/);
  assert.match(html, /Example release/);
});

test("indexed filtering matches one-off filtering including invalid dates, accents and boundaries", () => {
  const { createTimelineSearchIndex } = require("../dist");
  const events = [event, {...event,id:"point",type:"point",start:"2004-01-01",end:undefined}, {...event,id:"invalid",start:"invalid"}];
  const index = createTimelineSearchIndex(events);
  for (const query of ["", "   ", "científica investigación", "absent"]) {
    for (const category of ["", "discovery", "absent"]) {
      for (const period of [undefined,baseProps.periods[0],{rangeStart:"2004-01-01",rangeEnd:"2004-01-01"}]) {
        assert.deepEqual(index.filter(query,category,period), filterTimelineEvents(events,query,category,period));
      }
    }
  }
});
test("formatter cache preserves locale, precision and invalid-date behavior", () => {
  for (const locale of ["es-AR","en-US","fr-FR","not valid"]) {
    for (const [date,options] of [["2003",{year:"numeric"}],["2003-02",{year:"numeric", month:"short"}],["2003-02-03",{year:"numeric",month:"short",day:"numeric"}]]) {
      const expected = new Intl.DateTimeFormat(resolveTimelineLocale(locale), {...options,timeZone:"UTC"}).format(new Date(date));
      assert.equal(formatTimelineDate(date,locale), expected);
      assert.equal(formatTimelineDate(date,locale), expected);
    }
  }
  assert.throws(()=>formatTimelineDate("invalid"),RangeError);
});
test("relationship map preserves outgoing-first order and visible-only incoming links", () => {
  const { buildRelatedEventMap } = require("../dist/lib/relations");
  const events = [
    {...event,id:"a",relatedEventIds:["c","a","missing","c"]},
    {...event,id:"b",relatedEventIds:["a"]},
    {...event,id:"c",relatedEventIds:["b"]},
    {...event,id:"__proto__",relatedEventIds:["a"]}
  ];
  const map = buildRelatedEventMap(events);
  assert.deepEqual(map.get("a"),["c","b","__proto__"]);
  assert.deepEqual(map.get("b"),["a","c"]);
  assert.deepEqual(map.get("c"),["b","a"]);
  assert.deepEqual(map.get("__proto__"),["a"]);
});
test("dataset integrity checks valid data, invalid dates and broken references", () => {
  const { validateTimelineDataset } = require("../dist");
  assert.deepEqual(validateTimelineDataset(baseProps), []);
  const bad = {...baseProps, sources: [], events:[
    {...event, start:"2001-02-30", relatedEventIds:["missing"], sourceIds:["missing"]},
    {...event, group:"unknown", category:"unknown", end:undefined},
    {...event,id:"band",renderAsContextBand:true},
    {...event,id:"band--band"},
    {...event,id:"reversed",start:"2006",end:"2005"}
  ]};
  const codes = validateTimelineDataset(bad).map(issue=>issue.code);
  for (const code of ["invalid-date","unknown-related-event","unknown-source","duplicate-id","unknown-group","unknown-category","missing-end","duplicate-render-id","reversed-range"]) assert.ok(codes.includes(code),code);
});

test("native ESM and CommonJS expose the same public API and render successfully", async () => {
  const cjs = require("chronovis-react-kit");
  const esm = await import("chronovis-react-kit");
  assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).sort());
  assert.equal(esm.formatTimelineDate("2003"), cjs.formatTimelineDate("2003"));
  assert.deepEqual(esm.validateTimelineDataset(baseProps), cjs.validateTimelineDataset(baseProps));
  const html = renderToStaticMarkup(React.createElement(esm.ComparativeTimeline, {...baseProps,locale:"en-US"}));
  assert.match(html,/Example release/);
});

test("window planning faithfully includes overlapping ranges and exact boundaries", () => {
  const { buildWindowEventIndex, planTimelineWindow } = require("../dist/lib/window");
  const sample = [
    {...event,id:"long",start:"1999-01-01",end:"2010-01-01"},
    {...event,id:"boundary",type:"point",start:"2003-01-01",end:undefined},
    {...event,id:"outside",type:"point",start:"2005-01-01",end:undefined},
    {...event,id:"band",renderAsContextBand:true,start:"2000-01-01",end:"2003-01-01"}
  ];
  const index = buildWindowEventIndex(sample);
  const plan = planTimelineWindow(index,Date.parse("2003-01-01"),Date.parse("2004-01-01"),3);
  assert.equal(plan.dense,false);
  assert.deepEqual(plan.events.map(e=>e.id),["long","boundary","band"]);
  assert.equal(plan.visibleCount,3);
  const dense = planTimelineWindow(index,Date.parse("2003-01-01"),Date.parse("2004-01-01"),2);
  assert.equal(dense.dense,true);
  assert.equal(dense.visibleCount,3);
  assert.deepEqual(dense.events,[]);
  assert.equal(dense.countsByGroup.get(event.group),3);
});
test("dense window becomes individual events when narrowed; counts are exact", () => {
  const { buildWindowEventIndex, planTimelineWindow } = require("../dist/lib/window");
  const events = Array.from({length:10000},(_,i)=>({...event,id:String(i),type:"point",start:`${2000+i%50}-01-01`,end:undefined}));
  const index=buildWindowEventIndex(events);
  const overview=planTimelineWindow(index,Date.parse("2000"),Date.parse("2050"));
  assert.equal(overview.visibleCount,10000);
  assert.equal(overview.dense,true);
  const detail=planTimelineWindow(index,Date.parse("2000"),Date.parse("2000-12-31"));
  assert.equal(detail.visibleCount,200);
  assert.equal(detail.events.length,200);
  assert.equal(detail.dense,false);
});
test("list pagination preserves all events without omissions or duplication", () => {
  const {getListPage}=require("../dist/lib/window");
  const ids=Array.from({length:257},(_,i)=>i);
  const pages=Array.from({length:3},(_,i)=>getListPage(ids,i));
  assert.equal(pages[0].pageCount,3);
  assert.deepEqual(pages.flatMap(p=>p.items),ids);
  assert.equal(getListPage(ids,999).page,2);
  assert.equal(getListPage(ids,0,0).items.length,100);
  assert.deepEqual(getListPage([],9).items,[]);
});

test("direct React consumers cannot turn unsafe URLs into source links", () => {
  const { TimelineModal, SourcesBibliography } = require("../dist");
  const source = { id: "s", title: "Source title", publisher: "Publisher" };
  for (const url of ["javascript:alert(1)", "data:text/html,hello", "file:///etc/passwd", "//example.org", "https:example.org", "https://user:pass@example.org"]) {
    const entry = { ...source, url };
    for (const [Component, props] of [
      [TimelineModal, { event, sources: [entry], onClose() {}, onSelectEvent() {} }],
      [SourcesBibliography, { entries: [entry] }]
    ]) {
      const html = renderToStaticMarkup(React.createElement(Component, props));
      assert.match(html, /Source title/);
      assert.doesNotMatch(html, /href=/);
    }
  }
  const html = renderToStaticMarkup(React.createElement(SourcesBibliography, { entries: [{ ...source, url: "https://example.org" }] }));
  assert.match(html, /href="https:\/\/example.org"/);
  assert.match(html, /rel="noopener noreferrer"/);
});

test("missing references and prototype-like IDs are safe for direct consumers", () => {
  const props = { ...baseProps, events: [{ ...event, relatedEventIds: ["constructor", "toString"], sourceIds: ["constructor", "toString", "s"] }],
    sources: [{ id: "s", title: "Source title", publisher: "Publisher", kind: "constructor", url: "https://example.org" }],
    sourceKindLabels: {}, defaultSelectedEventId: event.id };
  assert.doesNotThrow(() => renderToStaticMarkup(React.createElement(ComparativeTimeline, props)));
  assert.doesNotThrow(() => renderToStaticMarkup(React.createElement(ComparativeTimeline, { ...props, defaultSelectedEventId: "constructor", selectedEventId: "constructor" })));
  const html = renderToStaticMarkup(React.createElement(ComparativeTimeline, { ...props, events: [{ ...event, id: "constructor" }], defaultSelectedEventId: "constructor" }));
  assert.match(html, /chronovis-modal-title/);
});
