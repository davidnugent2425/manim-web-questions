# CONTEXT — shared vocabulary

## What this repo is

An open-source home for interactive comprehension questions tied to 3blue1brown's
video series. Seeded with a linear-algebra question, it is structured so contributors
can add questions for any series / chapter.

It ships the **interactive components** only — question text, prompts, and a quiz
framework are deliberately out of scope for now.

## Key terms

- **Interactive / scene** — a framework-agnostic in-browser manim widget (renders to a
  `<canvas>` via maloyan/manim-web) that the user manipulates (drag, click) to answer.
  Written in plain TypeScript with **no UI-framework dependency**.
- **Question** — a directory under `src/<series>/<chapter>/<question>/` ending in a
  `question.ts` that mounts an interactive.
- **SceneApi** — the typed contract a scene exposes to a host:
  `mount(container) → { checkAnswer(): GradeResult, reset(), dispose(), onState(cb) }`.
  The host renders UI from emitted state; the scene never touches host DOM directly.
- **GradeResult** — a structured verdict `{ ok: boolean, correct?, feedback[] }`,
  not free-form text.
- **Shell** — the (Vue 3) display app that hosts interactives: prompt, canvas,
  Check / Reset controls, verdict. Thin; scene logic stays in the scene.
- **lib kit (`src/lib/`)** — shared building blocks reused across many questions:
  theme (the faithful 3b1b/manim palette), plane factory, axis-label generator,
  snap-on-release, world↔screen coordinate mapping, MathTex async helper,
  grab-forgiveness hitbox, arrow follower, grade helpers. Extract a fine-grained
  duplicate here the moment a second question needs it.

## Conventions

- Dev server binds `localhost:8080` by default; `pnpm dev:host` binds `0.0.0.0` when it
  must be reachable from outside this machine. Canvas is mobile-first and resizes to its
  container.
- Palette, fonts, and arrow sizing are the faithful 3b1b/manim constants in
  `src/lib/theme.ts`.
- A dev-only test hook is exposed for e2e but never shipped in production builds.
