# Chronovis — Guerra y tecnología

[Demo pública](https://isampedro98.github.io/chronovis/) · [Documentación del kit](packages/chronovis-react-kit/README.md) · [API](docs/API.md) · [Arquitectura](docs/ARCHITECTURE.md) · [Releases](docs/RELEASING.md)

Visualización comparativa de conflictos geopolíticos y avances científicos y tecnológicos entre 1914 y 2026. Comparte un eje temporal para explorar asociaciones, no para establecer causalidad automática.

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

- Demo: **0.4.0-beta.3**
- Kit: **1.0.0**. See [npm registry](https://www.npmjs.com/package/chronovis-react-kit) for publication availability.

The GitHub repository is public. npm publication and a GitHub release are separate actions and require owner approval. First npm publication is reserved for **1.0.0**. See [release checklist](docs/RELEASING.md), [1.0 readiness](docs/RELEASE_READINESS.md) and [performance measurements](docs/PERFORMANCE.md).

## License

Original source code (including the library, demo, CLI, and original examples) is released under the [MIT License](LICENSE). Third-party dependencies and source materials remain subject to their respective licenses and rights. Bibliographic references, historical source materials and external media are not relicensed by this repository; see [licensing and attribution](docs/LICENSING.md).

Earlier revisions published under GPL-3.0 remain available under the license attached to those revisions.
