# manim-web-questions

Graded interactive [manim-web](https://github.com/maloyan/manim-web) scenes for the browser.
A scene renders to a `<canvas>`, the reader manipulates it (drag, click) to answer, and the
host grades it through a small typed API. No UI framework is required on either side, and
the only runtime dependency is `manim-web`.

## Install

```bash
npm install @davidnugent2425/manim-web-questions
```

Development prereleases are published under the `dev` dist-tag
(`npm install @davidnugent2425/manim-web-questions@dev`).

Node 22 or newer (Node 20 reached end of life in April 2026). The published artifact is
`dist/` (ESM plus type declarations), so any bundler that understands ESM works.

## Use it

Pick a scene family, hand it a spec, mount the returned function into an element, and drive
it through the returned `SceneApi`:

```ts
import { createDragTargetScene, type SceneState } from '@davidnugent2425/manim-web-questions';

const mount = createDragTargetScene({
  question: 'drag-v-to-3-2',
  start: [1, 1],
  target: [3, 2],
  labelLatex: '\\vec{v}',
  labelPoint: (dot) => [dot.x + 0.4, dot.y + 0.4, 0],
  gradedLabelPoint: (tip) => [tip[0] + 0.4, tip[1] + 0.4, 0],
  createExtra: () => ({}),
});

const api = mount(document.getElementById('scene')!);

api.onState((state: SceneState) => {
  if (state.kind === 'graded') showVerdict(state.result.ok); // wording is yours
});

checkButton.onclick = () => api.checkAnswer();
resetButton.onclick = () => api.reset();
```

That is the whole integration surface. A host supplies a container, controls that call
`checkAnswer()` / `reset()`, and verdict UI rendered from emitted state. The scene never
touches DOM outside its container and never decides wording, so grading results carry
correctness only.

Three scene families ship today: dragging one vector onto a target, dragging î and ĵ to
perform a linear transformation, and dragging polygon corners. Canvas geometry, snapping
and drag limits are per-scene options, and colors, fonts and arrow styling come from a
package-wide theme that defaults to the familiar 3b1b look.

[**Scene families, options and the interaction kit**](src/README.md) covers all of that in
detail, including a plain-HTML host and a Vue host you can copy. One graded scene from each
family, dragged and graded:

| Drag a vector onto a target                                                                                                       | Drag î and ĵ to transform the plane                                                                                            | Drag a polygon's corner                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| ![A cursor drags a vector around the plane until it snaps onto its target (-3, -3) and turns green](docs/images/drag-target.webp) | ![A cursor drags î and then ĵ, and the grid warps live with them until the matrix is graded](docs/images/basis-transform.webp) | ![A cursor drags the free corner of a polygon between vectors v and w until the parallelogram is graded](docs/images/polygon-free.webp) |

## Develop

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
pnpm build
pnpm test:types     # typechecks the built types as a NodeNext consumer would
pnpm dev            # plain HTML page mounting the fixture scenes, http://localhost:8080
```

`pnpm test:e2e` runs the browser suite in Chromium, see [e2e/README.md](e2e/README.md).
Dependency installs go through a 7-day release-age gate and a no-downgrade trust policy, and
skip auto-installing optional peers, all set in `pnpm-workspace.yaml`. CI runs the commands above on every
push, and a daily `pnpm audit` opens a `dependency-alert` issue for any high or critical advisory.
Publishing is maintainer-only, see [RELEASING.md](RELEASING.md).

[CONTRIBUTING.md](CONTRIBUTING.md) has the rules of the road for new scenes, and
[CONTEXT.md](CONTEXT.md) holds the shared vocabulary.

## Provenance

Extracted from the quiz app where the layer grew question by question. This repository
keeps that full git history, so `git log` and `git blame` reach back through the extraction.
