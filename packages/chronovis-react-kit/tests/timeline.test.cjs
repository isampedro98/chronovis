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
