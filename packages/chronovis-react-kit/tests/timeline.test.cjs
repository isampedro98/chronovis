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
