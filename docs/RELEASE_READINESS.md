# 1.0.0 release readiness

Candidate: kit 0.9.0-beta.1 (internal GitHub development version only). The first npm publication remains 1.0.0; the demo is independently versioned.

## API and safety

- [Public API reference](API.md) documents controlled selection, event/group/category IDs, data interchange, localization and theme tokens.
- Semantic validation now rejects dangling source references even when the source array is omitted, and only allows absolute HTTP(S) source URLs without credentials. Direct React consumers receive nonclickable metadata for invalid links.
- Event/source lookups use Map to support arbitrary IDs without inherited-property collisions. Missing references are ignored for display, and reported by validation.
- Native dialog focuses its title when the selected event changes, including related events, and restores its opener on close. Custom details and category colors remain host responsibilities; this is not a WCAG certification.

## Dependencies and publication

The root production audit initially reported seven entries (including one critical). Compatible lockfile updates remove five entries, including the critical advisory. The remaining two entries path through the demo's Next.js/PostCSS dependency; npm proposes a major Next.js upgrade. Do not force a framework migration as part of the kit release. Track the remaining [PostCSS advisories](https://github.com/advisories/GHSA-r28c-9q8g-f849) separately and reassess before any server-hosted demo deployment. GitHub Pages serves static output, not a Next.js application server.

A fresh React 19/Vite consumer installed from the kit tarball returned zero production audit entries. This is a point-in-time dependency assessment, not proof of absence of security defects. The npm name lookup returned 404; it does not reserve the name or establish publication permission.

## Candidate checks (2026-12-31)

- Clean install and `npm run check`: TypeScript, 26 kit tests, 4 demo tests, dataset validation, Next production build and package dry-run passed.
- Tarball inspection: 103 files, 41.7 kB compressed. License, README, CLI, ESM/CJS, declarations and CSS included, no demo datasets. Fresh React 19/Vite builds (full and utility-only) passed; CLI help/version/init and refusal to overwrite passed.
- Playwright Chromium: 10,000-event overview, zoom, reset, pagination, search/details; keyboard selection, category/period filters, empty states; import/export, related-event dialog navigation and restored focus; editor persistence and 390px mobile canvas slider all passed. Desktop and simulated touch viewports were tested, not physical devices or every browser. Vite warns about the lazy renderer chunk exceeding 500 kB uncompressed; see performance notes.

## Before publishing

- Verify CI and the final 1.0.0 tarball from a clean main checkout.
- Confirm npm account ownership, name availability and publishing authentication; no prerelease package has been published.
- Verify the packaged license, README, CSS, JS, TypeScript declarations, CLI and absence of demo data.
- Obtain owner approval for merge, npm publication and GitHub release; use [release procedure](RELEASING.md).
