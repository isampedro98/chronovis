# Chronovis data interchange (0.4.0-beta.2)

Open the playground to edit a project, import a local JSON or CSV file, validate and apply it, or download the applied dataset. Invalid drafts never replace the preview. No server or upload is involved. From demo 0.4.0-beta.3, applied datasets and appearance are saved in browser localStorage (one project per origin; not synced). Unapplied form and JSON/CSV drafts are not saved. Export backups; browser storage can be cleared or fail. View configuration (theme, locale, bar style and legend) is included in generated React code, not dataset files.

## JSON

A project is a JSON object with arrays `groups`, `categories`, `periods`, `events`, and optional `sources`. See the kit's [types](../packages/chronovis-react-kit/src/types/timeline.ts). Dates use YYYY, YYYY-MM or YYYY-MM-DD, and IDs must be unique within each collection. Related events, source IDs, categories and groups must resolve. Every event must intersect a period. Source links must be absolute HTTP(S) URLs. Unknown fields and wrong value types are rejected. Empty projects are valid.

## Simple event CSV

A spreadsheet can start with three columns:

```csv
id,title,start
kickoff,Project kickoff,2026-01-05
```

Optional event columns: `group,category,type,end,summary,relatedEventIds,sourceIds,shortTitle,labelPlacement,renderAsContextBand,isOngoing`. Groups and categories are inferred; category IDs must belong to exactly one group. Defaults: group `general`, category equal to group ID, type `range` if end provided otherwise `point`, summary empty, relatedEventIds empty. The period spans the imported event dates; one same-day event gets a one-day window. To include source metadata, use the full CSV or JSON. Arrays use JSON syntax in a quoted CSV cell (e.g. `"[""event-2""]"`).

## Canonical full CSV

Downloaded CSV uses a `record` column and one row for each group, category, period, event or source. Columns are named exactly as the TypeScript fields. Non-applicable cells are blank; boolean cells use `true` / `false`, numeric cells use numbers, arrays use JSON. All fields can be represented; an absent source collection becomes an empty array and optional empty strings normalize to absent. Use JSON if those distinctions matter. No extra or unknown columns are accepted.

The parser supports comma or semicolon delimiters, UTF-8 BOM, CRLF/LF, escaped double quotes and quoted multiline fields. Canonical export prefixes potentially formula-like text (and existing leading apostrophes) with an apostrophe and reverses that escape on canonical import. Spreadsheet applications may still alter dates, IDs or quoting on re-save; keep an original JSON backup and treat external CSV files as untrusted.

## Public API

```ts
import { importTimelineCsv, exportTimelineJson } from "chronovis-react-kit";
const result = importTimelineCsv(csvText);
if (result.ok) console.log(exportTimelineJson(result.dataset));
else console.error(result.issues); // { path, message, code }[]
```

`parseTimelineDataset(value)` validates an unknown object, `importTimelineJson(text)` parses JSON, and `exportTimelineCsv(dataset)` exports a typed dataset. Imports are limited to 3 million input characters and 20,000 records per JSON collection / 20,000 CSV rows; the playground also limits local files to 3 MB. The existing window rendering density limit remains in effect. The functions do not read or write files and can be used in React, Node or a CLI.
