# Contributing

Thanks for adding a question! This repo is designed so a new question is a **small,
self-contained module** that reuses the shared kit — you should rarely write scene plumbing
yourself. Under the **content-as-data** model (see
[docs/adr/0002-content-as-data.md](docs/adr/0002-content-as-data.md)), a question's prose
stays in the module as **portable data** and the shell renders it; only a custom interactive
carries its own renderer. Content is organised **lesson-first** (ADR-0003): the catalogue's
first page lists lessons, and picking one runs its quiz.

## Two kinds of question

Every question is a directory ending in `question.ts` that exports a type-discriminated
`defineQuestion(...)`:

```
src/<topic>/<lesson>/<question>/
  question.ts
```

(`<topic>` is only present for a lesson that belongs to one; a solo lesson drops that
segment — e.g. `src/<lesson>/<question>/`.)

`defineQuestion` takes `{ type, id, title, prompt, explanation?, ... }`, where `type` is one
of:

- **`interactive`** — a custom manim scene. Add `mount(container)` returning a `SceneApi`.
  Reference example: `src/linear-algebra/lesson-1/drag-vector/question.ts` (copy it as a
  starting point and compose it with the `manim-web-questions` package's scene factory,
  `packages/manim-web-questions/src/interactive-scene.ts`).
- **`multiple-choice`** — pure data: `options: [{ text, isCorrect }]`. No renderer; the
  shell renders and grades. Reference: `.../vector-addition/question.ts`.
- **`matching`** — pure data: `matchPairs: [{ left, right }]` (the correct pairing). No
  renderer; the shell renders two tile columns and grades all-or-nothing. Reference:
  `.../matching/question.ts`.

For **all** types, `prompt` is markdown + LaTeX data (with no embedded `###`/header
formatting — the shell decides styling), and the optional `explanation` is **typed**:
`{ kind: 'text', text }` prose or `{ kind: 'video', videoUrl }`. Content never carries an
`<iframe>`; for a `video` explanation the shell builds the embed. Questions never draw their
own prose. `id` must be unique, namespaced under its lesson id (e.g.
`linear-algebra/lesson-1/<question>`), and addressable in the catalogue.

A question that needs an illustration adds an optional **typed** `figure`
(`{ kind: 'image' | 'video', src, alt }`, see
[ADR-0004](docs/adr/0004-question-figures.md) and
[ADR-0007](docs/adr/0007-figure-media-ships-as-files.md)): commit the asset under
`src/assets/figures/`, import it **with the `?no-inline` suffix** so the published package
ships it as a file rather than base64 in the lesson module, and pass it as `src` with an
`alt` describing what it shows. Content never carries `<img>` markup, and a figure is
illustration only — it takes no part in grading. Reference:
`.../lesson-3/transform-matrix/question.ts`.

Figures are displayed 600 px wide, so keep the committed asset in the shape the rest are:
a still is **WebP** capped at 1200 px (`ffmpeg -i in.png -vf "scale='min(1200,iw)':-2"
-c:v libwebp -quality 82 out.webp`), and an animation is a silent **H.264 MP4** at its native
width (`ffmpeg -i in.gif -movflags +faststart -pix_fmt yuv420p -c:v libx264 -crf 28 -an
out.mp4`) carried as `kind: 'video'` — never a GIF, which costs several times the bytes for
the same frames.

## Adding a lesson

A **lesson** is the shell's navigation/quiz unit (`Lesson { id, title, topic?, questions[] }`
in `src/lib/lesson.ts`). To ship a new lesson:

1. Add its question directories under `src/<topic>/<lesson>/...` (a solo lesson has no topic).
2. Register it in the lesson catalogue `src/catalog.ts` with `defineLesson(...)`: its
   `id` (e.g. `linear-algebra/lesson-2`), a short `title`, an optional `topic` grouping
   label, and its `questions` in **quiz order**.

The shell picks the lesson up immediately — nothing else to wire. Adding a topic/multi-topic
navigation wrapper is future scope (deferred until a second lesson exists).

## Interactive scenes — rules of the road

1. **Scenes are framework-agnostic.** A `question.ts` imports only `manim-web` and the
   `manim-web-questions` package — never Vue and never other questions' internals.
   Rendering prose/colors is the shell's job.
2. **Use the kit and the scene factory, don't reimplement.** Compose your scene with
   `createInteractiveScene({ createCtx, build, grade, teardown?, devHook? })` — it owns the
   epoch, state machine, lifecycle (`api`), teardown, and the dev `__test` hook. Reach for
   `manim-web-questions` first: `createVectorPlaneScene`, `createNumberPlane`,
   `createAxisLabels`, `snapPoint`, `withinMargin`, `createArrow`/`retargetArrow`,
   `renderMathTex`, `addGrabForgiveness`. If you find yourself writing something generic,
   move it into the package so the next question reuses it.
3. **Honor the `SceneApi` contract.** `build`/`grade` keep the scene interacting through
   `checkAnswer` returning a **structured `GradeResult`** (`{ ok, correct? }`), carrying
   correctness and never display text; the scene communicates with its host ONLY through
   `onState` / `getState` — it never reaches into host DOM.
4. **Keep state out of globals.** Per-mount context lives in your `createCtx` object; no
   `window.*` pollution.
5. **Supply a dev-only test hook.** `devHook(ctx)` returns a `window.__test` object
   (grid→screen mapping, position read-back, color read-back) so the browser e2e can drive
   the scene deterministically. The factory strips it from production builds automatically.

## Test it

- a Vitest unit test for any new **pure** logic: under `tests/` for host-side logic (e.g.
  the sequencer, matching engine, renderer, or text grading), or under
  `packages/manim-web-questions/tests/` for scene-kit logic; and
- a Playwright spec under `e2e/` proving render / interaction / grading for the new
  question (model interactive ones on `e2e/drag-vector.spec.ts`, data ones on
  `e2e/text-questions.spec.ts`, quiz-flow ones on `e2e/quiz-shell.spec.ts`, using the typed
  helpers in `e2e/helpers.ts`), and wire the question into `src/catalog.ts`.

### Local check

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm test
pnpm test:e2e       # verifies in real Chromium
pnpm build
```

CI runs all of these on every pull request.

## Conventions & docs

- `CONTEXT.md` holds the shared vocabulary — read it before working here.
- Durable design decisions live in `docs/adr/`. Keep short-lived planning notes out of
  the repo (scratch notes are gitignored).
- Public-facing docs describe _adding new questions and lessons_ only.
