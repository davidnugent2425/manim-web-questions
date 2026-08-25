# community-3b1b-quizzes

Interactive comprehension questions for 3blue1brown's video series, running in the
browser. Each question is a **self-contained, framework-agnostic** manim scene built
with [maloyan/manim-web](https://github.com/maloyan/manim-web) (renders to a
`<canvas>`), hosted by a thin **Vue 3** shell. The repo is structured so contributors
can add questions for any series / chapter.

## What's here (first chunk)

- **Shared kit** in `src/lib/` — the reusable building blocks that keep every question
  small: theme (the faithful 3b1b/manim palette + fonts), numberplane factory, axis
  labels, snap-on-release, world↔screen coordinate math, MathTex async helper, grab
  forgiveness, arrow follower, grading helpers, and the `SceneApi` contract.
- **One example question** — _Linear algebra, Chapter 1: "Drag the vector to its
  label"_ at `src/linear-algebra/chapter-1/drag-vector/`, composed entirely from the
  kit.
- **A thin Vue 3 shell** (`src/App.vue`) that mounts a question via its `SceneApi`.
- **Unit tests** (Vitest) for the pure logic + **browser parity e2e** (Playwright) that
  proves the scene really renders and grades in Chromium.

## Prereqs

- **Node.js ≥ 20**
- **pnpm ≥ 11** — the repo enforces a dependency release-age gate (see
  [Supply chain](#supply-chain)).

## Getting started

```bash
pnpm install
pnpm dev         # open http://localhost:8080
```

## Scripts

| Command          | What it does                                                      |
| ---------------- | ----------------------------------------------------------------- |
| `pnpm dev`       | Vite dev server on http://localhost:8080 (localhost only)         |
| `pnpm dev:host`  | Dev server reachable from outside this machine (`0.0.0.0:8080`)   |
| `pnpm build`     | typecheck + production build                                      |
| `pnpm typecheck` | `vue-tsc` on `tsconfig.json` and `tsconfig.node.json`             |
| `pnpm test`      | Vitest unit tests                                                 |
| `pnpm test:e2e`  | Playwright browser tests (needs Chromium; auto-starts dev server) |
| `pnpm lint`      | ESLint                                                            |
| `pnpm format`    | Prettier (writes)                                                 |

## Project structure

```
src/
  lib/                              shared kit (framework-agnostic)
    theme.ts plane.ts coords.ts     palette + numberplane + coordinate math
    snapping.ts mathtex.ts grab.ts  snap-on-release, async text, grab forgiveness
    arrow.ts grade.ts state.ts      arrow follower, grading, state emitter
    question.ts                     the SceneApi + QuestionDefinition contract
  linear-algebra/
    chapter-1/
      drag-vector/
        question.ts                 the example question (composed from the kit)
  App.vue                           the Vue 3 shell (view only)
tests/                              unit tests
e2e/                                browser parity tests
```

## How questions work

Every question is a **framework-agnostic scene** exposing a small typed contract — the
`SceneApi` (see `src/lib/question.ts`):

```ts
interface SceneApi {
  checkAnswer(): GradeResult; // grade + lock interaction, return a structured verdict
  reset(): void; // fresh, un-graded scene (no page reload)
  dispose(): void; // tear down listeners + DOM
  getState(): SceneState; // idle | graded
  onState(listener): () => void; // subscribe; the shell renders from these events
}
```

The shell mounts `api = question.mount(container)`, renders UI purely from
`SceneState`/`GradeResult`, and never pokes at the scene's canvas internals. Question
text as data and a full quiz/catalog layer are planned future work — this chunk proves
the reusable core and the contribution path.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to add a question, and
`docs/adr/` for the architecture decisions.

## Supply chain

`pnpm-workspace.yaml` sets:

- `minimumReleaseAge: 10080` — no dependency younger than 7 days can be installed
  (pnpm 11's built-in floor is 1 day; we raise it).
- `trustPolicy: no-downgrade` — refuse to install a version with weaker publisher
  trust evidence than an earlier one. The `typia`/`@typia/*` stack is pinned under
  `overrides` to the last provenance-attested 12.x (`12.1.1`), so the tree passes this
  check with no exemption (see the note in `pnpm-workspace.yaml`).

## License

MIT
