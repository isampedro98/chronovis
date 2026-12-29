# Release process

The demo and npm library are independently versioned. GitHub repository visibility, GitHub release artifacts and npm package publication are separate concerns. Development versions are local/GitHub beta candidates only. The first npm publication must be stable version **1.0.0**, with explicit owner approval.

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
3. Set the kit version to `1.0.0`, update documentation, rerun all checks and pack the final candidate. Demo versioning remains independent.
4. Publish the exact tested tarball using `npm publish ./chronovis-react-kit-1.0.0.tgz --access public --tag latest` from an authorized npm account. Do not publish 0.x betas.
5. Check `npm view chronovis-react-kit@1.0.0 version`; test installation and `npx chronovis-react-kit@1.0.0 --help` in a clean directory.
6. Create the approved GitHub release with a version-specific tag (e.g. `kit-v1.0.0`); demo releases are independent.

Do not assume an npm 404 guarantees publication rights. Before distribution, verify the tarball contains the MIT license and that dependency obligations and source attributions are preserved. See [licensing and attribution](LICENSING.md).
