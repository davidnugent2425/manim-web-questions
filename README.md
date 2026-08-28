# manim-web-questions

Graded interactive [manim-web](https://github.com/maloyan/manim-web) scenes for the browser.
A scene renders to a `<canvas>`, the reader manipulates it (drag, click) to answer, and the
host grades it through a small typed API. No UI framework is required on either side, and
the only runtime dependency is `manim-web`.

| Drag a vector onto a target                                                                                    | Drag î and ĵ to transform space                                                                  | Drag polygon corners                                                                          |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| ![A draggable vector labelled with the column vector it should match, on a grid](docs/images/drag-target.webp) | ![The basis vectors v and w dragged to span a shaded parallelogram](docs/images/basis-span.webp) | ![A shaded polygon whose corners are draggable dots on a grid](docs/images/polygon-free.webp) |

## Install

> Not on the public registry yet. Once it lands the install line becomes
> `npm install <FINAL_NPM_PACKAGE_NAME>` and the package page will live at
> `https://www.npmjs.com/package/<FINAL_NPM_PACKAGE_NAME>`.

Development prereleases are published under the `dev` dist-tag (there is no `latest` yet):

```bash
npm install @davidnugent2425/manim-web-questions@dev
```

Node 20 or newer. The published artifact is `dist/` (ESM plus type declarations), so any
bundler that understands ESM works.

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
detail, including a plain-HTML host and a Vue host you can copy.
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes) is a
full Vue host built on this package, with fourteen lessons of linear-algebra questions.

## Develop

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
pnpm build
pnpm dev            # plain HTML page mounting the fixture scenes, http://localhost:8080
```

`pnpm test:e2e` runs the browser suite in Chromium, see [e2e/README.md](e2e/README.md).
Dependency installs go through a 7-day release-age gate and a no-downgrade trust policy, set
in `pnpm-workspace.yaml`. CI runs everything above on every push. Publishing is manual and
maintainer-only, never CI, see [RELEASING.md](RELEASING.md).

[CONTRIBUTING.md](CONTRIBUTING.md) has the rules of the road for new scenes, and
[CONTEXT.md](CONTEXT.md) holds the shared vocabulary.

## Provenance

Extracted from
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes), where
the layer grew question by question. This repository keeps that full git history, so
`git log` and `git blame` reach back through the extraction.
