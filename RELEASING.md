# Releasing

Publishing is **manual and local** — CI never publishes. Every publish goes to the
user-scoped **`@davidnugent2425/manim-web-questions`**; the unscoped `manim-web-questions`
name is deliberately unclaimed.

## One-time setup

1. Create an npm account at https://www.npmjs.com/signup. The username `davidnugent2425`
   makes the `@davidnugent2425` scope yours automatically.
2. Enable 2FA (npm requires it for publishing).
3. Authenticate: `npm login` (opens a browser).
4. Verify: `npm whoami`.

## Dev prereleases

While the package is pre-1.0-experimental, versions look like `0.1.0-dev.N` and are
published under the `dev` dist-tag so nothing lands on `latest`:

```bash
git checkout main && git pull
pnpm install
npm publish --dry-run   # CI's `npm pack --dry-run` plus registry/auth checks
npm publish --tag dev
```

Notes:

- `prepack` runs the build automatically, so the tarball can never ship stale `dist/`.
- `publishConfig.access: "public"` is set in package.json (scoped packages default to
  restricted, which needs a paid plan), so no `--access` flag is needed.
- A published name+version is permanently burned, even after unpublishing. The version
  bump for the next publish (`npm version prerelease --preid dev`, i.e.
  `0.1.0-dev.0 → 0.1.0-dev.1`) lands on `main` via PR like any other change, so `main`
  always states the next version to be published.

## First real release (later)

When the API is ready for a real `0.x`:

```bash
npm publish            # defaults to --tag latest
```

and consumers can drop the `@dev` tag/exact prerelease pins.
