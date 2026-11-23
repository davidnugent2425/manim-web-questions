# Contributing

This package owns the **manim-coupled interactive layer** only: the `SceneApi` contract,
the scene lifecycle factory, the scene families, and the interaction kit (`CONTEXT.md`
holds the module-by-module inventory). Host concerns —
question data models, multiple-choice/matching mechanics, quiz sequencing, prose
rendering — belong in consumers (see
[community-3b1b-quizzes](https://github.com/davidnugent2425/community-3b1b-quizzes), the
flagship consumer).

`CONTEXT.md` also holds the shared vocabulary — read it before working here.

## Rules of the road

1. **Stay framework-agnostic.** The package imports only `manim-web`; never a UI
   framework. Rendering prose/verdict wording is the host's job.
2. **Honor the `SceneApi` contract.** A scene communicates with its host ONLY through
   `checkAnswer` (returning a structured `GradeResult` `{ ok, correct? }`, carrying
   correctness and never display text) and `onState`/`getState` — it never reaches into
   host DOM outside its container.
3. **Compose with the factory, don't reimplement.** New scenes are built from
   `createInteractiveScene({ createCtx, build, grade, teardown?, devHook? })` — it owns
   the epoch, state machine, lifecycle, teardown, and the dev `__test` hook. Generalize
   a duplicate into the kit the moment a second scene needs it.
4. **Keep state out of globals.** Per-mount context lives in the `createCtx` object; no
   `window.*` pollution (the dev-only `__test` hook is the sanctioned exception).
5. **Supply a dev-only test hook.** `devHook(ctx)` returns a `window.__test` object
   (grid→screen mapping, position read-back, color read-back) so browser e2e — this
   repo's suite and any consumer's — can drive the scene deterministically. The factory
   registers it in dev builds only; a consumer of the packaged build opts in at runtime
   with `enableTestHook()`.

## Test it

Pure logic (coordinate math, snapping, grading, matrices, state machine, epochs, rails,
targets) gets a Vitest unit test under `tests/`. Rendered/interactive behavior is proven
by the Playwright suite under `e2e/`: `e2e/harness/` is a plain HTML page (`pnpm dev`)
that mounts package-owned fixture scenes — one per scene family, plus grading/constraint
variants — and the specs drive them through the harness's Check/Reset controls and the
dev-only `window.__test` probes. New scene-family behavior gets a fixture + spec here;
consumer repos keep their own e2e for content and host integration.

## Local check

```bash
pnpm install
pnpm typecheck && pnpm lint && pnpm format:check && pnpm test
pnpm build
pnpm exec playwright install chromium   # once
pnpm test:e2e
npm pack --dry-run
```

CI runs all of these on every push. Publishing is maintainer-only, from an approved
GitHub Release — see [RELEASING.md](RELEASING.md).

## Conventions & docs

- Durable design decisions live in `docs/adr/`. Keep short-lived planning notes out of
  the repo (scratch notes are gitignored).
