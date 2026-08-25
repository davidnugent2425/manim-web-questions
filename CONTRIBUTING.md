# Contributing

Thanks for adding a question! This repo is designed so a new question is a **small,
self-contained module** that reuses the shared kit — you should rarely write scene
plumbing yourself. Under the **content-as-data** model (see
[docs/adr/0002-content-as-data.md](docs/adr/0002-content-as-data.md)), a question's prose
stays in the module as **portable data** and the shell renders it; only a custom
interactive carries its own renderer.

## Two kinds of question

Every question is a directory ending in `question.ts` that exports a type-discriminated
`defineQuestion(...)`:

```
src/<series>/<chapter>/<question>/
  question.ts
```

`defineQuestion` takes `{ type, id, title, prompt, explanation?, ... }`, where `type` is
one of:

- **`interactive`** — a custom manim scene. Add `mount(container)` returning a
  `SceneApi`. Reference example: `src/linear-algebra/chapter-1/drag-vector/question.ts`
  (copy it as a starting point).
- **`multiple-choice`** — pure data: `options: [{ text, isCorrect }]`. No renderer; the
  shell renders and grades. Reference: `.../vector-addition/question.ts`.
- **`matching`** — pure data: `matchPairs: [{ left, right }]` (the correct pairing). No
  renderer; the shell renders and grades all-or-nothing. Reference: `.../matching/question.ts`.

For **all** types, `prompt` is markdown + LaTeX data (with no embedded `###`/header
formatting — the shell decides styling), and the optional `explanation` is **typed**:
`{ kind: 'text', text }` prose or `{ kind: 'video', videoUrl }`. Content never carries an
`<iframe>`; for a `video` explanation the shell builds the embed. Questions never draw
their own prose. `id` must be unique and addressable in the catalog (`src/catalog.ts`).

## Interactive scenes — rules of the road

1. **Scenes are framework-agnostic.** A `question.ts` imports only `manim-web` and the
   shared kit (`src/lib/*`) — never Vue and never other questions' internals. Rendering
   prose/colors is the shell's job.
2. **Use the kit, don't reimplement.** Reach for `src/lib/` first: `createNumberPlane`,
   `createAxisLabels`, `snapPoint`, `withinMargin`, `createArrow`/`retargetArrow`,
   `renderMathTex`, `addGrabForgiveness`, `createStateMachine`. If you find yourself
   writing something generic, move it into `src/lib/` so the next question reuses it.
3. **Honor the `SceneApi` contract.** `checkAnswer` returns a **structured `GradeResult`**
   (`{ ok, correct?, feedback[] }`), not free-form text. The scene communicates with its
   host ONLY through `onState` / `getState` — it never reaches into host DOM.
4. **Keep state out of globals.** Use `createStateMachine`; no `window.*` pollution.
5. **Add a dev-only test hook.** Under `if (import.meta.env.DEV)`, expose a
   `window.__test` object (grid→screen mapping, position read-back, color read-back) so
   the browser e2e can drive the scene deterministically. It is stripped from
   production builds automatically.

## Test it

- a Vitest unit test under `tests/` for any new **pure** logic you add to the kit (e.g.
  the renderer or text grading); and
- a Playwright spec under `e2e/` proving render / interaction / grading for the new
  question (model interactive ones on `e2e/drag-vector.spec.ts`, data ones on
  `e2e/text-questions.spec.ts`, using the typed helpers in `e2e/helpers.ts`), and wire
  the question into `src/catalog.ts`.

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
- Public-facing docs describe _adding new questions_ only.
