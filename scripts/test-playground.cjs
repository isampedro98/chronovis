const test = require("node:test");
const assert = require("node:assert/strict");
const ts = require("typescript");
const fs = require("node:fs");
const path = require("node:path");
// Compile repository-owned demo helpers independently of Next, using the built kit.
const file = path.resolve(__dirname, "../src/lib/playground-project.ts");
const code = ts.transpileModule(fs.readFileSync(file, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const lib = {};
new Function("exports", "require", code)(lib, name => name === "chronovis-react-kit" ? require("../packages/chronovis-react-kit/dist") : require(name));
const { eventDraft, saveVisualEvent, removeVisualEvent, parseProjectSnapshot } = lib;
const blank = { groups: [], categories: [], periods: [], events: [] };
function first() {
  const result = saveVisualEvent(blank, {...eventDraft(blank), title:"First",start:"2027-01-01",newGroup:"Research",newCategory:"Work"});
  assert.equal(result.ok,true,JSON.stringify(result));return result.dataset;
}
test("visual editor creates group/category/period from an empty project", () => {
  const data = first();
  assert.equal(data.events.length,1);assert.equal(data.groups[0].content,"Research");
  assert.equal(data.periods[0].rangeEnd,"2027-01-02");assert.equal(data.categories[0].track,data.events[0].group);
  const next = saveVisualEvent(data,{...eventDraft(data),title:"Next",start:"2028-02",type:"range",end:"2028-03"});
  assert.equal(next.ok,true);assert.equal(next.dataset.periods.length,1);assert.equal(next.dataset.periods[0].rangeEnd,"2028-03-01");
  assert.equal(data.events.length,1);
});
test("visual edit preserves metadata and rejects invalid input", () => {
  const data = first();const event = data.events[0];event.shortTitle="Short";event.labelPlacement="external";
  const next = saveVisualEvent(data,{...eventDraft(data,event),title:"Updated"},event.id);
  assert.equal(next.ok,true);assert.equal(next.dataset.events[0].id,event.id);assert.equal(next.dataset.events[0].shortTitle,"Short");
  assert.equal(saveVisualEvent(data,{...eventDraft(data,event),start:"2027-02-30"},event.id).ok,false);
  assert.equal(saveVisualEvent(data,{...eventDraft(data,event),type:"range",end:"2020"},event.id).ok,false);
});
test("deleting event removes only its incoming links", () => {
  const data=first();const next=saveVisualEvent(data,{...eventDraft(data),title:"Next",start:"2027-02-01"});
  assert.equal(next.ok,true);const both=next.dataset;both.events[1].relatedEventIds=[both.events[0].id];
  const deleted=removeVisualEvent(both,both.events[0].id);assert.equal(deleted.ok,true);assert.equal(deleted.dataset.events.length,1);
  assert.deepEqual(deleted.dataset.events[0].relatedEventIds,[]);assert.equal(both.events[1].relatedEventIds.length,1);
});
test("snapshot validation preserves appearance and rejects corrupted data",()=>{
  const saved={version:1,example:"custom",data:first(),theme:"dark",locale:"es-AR",legend:false,radius:6};
  assert.deepEqual(parseProjectSnapshot(JSON.stringify(saved)),saved);
  for(const value of ["{",JSON.stringify({...saved,version:2}),JSON.stringify({...saved,theme:"bad"}),JSON.stringify({...saved,data:{events:42}})]) assert.equal(parseProjectSnapshot(value),null);
});


test("demo locale selection and automatic period labels preserve project data", () => {
  const i18nFile = path.resolve(__dirname, "../src/lib/demo-i18n.ts");
  const translated = {};
  new Function("exports", ts.transpileModule(fs.readFileSync(i18nFile, "utf8"), {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(translated);
  assert.equal(translated.resolveDemoLocale("es-MX"), "es-AR");
  assert.equal(translated.resolveDemoLocale("sv-SE"), "en");
  assert.equal(translated.translate("en", "Nuevo evento"), "New event");
  assert.equal(translated.translate("es-AR", "Nuevo evento"), "Nuevo evento");
  assert.equal(translated.translateDiagnostic("en", "unknown issue"), "unknown issue");
  const result = saveVisualEvent(blank, {...eventDraft(blank), title:"User text",start:"2027-01-01",newGroup:"Research",newCategory:"Work"}, undefined, "en");
  assert.equal(result.ok,true);
  assert.equal(result.dataset.periods[0].title,"Automatic period");
  const next = saveVisualEvent(result.dataset,{...eventDraft(result.dataset), title:"Otro",start:"2028-01-01"},undefined,"es-AR");
  assert.equal(next.ok,true);
  assert.equal(next.dataset.periods.length,1);
  assert.equal(next.dataset.periods[0].title,"Automatic period");
  assert.equal(next.dataset.events[0].title,"User text");
});
