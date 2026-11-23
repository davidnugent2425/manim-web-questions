# ADR-0009: Standalone package repository, published under a user scope

## Status

Accepted. The publishing decision is superseded by
[ADR-0011](0011-publish-from-github-releases.md).

## Context

The manim-coupled interactive layer was built inside
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes),
first as `src/lib/` modules and then as a private workspace package
(`packages/manim-web-questions`, that repo's ADR-0008). The layer is general — a typed
mount/grade contract, a scene lifecycle factory, three scene families, and an
interaction kit whose only dependency is `manim-web` — while the quiz repo's data model,
text-question mechanics, sequencing, and Vue shell are host-specific. ADRs 0001–0008
cover that quiz application and stay canonical in its repo (they also remain readable in
this repo's pre-split history); this repo's numbering continues from them. Nothing else in
the ecosystem combines manim-web rendering with a graded question lifecycle, so the
layer is worth consuming (and eventually contributing to) independently of the 3b1b
quiz content.

## Decision

- **This repository is the package's home.** It was seeded with the quiz repo's full
  git history and converted in place: `packages/manim-web-questions/{src,tests}` moved
  to the root (as git renames, preserving blame across the extraction) and everything
  host-specific was deleted. The quiz repo stays canonical for its own docs/ADRs and
  remains the flagship consumer, linked from the README — not vendored here.
- **Published as `@davidnugent2425/manim-web-questions`.** The unscoped
  `manim-web-questions` name is deliberately unclaimed: the package name implies
  affiliation with maloyan/manim-web, so claiming it waits on an upstream conversation
  and a final ownership decision. A user scope keeps the experiment reversible (npm
  ownership is transferable; scoped names don't squat the global one).
- **Publishing is manual and local, never CI.** While ownership and final home are
  undecided, versions are prereleases (`0.1.0-dev.N`) published under the `dev`
  dist-tag so nothing lands on `latest` (`npm publish --tag dev`).
- **The published interface is `dist/`, not `src/`.** `exports`/`types` point at built
  output (`dist/index.js`, `dist/types/index.d.ts`), `files` ships only `dist`, and
  `prepack` rebuilds so a tarball can never be stale. This replaces the workspace-era
  source-file exports, which existed only because the consumer compiled the package
  from source in the same repo.

## Consequences

- Consumers install a normal npm package; no workspace or repo coupling remains. The
  quiz repo swaps its `workspace:*` dependency for an exact published version.
- Scene-kit changes now reach consumers through a publish + version bump instead of
  instant workspace linking; `pnpm link`/overrides cover local development against a
  consumer.
- Generalization work (parameterizing plane ranges/snapping, theme injection,
  package-owned browser fixtures) happens here, after the split, as API-versioned
  changes.
- `git log`/`git blame` reach back through the extraction into the layer's original
  development, at the cost of carrying the quiz repo's pre-split history (including
  media assets) in this repo's pack forever.
