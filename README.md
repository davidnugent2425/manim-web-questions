# manim-web-questions

Graded interactive [manim-web](https://github.com/maloyan/manim-web) scenes: a
framework-agnostic mount/grade contract, reusable scene families, and an interaction
kit. A **scene** renders to a `<canvas>`, the user manipulates it (drag, click) to
answer, and the host grades it through a typed API — no UI framework required on either
side.

Published as **`@davidnugent2425/manim-web-questions`** (currently dev prereleases only;
see [Installing](#installing)).

## What's here

- **The scene contract** (`question.ts`) — the typed API an interactive exposes to any
  host: `mount(container) → SceneApi` with `checkAnswer(): GradeResult | null`,
  `reset()`, `dispose()`, and `getState()`/`onState(cb)` state subscription. A
  `GradeResult` (`{ ok, correct? }`) carries correctness only — display wording stays
  the host's choice.
- **The scene lifecycle factory** (`interactive-scene.ts`) — owns the build epoch, the
  idle/not-ready/graded state machine, teardown, and a dev-only `window.__test` hook
  (stripped from production builds) for driving scenes deterministically in browser
  tests.
- **Three scene families**, one layer above the factory:
  - `drag-target-scene.ts` — drag a vector onto a target (snap-on-release grid, margin
    grading, answer reveal), with `decorate`/`reveal` hooks and predicate grading for
    open-ended answers;
  - `basis-transform-scene.ts` — drag î and ĵ to perform a linear transformation, with
    opt-in labels, span parallelogram, and carried vector;
  - `polygon-drag-scene.ts` — drag polygon corners, freely or along an L-shaped rail,
    with per-corner margin grading.
- **The interaction kit** — world↔screen coordinate math (`coords.ts`), grid snapping
  (`snapping.ts`), grab forgiveness (`grab.ts`), arrow follower (`arrow.ts`), async
  MathTex rendering (`mathtex.ts`), rail projection (`rails.ts`), target checks
  (`target.ts`), answer reveal (`answer-reveal.ts`), dashed component guides
  (`component-guides.ts`), reference vectors and probes (`reference-vector.ts`,
  `vector-probes.ts`), and the vector-plane build-head (`plane-scene.ts`, `plane.ts`).
- **Pure helpers** — margin grading (`grade.ts`), 2×2 matrix math (`matrix2.ts`), the
  scene state machine (`state.ts`), and build epochs (`epoch.ts`).
- **Theme** (`theme.ts`) — the faithful 3b1b/manim palette, fonts, and arrow sizing.

The only runtime dependency is `manim-web`.

## Example

A minimal host mounts a scene and renders its own UI from emitted state:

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

const api = mount(document.getElementById('scene-container')!);
api.onState((state: SceneState) => {
  if (state.kind === 'graded') {
    showVerdict(state.result.ok); // wording/UI is the host's job
  }
});

checkButton.onclick = () => api.checkAnswer();
resetButton.onclick = () => api.reset();
```

### Real-world example

**[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes)**
is the flagship consumer: a Vue 3 quiz shell with fourteen lessons of linear-algebra
comprehension questions for 3Blue1Brown's catalogue, whose interactive questions are all
built from this package's scene families.

## Installing

Only dev prereleases exist so far, published under the `dev` dist-tag (there is no
`latest` yet):

```bash
pnpm add @davidnugent2425/manim-web-questions@dev
```

## Development

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test
pnpm build       # dist/index.js + dist/types/
npm pack --dry-run
```

CI runs all of these on every push. Publishing is manual — see
[RELEASING.md](RELEASING.md).

## Supply chain

`pnpm-workspace.yaml` enforces a 7-day `minimumReleaseAge` on dependency versions and a
`no-downgrade` trust policy; see the comments there for the typia pin rationale.

## Provenance

Extracted from
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes),
where the layer was built question-by-question; this repository retains that full git
history, so `git log`/`git blame` reach back through the extraction.
