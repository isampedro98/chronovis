# AGENTS.md — Chronovis

## Project boundaries

- `src/`: Next.js demonstration, bilingual editorial content and historical dataset. Keep locale overlays separate from canonical historical facts.
- `packages/chronovis-react-kit/`: reusable React timeline toolkit. No imports from demo, Next.js, historical categories or individual event IDs.
- Keep date/range/search/item mapping logic pure in `src/lib/` within the kit; UI components consume it. Keep renderer integration separate from editorial data.
- Keep default styles scoped under chronovis classes or the timeline surface. Prefer CSS tokens; preserve legibility and horizontal date alignment. Do not hide information to make layouts fit.
- Never silently change historical claims, dates, relationships, IDs or citations. Dataset edits require separate review and provenance. Temporal association is not causal evidence.
- Keep public API backwards compatible within a release series; document changed behavior. Keep demo and library version numbers independent.

## Workflow

- Work on a branch; never merge or deploy main without approval.
- Use npm and commit matching package-lock updates for dependency/version changes.
- Run `npm ci`, `npm run lint`, `npm test`, `npm run build`, and `npm run pack:kit`.
- Test the packaged artifact (not just TypeScript source) in a fresh React consumer before release.
- For UI changes check desktop and mobile; verify search, category/period filters, list/timeline, zoom, keyboard navigation, Escape, related events, source links, and empty states.
- Add focused tests for new pure logic. Record bugs and limitations in docs instead of presenting unchecked claims as validated.
- No credentials, tokens, generated dist, tarballs, or env files in Git.
- Original code is MIT-licensed. Preserve third-party copyright and license notices; verify permission before incorporating externally sourced code, datasets, or media. Do not label third-party material as MIT by default.

## Releases

- Follow `docs/RELEASING.md`; no automatic publish from a development branch.
- A kit release must include compiled JS, declarations, CSS, README, LICENSE and CLI; no demo dataset in the npm package.
- The first npm publication must be stable kit version 1.0.0; do not publish 0.x betas or prereleases. Obtain explicit owner approval for npm publication, creating public releases, and merging main.
