# The package internals

What each part of `src/` is, what a host has to honor, and every knob a scene spec exposes.
[CONTEXT.md](../CONTEXT.md) holds the module-by-module vocabulary.

## The scene contract (`question.ts`)

A scene is a `QuestionMount`, a `(container: HTMLElement) => SceneApi` function:

```ts
interface SceneApi {
  checkAnswer(): GradeResult | null; // grade and lock, null while the scene is still building
  reset(): void; // fresh, un-graded scene, no page reload
  dispose(): void; // tear down listeners and DOM
  getState(): SceneState; // idle | not-ready | graded
  onState(listener: (state: SceneState) => void): () => void; // returns an unsubscribe
}
```

`GradeResult` is `{ ok, correct? }`, so it carries correctness and never display text. The
wording shown for a right or wrong answer stays the host's choice. A scene only ever talks
to its host through these methods and never reaches into DOM outside its container.

## The lifecycle factory (`interactive-scene.ts`)

`createInteractiveScene({ createCtx, build, grade, teardown?, devHook? })` owns the build
epoch, the idle / not-ready / graded state machine, teardown, and the `window.__test` hook
used to drive scenes deterministically in browser tests. The hook is on in dev builds. In a
packaged build a consumer opts in at runtime:

```ts
import { enableTestHook } from '@davidnugent2425/manim-web-questions';

enableTestHook(); // registers window.__test probes for e2e runs
```

## Scene families

One layer above the factory, so a concrete question supplies data and hooks only.

### `drag-target-scene.ts`

Drag one vector onto a target. Owns the draggable dot, the trailing arrow, the hugging
label, snap-on-release, the margin check, and the reveal choreography (recolor or consume
the answer, draw the green target arrow, migrate the label). A question supplies its
`start`, `target`, `labelLatex`, label placement, plus optional `decorate` (fixed content
drawn first) and `reveal` (its own hints) hooks. Add an `accept` predicate to grade any
answer with the right property rather than one exact vector, which is how open-ended
questions ("place any vector with a negative dot product") work. `target` still supplies the
example shown on reveal.

### `basis-transform-scene.ts`

Drag î and ĵ to perform a linear transformation. Owns the static reference grid, the live
transformed grid, both draggable basis vectors with their arrows and labels, snap-on-release,
per-column grading against the target matrix, and the reveal. Opt-in extras: renamed labels,
no live grid, the shaded parallelogram the pair spans, and a fixed vector carried through the
reader's transformation. It takes an `accept` predicate too, for questions like "give any
rank-1 transformation".

### `polygon-drag-scene.ts`

Drag polygon corners to a target polygon, freely or along an L-shaped rail. Owns the rail
guides, draggable dots, polygon synchronization, snap-on-release, per-corner margin grading,
and the green example reveal. A question supplies its corners in drawing order (fixed, or
draggable with a start and target, with a `pin` when the corner rides a rail) plus reference
arrows.

## Frame, snapping and drag limits

Every family renders a 700x440 canvas showing ±6 grid units by default, and every spec can
override the geometry and its interaction steps:

```ts
createDragTargetScene({
  // ...
  frame: { width: 440, height: 440, xRange: 4, xLength: 8 }, // FrameConfig, all optional
  snapGrid: 1, // drop snapping step in grid units, default 0.5, basis scenes default 1
  range: 4, // clamp for drops, in grid units, defaults to the frame's xRange
});

// Basis-transform scenes clamp per axis instead of a single range:
// dragLimit: { x: 2, y: 2 }, defaults to bounds derived from the frame.
```

`frame.ts` resolves a `FrameConfig` (canvas width and height, camera frame height, ±x grid
range, x world length) into the derived metrics scenes draw with.

## Theme

Styling is package-wide. `theme()` reads the active `Theme` (palette, font sizes, arrow and
faded-grid styling) and `setTheme(overrides)` replaces it. Each call starts from
`defaultTheme`, the faithful 3b1b/manim look, so an override only needs the parts it changes:

```ts
import { setTheme } from '@davidnugent2425/manim-web-questions';

setTheme({ palette: { vector: '#FF00AA', correct: '#00B3B3' } });
```

Set the theme before mounting.

## The interaction kit

The shared building blocks scenes compose:

| Module                                    | What it does                                       |
| ----------------------------------------- | -------------------------------------------------- |
| `coords.ts`                               | world (grid) to screen (pixel) mapping             |
| `snapping.ts`                             | grid snapping and clamping on release              |
| `grab.ts`                                 | grab forgiveness, so small handles are easy to hit |
| `arrow.ts`                                | the arrow that follows a dragged point             |
| `mathtex.ts`                              | async MathTex label rendering                      |
| `rails.ts`                                | projection onto an L-shaped rail                   |
| `target.ts`, `grade.ts`                   | margin checks and pure grading helpers             |
| `answer-reveal.ts`, `component-guides.ts` | reveal choreography and dashed guides              |
| `reference-vector.ts`, `vector-probes.ts` | fixed reference arrows and dev probes              |
| `plane.ts`, `plane-scene.ts`              | the number plane and the vector-plane build head   |
| `matrix2.ts`, `state.ts`, `epoch.ts`      | 2x2 matrix math, state machine, build epochs       |

## Hosting a scene

A host provides a container element, controls that call the `SceneApi`, and verdict UI
rendered from emitted `SceneState`.

### Plain HTML

The repo's own [e2e harness](../e2e/harness/) is a complete plain-HTML host. Its core:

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

[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes) is a
full Vue host built this way.
