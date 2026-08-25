# Contributing

Thanks for adding an interactive question! This repo is designed so a new question is
a **small, self-contained module** that reuses the shared kit — you should rarely
write scene plumbing yourself.

## The shape of a question

A question is a directory ending in `question.ts` that exports a `defineQuestion(...)`:

```
src/<series>/<chapter>/<question>/
  question.ts
```

`defineQuestion` takes `{ id, title, mount }`, where `mount(container)` returns a
`SceneApi`. The reference example is
`src/linear-algebra/chapter-1/drag-vector/question.ts` — copy it as a starting point.

### Rules of the road

1. **Scenes are framework-agnostic.** A `question.ts` imports only `manim-web` and the
   shared kit (`src/lib/*`) — never Vue and never other questions' internals. Rendering
   to page text/colors is the shell's job.
2. **Use the kit, don't reimplement.** Reach for `src/lib/` first: `createNumberPlane`
   - `createAxisLabels`, `snapPoint`, `withinMargin`, `createArrow`/`retargetArrow`,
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
6. **Test it.** Add:
   - a Vitest unit test under `tests/` for any new _pure_ logic in the kit, and
   - a Playwright spec under `e2e/` proving render / interaction / grading for the new
     question (model it on `e2e/drag-vector.spec.ts` + the typed helpers in
     `e2e/helpers.ts`).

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
