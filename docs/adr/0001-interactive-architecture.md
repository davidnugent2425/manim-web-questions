# ADR 0001 — Interactive architecture

- Status: accepted
- Date: 2026-08-24
- Deciders: project owner + agent

## Context

The repo will host interactive 3Blue1Brown comprehension questions for many series /
chapters. Each interactive is an in-browser manim scene (drag/click to answer) built
on **maloyan/manim-web** (MIT, TypeScript, renders to `<canvas>` via WebGL/Three.js).
We need a shape that (a) keeps scenes reusable and easy for contributors to add, and
(b) keeps the display shell decoupled from any single scene.

## Decision

- **Scenes are framework-agnostic.** A question module imports only `manim-web` and the
  shared kit (`src/lib/*`) — no UI framework, no `window.*` globals. This is the key
  portability win: a scene can be embedded by any host.
- **Every question exposes a typed `SceneApi`**: `mount(container)` returns
  `{ checkAnswer(): GradeResult, reset(), dispose(), getState(), onState() }`.
  `checkAnswer` returns a **structured `GradeResult`** (`{ ok, correct?, feedback[] }`;
  `feedback` was later dropped — see ADR-0006).
  The scene communicates with its host **only through emitted `SceneState`** — it never
  reads or writes host DOM.
- **The display shell is Vue 3** (MIT, vendor-independent community governance, one of
  the most widely-used frameworks). It's thin: it mounts a scene via its `SceneApi`
  and renders UI from `SceneState`/`GradeResult`. Nothing scene-specific lives there.
- **Duplicate logic lives in a shared kit** (`src/lib/`): theme, numberplane +
  axis-label factory, snap-on-release, coordinate mapping, MathTex async helper, grab
  forgiveness, arrow follower, grading helpers, state emitter. Extract a fine-grained
  duplicate into the kit the moment a second question needs it.
- **Pragmatism:** a question may build its scene from the kit directly in its own
  `question.ts` (coarse) until a second question justifies finer kit seams.

## Consequences

- Contributors add a question as a self-contained `src/<series>/<chapter>/<question>/`
  module with a well-defined contract; writing generic scene plumbing is rare.
- The shell can grow into a quiz/catalog layer later without coupling to scene internals.
- Framework choice only affects the shell; switching or hosting plain-HTML scenes stays
  possible.
