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
  idle/not-ready/graded state machine, teardown, and a `window.__test` hook for driving
  scenes deterministically in browser tests — on in dev builds, otherwise off unless a
  consumer opts in with `enableTestHook()`.
- **Three scene families**, one layer above the factory:
  - `drag-target-scene.ts` — drag a vector onto a target (snap-on-release grid, margin
    grading, answer reveal), with `decorate`/`reveal` hooks and predicate grading for
    open-ended answers;
  - `basis-transform-scene.ts` — drag î and ĵ to perform a linear transformation, with
    opt-in labels, span parallelogram, and carried vector;
  - `polygon-drag-scene.ts` — drag polygon corners, freely or along an L-shaped rail,
    with per-corner margin grading.
- **The interaction kit** — the shared building blocks scenes compose: coordinate math,
  snapping, grab forgiveness, arrows, async MathTex, rails, targets, answer reveal,
  guides, and probes.
- **Pure helpers, the frame, and the theme** — margin grading, 2×2 matrix math, the
  scene state machine, build epochs, the configurable canvas/plane geometry
  (`frame.ts`), and the themable palette/font/arrow styling defaulting to the faithful
  3b1b/manim look (`theme.ts`).

[CONTEXT.md](CONTEXT.md) holds the module-by-module inventory. The only runtime
dependency is `manim-web`.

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

## Hosting

A host provides three things: a container element, controls that call the `SceneApi`,
and verdict UI rendered from emitted `SceneState`. The scene never touches DOM outside
its container.

### Plain HTML

The repo's own e2e harness ([`e2e/harness/`](e2e/harness/)) is a complete plain-HTML
host — a picker, a mount `<div>`, Check/Reset buttons, and a verdict line. The core of
it:

```ts
let api: SceneApi | null = null;
let unsubscribe: (() => void) | null = null;

const show = (state: SceneState): void => {
  verdict.textContent =
    state.kind === 'graded' ? (state.result.ok ? 'Correct!' : 'Not quite.') : '';
  checkButton.disabled = state.kind === 'graded';
};

const mount = (questionMount: QuestionMount): void => {
  unsubscribe?.(); // drop the old subscription first
  api?.dispose(); // then tear the old scene down
  api = questionMount(host);
  unsubscribe = api.onState(show);
  show(api.getState());
};
```

### Vue

Mount in `onMounted`, dispose in `onBeforeUnmount`, and mirror state into a `ref`:

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { QuestionMount, SceneApi, SceneState } from '@davidnugent2425/manim-web-questions';

const props = defineProps<{ mount: QuestionMount }>();
const host = ref<HTMLDivElement | null>(null);
const state = ref<SceneState>({ kind: 'idle' });
let api: SceneApi | null = null;
let unsubscribe: (() => void) | null = null;

onMounted(() => {
  api = props.mount(host.value!);
  unsubscribe = api.onState((s) => (state.value = s));
});
onBeforeUnmount(() => {
  unsubscribe?.();
  api?.dispose();
});
</script>

<template>
  <div ref="host" />
  <button :disabled="state.kind === 'graded'" @click="api?.checkAnswer()">Check</button>
  <button @click="api?.reset()">Reset</button>
  <p v-if="state.kind === 'graded'">{{ state.result.ok ? 'Correct!' : 'Not quite.' }}</p>
</template>
```

[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes) is
a full Vue host built this way.

## Configuration

Every scene family renders a 700×440 canvas showing ±6 grid units by default, and each
spec can override the geometry and its interaction steps:

```ts
createDragTargetScene({
  // ...
  frame: { width: 440, height: 440, xRange: 4, xLength: 8 }, // FrameConfig, all optional
  snapGrid: 1, // drop snapping step in grid units (default 0.5; basis scenes default 1)
  range: 4, // clamp for drops, in grid units (defaults to the frame's xRange)
});

// Basis-transform scenes clamp per axis instead of a single range:
// dragLimit: { x: 2, y: 2 } (defaults to bounds derived from the frame).
```

Styling is a package-level theme: `theme()` returns the active `Theme` (palette, font
sizes, arrow and faded-grid styling), which defaults to the faithful 3b1b/manim look
(`defaultTheme`). Override it before mounting; each call starts from the defaults:

```ts
import { setTheme } from '@davidnugent2425/manim-web-questions';

setTheme({ palette: { vector: '#FF00AA', correct: '#00B3B3' } });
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
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
pnpm build       # dist/index.js + dist/types/
pnpm exec playwright install chromium   # once
pnpm test:e2e    # browser mechanics suite against the e2e/harness fixtures
npm pack --dry-run
```

`pnpm dev` serves the e2e harness (a plain HTML page mounting the fixture scenes) on
http://localhost:8080 for interactive poking.

CI runs all of these on every push. Publishing is manual and maintainer-only, never CI:
dev prereleases (`0.1.0-dev.N`) go out with `npm publish --tag dev` so nothing lands on
`latest`, and every publish goes to the user-scoped `@davidnugent2425/manim-web-questions`
(the unscoped name is deliberately unclaimed). `prepack` rebuilds `dist/`, and
`publishConfig.access: "public"` is set, so no extra flags are needed.

## Supply chain

`pnpm-workspace.yaml` enforces a 7-day `minimumReleaseAge` on dependency versions and a
`no-downgrade` trust policy; see the comments there for the typia pin rationale.

## Provenance

Extracted from
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes),
where the layer was built question-by-question; this repository retains that full git
history, so `git log`/`git blame` reach back through the extraction.
