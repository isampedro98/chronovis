const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const ts = require("typescript");
const { validateTimelineDataset } = require("../packages/chronovis-react-kit/dist/lib/validation");
// Demo data modules contain typed constants; compile them without Next or the browser.
function loadData(file, dependencies = {}) {
  const output = ts.transpileModule(readFileSync(resolve(__dirname,"..",file),"utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  const exports = {};
  // Only execute repository-owned, static data modules; imports are type-only.
  new Function("exports", "require", output)(exports, name => { if (!Object.hasOwn(dependencies, name)) throw Error("Unexpected import: " + name); return dependencies[name]; });
  return exports;
}
const { events, categoryMeta } = loadData("src/data/events.ts");
const { sources } = loadData("src/data/sources.ts");
const { demoTimelineGroups, demoTimelinePeriods } = loadData("src/data/timeline-config.ts");
const issues = validateTimelineDataset({ events, categories: categoryMeta, groups: demoTimelineGroups, periods: demoTimelinePeriods, sources });
if (issues.length) {
  console.error(JSON.stringify(issues,null,2));
  process.exitCode = 1;
} else console.log(`Demo dataset valid: ${events.length} events, ${sources.length} sources.`);

for (const [name, dataset] of Object.entries(loadData("src/components/playground-data.ts"))) {
  const sampleIssues = validateTimelineDataset(dataset);
  if (sampleIssues.length) {
    console.error(name, sampleIssues);
    process.exitCode = 1;
  } else console.log(`Playground dataset valid: ${name} (${dataset.events.length} events).`);
}


const assert = require("node:assert/strict");
const english = loadData("src/data/atlas-english.ts");
assert.deepEqual(Object.keys(english.englishEvents).sort(), events.map(event => event.id).sort());
assert.deepEqual(Object.keys(english.englishCategories).sort(), categoryMeta.map(item => item.id).sort());
assert.deepEqual(Object.keys(english.englishGroups).sort(), demoTimelineGroups.map(item => item.id).sort());
assert.deepEqual(Object.keys(english.englishPeriods).sort(), demoTimelinePeriods.map(item => item.id).sort());
const { sourceKindLabels } = loadData("src/data/sources.ts");
assert.deepEqual(Object.keys(english.englishSourceKinds).sort(), Object.keys(sourceKindLabels).sort());
const { localizedAtlas } = loadData("src/data/localized-atlas.ts", {
  "./events": { events, categoryMeta },
  "./sources": { sources, sourceKindLabels },
  "./timeline-config": { demoTimelineGroups, demoTimelinePeriods },
  "./atlas-english": english
});
const translated = localizedAtlas("en");
assert.deepEqual(validateTimelineDataset(translated), []);
const eventFacts = ({ title, shortTitle, summary, ...facts }) => facts;
const stripLabel = ({ label, ...facts }) => facts;
const stripContent = ({ content, ...facts }) => facts;
const stripPeriodText = ({ title, description, contextNote, ...facts }) => facts;
const stripSourceTitle = ({ title, ...facts }) => facts;
assert.deepEqual(translated.events.map(eventFacts), events.map(eventFacts));
assert.deepEqual(translated.categories.map(stripLabel), categoryMeta.map(stripLabel));
assert.deepEqual(translated.groups.map(stripContent), demoTimelineGroups.map(stripContent));
assert.deepEqual(translated.periods.map(stripPeriodText), demoTimelinePeriods.map(stripPeriodText));
assert.deepEqual(translated.sources.map(stripSourceTitle), sources.map(stripSourceTitle));
assert.ok(translated.events.every(event => event.title && event.summary));
assert.deepEqual(localizedAtlas("es-AR").events, events);
console.log("English atlas translations cover all IDs and preserve historical metadata.");
