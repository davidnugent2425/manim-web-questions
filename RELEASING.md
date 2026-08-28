# Releasing

Publishing is manual and maintainer-only, never CI.

Every publish goes to the user-scoped `@davidnugent2425/manim-web-questions`, and the
unscoped name stays deliberately unclaimed.

Dev prereleases are versioned `0.1.0-dev.N` and go out under the `dev` dist-tag, so nothing
lands on `latest` before the first real release:

```bash
npm publish --tag dev
```

`prepack` rebuilds `dist/`, and `publishConfig.access` is already `public`, so no extra flags
are needed. Inspect the tarball first with `npm pack --dry-run` and confirm it contains
`dist/index.js` and `dist/types/`. Publish from a clean checkout of `main`.
