# Chronovis

**Open-source React and TypeScript toolkit for interactive comparative timelines.**

[Live demo](https://isampedro98.github.io/chronovis/) · [Playground](https://isampedro98.github.io/chronovis/playground/) · [npm](https://www.npmjs.com/package/chronovis-react-kit) · [API](docs/API.md) · [Kit documentation](packages/chronovis-react-kit/README.md) · [Releases](https://github.com/isampedro98/chronovis/releases)

Chronovis helps developers visualize overlapping events on a shared time axis. It supports multiple tracks, custom categories, point and range events, zoom, search, filters, an accessible list, source citations and JSON/CSV import and export. The historical atlas compares geopolitical conflicts and scientific and technological developments from 1914 to 2026 as an example; the reusable kit is not limited to historical datasets.

## Install

In an existing React 19 application:

```sh
npm install chronovis-react-kit vis-timeline
npx chronovis-react-kit init ChronovisExample.tsx
```

The CLI creates a starter React component without overwriting an existing file. The [kit documentation](packages/chronovis-react-kit/README.md) includes a complete example, CSS imports, configurable themes, locales and integration callbacks. Node.js 20+ is required for development and the CLI.

## Explore

- **Historical atlas:** compare events on a shared timeline and explore their linked sources. Temporal association is not evidence of causation.
- **Playground:** create, edit, import and export projects locally, change appearance, and copy React code.
- **Language:** the demo supports English and Spanish, detects the browser language on first visit, and remembers the site preference. The playground's preview language can be configured independently. User-entered dataset content is not automatically translated.

## Development

Requires Node.js 20 or newer and npm.

```sh
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run pack:kit
npm run benchmark:kit
```

Open http://localhost:3000. The demo uses Next.js App Router, React, TypeScript, Tailwind and vis-timeline. It has no backend or authentication. Interactive timelines initialize on the client. Open [/playground](https://isampedro98.github.io/chronovis/playground) after deployment (or locally at /playground) to create/edit/delete events visually, auto-save the applied project and appearance locally, import/export JSON/CSV and copy generated React code. See [data interchange](docs/DATA_INTERCHANGE.md).

## Repository

| Path | Responsibility |
|---|---|
| `src/app` | demo routes, metadata and editorial theme |
| `src/components` | atlas introduction and demo configuration |
| `src/data` | typed historical events and sources |
| `packages/chronovis-react-kit` | standalone React kit, unit tests, CSS, CLI, packaging |
| `docs` | architecture, roadmap and release process |
| `AGENTS.md` | contributor and coding agent rules |

The demo consumes kit source via TypeScript aliases; the npm kit contains compiled JS and declarations. The demo and kit have independent semantic versions.

## Editing data

Each event requires a unique ID, title, group/category, point or range type, ISO-format start date, summary, and related-event IDs. Optional fields include short title, end date, source IDs, context band and label placement. References must resolve to the dataset and source catalog. Preserve citation provenance.

## Version status

- Demo: **0.5.0-beta.1**
- Kit: **1.0.0** — [published on npm](https://www.npmjs.com/package/chronovis-react-kit/v/1.0.0).

The GitHub repository is public. npm publication and a GitHub release are separate actions and require owner approval. The first stable npm release is **1.0.0**. See [release checklist](docs/RELEASING.md), [1.0 readiness](docs/RELEASE_READINESS.md) and [performance measurements](docs/PERFORMANCE.md).

## License

Original source code (including the library, demo, CLI, and original examples) is released under the [MIT License](LICENSE). Third-party dependencies and source materials remain subject to their respective licenses and rights. Bibliographic references, historical source materials and external media are not relicensed by this repository; see [licensing and attribution](docs/LICENSING.md).

Earlier revisions published under GPL-3.0 remain available under the license attached to those revisions.
