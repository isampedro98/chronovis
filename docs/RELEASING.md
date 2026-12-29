# Release process

The demo and npm library are independently versioned. GitHub repository visibility, GitHub release artifacts and npm package publication are separate concerns. This branch prepares a beta; does not publish anything.

## Preflight (root)

```sh
npm ci
npm run check
npm pack ./packages/chronovis-react-kit
```

Inspect the pack output. It must include compiled JS, declarations, all imported CSS files, CLI, README and license, but not demo data, source credentials, tests or build sources. Install the tarball in a fresh React 19 app and build it. Run the installed CLI with `--help`, `--version`, and `init`; verify non-overwrite. Test both desktop and mobile. Update changelog and confirm package name is available (a registry 404 is not a reservation).

## Publish only after owner approval

1. Review and merge the beta into main; ensure CI succeeds and GitHub Pages deploy remains healthy.
2. Confirm npm registry access/ownership and authentication using the owner's account. Verify registry name, MIT license metadata, and third-party license notices; do not put tokens in repository files.
3. Publish the exact tested tarball as a prerelease using `npm publish ./chronovis-react-kit-0.2.0-beta.1.tgz --access public --tag beta`. Do not use `latest` for beta.
4. Check `npm view chronovis-react-kit@beta version`; test install and `npx chronovis-react-kit@beta --help` from a clean directory.
5. Create GitHub prerelease with an annotated version-specific tag (e.g. `kit-v0.2.0-beta.1`); attach tarball if desired. Release demo independently (e.g. `demo-v0.2.1-beta.1`).
6. For stable release, increment to the agreed stable version, repeat all tests, then publish under the latest tag.

Do not assume an npm 404 guarantees publication rights. Before distribution, verify the tarball contains the MIT license and that dependency obligations and source attributions are preserved. See [licensing and attribution](LICENSING.md).
