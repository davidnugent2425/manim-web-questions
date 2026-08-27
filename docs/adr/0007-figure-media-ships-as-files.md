# ADR 0007 — Figure media ships as files, and an animated figure is a video

- Status: accepted
- Date: 2026-08-27
- Deciders: project owner + agent

## Context

ADR-0004 gave a question one typed `figure`, whose single variant was
`{ kind: 'image', src, alt }` pointing at an asset committed under `src/assets/figures/`.
Both halves of that turned out to be expensive for the published package:

- The seven animated figures were the legacy GIFs, i.e. a 256-colour palette with no
  inter-frame compression, over anti-aliased manim renders: 8.9 MiB for 600×337 frames,
  against 0.9 MiB for all eight still figures put together.
- Vite ignores `build.assetsInlineLimit` under `build.lib` and base64-inlines every imported
  asset (vitejs/vite#3295, #7656, #9997). So each figure was embedded in the lesson module
  that referenced it, 33% larger than on disk: `packages/questions/dist` was 14 MB, ~13.5 MB
  of it media inside JavaScript. A consumer importing one lesson downloaded, parsed and
  re-downloaded on every deploy every figure in it, cached as code rather than as media.

No comparable package ships media that way: `emoji-datasource-*` ships thousands of PNGs as
files, `flag-icons` its SVGs referenced from CSS, `pdfjs-dist` its cmaps and fonts as files a
consumer copies, KaTeX its fonts beside its CSS, MathJax its fonts in a separate on-demand
package. Inlining is the norm only for sub-KB icons.

## Decision

This **amends** ADR-0004 (the typed figure); that record keeps its original text.

- `QuestionFigure` gains a second variant, `{ kind: 'video', src, alt }`, for a figure that
  animates. The frames are the same; the encoder is H.264 instead of GIF. As with an image,
  content carries no markup and the host decides how to present it — this shell plays it
  muted, looping, inline and without controls, so it reads as an animated figure, and puts
  `alt` on `aria-label` because a `<video>` has no `alt`.
- Figure assets are imported with Vite's **`?no-inline`** suffix, so the published package
  emits them as hashed files under `dist/assets/` and references them as
  `new URL('assets/…', import.meta.url)`. The package build sets `base: './'` to keep those
  URLs relative to the module, wherever the package sits in a consumer's tree.
- Committed figure media is sized for how it is displayed (600 px wide in this shell):
  stills are WebP capped at 1200 px (2× for retina), animations are H.264 MP4 at their
  native 600 px.
- `scripts/test-packed-package.mjs` asserts the packed tarball ships figure media as files,
  contains no `data:image/` or `data:video/` payload in its modules, and keeps both its
  modules and its media inside a byte budget set just above what it actually ships.

## Consequences

- The published package drops from ~14 MB to 1.47 MB, of which 104 kB is JavaScript and
  1.36 MB is figure files a consumer's bundler fingerprints and caches as media; only the
  figures a page renders are fetched.
- `src/assets/figures/` holds no GIFs: 9.83 MiB → 1.29 MiB in version control, with the same
  frames and dimensions.
- A host must render two figure variants rather than one. Autoplay is safe because these
  videos are muted, which every current browser allows.
- A question that needs an animated figure commits an MP4 and sets `kind: 'video'`; the
  size budget in the packed-package test is what fails if a future figure regresses to an
  inlined or oversized asset.
