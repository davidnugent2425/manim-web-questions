# CONTEXT — shared vocabulary

## What this repo is

The home of **`@davidnugent2425/manim-web-questions`**: graded interactive
[manim-web](https://github.com/maloyan/manim-web) scenes. It owns the manim-coupled
interactive layer that any quiz/lesson host can embed — the typed scene contract, the
scene lifecycle factory, three reusable scene families, and the interaction kit. It was
extracted from
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes)
(this repo retains that full git history), and that repo remains the flagship consumer.

Everything host-side is deliberately **out of scope**: question data models,
multiple-choice/matching mechanics, quiz sequencing, prose/markdown rendering, and UI
frameworks. A scene communicates with its host only through the `SceneApi` contract.

## Key terms

- **Scene / interactive** — a framework-agnostic in-browser manim widget (renders to a
  `<canvas>` via manim-web) that the user manipulates (drag, click) to answer. Written
  in plain TypeScript with **no UI-framework dependency**, composed from the shared
  scene factory (`interactive-scene.ts`).
- **Host** — whatever application embeds a scene (e.g. a Vue quiz shell). The host
  renders all prose and verdict UI from emitted state; the scene never touches host DOM
  outside its own container.
- **SceneApi** — the typed contract a scene exposes to a host:
  `mount(container) → { checkAnswer(): GradeResult | null, reset(), dispose(), getState(), onState(cb) }`.
- **QuestionMount** — the `(container: HTMLElement) => SceneApi` function a scene
  factory returns; the single thing a host needs to embed a scene.
- **GradeResult** — a structured verdict `{ ok: boolean, correct? }`, carrying
  correctness only: the wording shown for a right or wrong answer is the host's choice.
- **SceneState** — the emitted lifecycle state: `idle` | `not-ready` | `graded` (with
  its `GradeResult`). Driven by the pure state machine in `state.ts`.
- **Scene factory** (`interactive-scene.ts`) — `createInteractiveScene({ createCtx,
build, grade, teardown?, devHook? })`: owns the build epoch, state machine, lifecycle
  (`api`), teardown, and the dev `__test` hook.
- **Scene family** — a parameterized scene one layer above the factory, so a concrete
  question supplies only data and hooks: `drag-target-scene.ts` (drag one vector onto a
  target, with `decorate`/`reveal` hooks and predicate grading via `accept`),
  `basis-transform-scene.ts` (drag î and ĵ to perform a transformation — with opt-in
  labels, span parallelogram, carried vector and no live grid), and
  `polygon-drag-scene.ts` (drag polygon corners, freely or along an L-shaped rail, to a
  target with per-corner margin grading).
- **Interaction kit** — the shared building blocks scenes compose: world↔screen
  coordinate math (`coords.ts`), grid snapping (`snapping.ts`), grab forgiveness
  (`grab.ts`), the arrow follower (`arrow.ts`), async MathTex rendering (`mathtex.ts`),
  rail projection (`rails.ts`), target checks (`target.ts`), answer reveal
  (`answer-reveal.ts`), dashed component guides (`component-guides.ts`), reference
  vectors and probes (`reference-vector.ts`, `vector-probes.ts`), and the vector-plane
  build-head (`plane-scene.ts`, `plane.ts`).
- **Build epoch** (`epoch.ts`) — the counter that invalidates in-flight async build work
  when a scene is reset or disposed mid-build.
- **Dev test hook** — `devHook(ctx)` returns a `window.__test` object (grid→screen
  mapping, position read-back, color read-back) so browser e2e — this repo's own suite
  and any consumer's — can drive the scene deterministically. Registered in dev builds
  (`import.meta.env.DEV`); in the packaged build a consumer opts in at runtime with
  `enableTestHook()`.
- **Harness / fixture** — `e2e/harness/` is the plain HTML dev page (`pnpm dev`) with a
  fixture picker, scene host, Check/Reset buttons, and a verdict line; `fixtures.ts`
  defines one package-owned scene per family (plus grading/constraint variants) that the
  Playwright specs under `e2e/` exercise.
- **Frame** (`frame.ts`) — the configurable canvas/plane geometry: a `FrameConfig`
  (canvas width/height, camera frame height, ±x grid range, x world length) plus the
  derived metrics (`frameMetrics`: frame width, unit scale, y ranges). Every scene
  family takes an optional `frame` in its spec, defaulting to `DEFAULT_FRAME`
  (700×440, 8-unit frame, ±6 over 13).
- **Theme** (`theme.ts`) — the active palette, font sizes, arrow and faded-grid styling
  scenes draw with. `theme()` reads it, `setTheme(overrides)` replaces it package-wide
  (each call starts from `defaultTheme`, the faithful 3b1b/manim look).

## Conventions

- The only runtime dependency is `manim-web`; the package stays UI-framework-free.
- World units vs screen pixels: scenes think in grid/world units; `coords.ts` owns the
  mapping. Canvas is mobile-first and resizes to its container.
- Per-mount state lives in the factory's `createCtx` object; no `window.*` pollution
  (the dev-only `__test` hook is the sanctioned exception).
- Published artifact is `dist/` only (`dist/index.js` + `dist/types/`), built by
  `pnpm build`; `src/` is never the published interface.
