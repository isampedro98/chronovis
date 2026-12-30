const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");
const ts = require("typescript");
const { validateTimelineDataset } = require("../packages/chronovis-react-kit/dist/lib/validation");
// Demo data modules contain typed constants; compile them without Next or the browser.
function loadData(file) {
  const output = ts.transpileModule(readFileSync(resolve(__dirname,"..",file),"utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;
  const exports = {};
  // Only execute repository-owned, static data modules; imports are type-only.
  new Function("exports", output)(exports);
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
