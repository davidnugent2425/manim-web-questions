# ADR 0008 — Extract the interactive scene layer into `manim-web-questions`

- Status: accepted
- Date: 2026-08-28
- Deciders: project owner + agent

## Context

ADR-0001 made every interactive scene framework-agnostic: a scene imports only
`manim-web` and the shared kit, and talks to its host purely through the typed
`SceneApi` / `SceneState` / `GradeResult` contract. That layer — the contract, the
scene lifecycle factory, the three scene families, and the interaction kit — contains
nothing 3Blue1Brown-specific, and nothing like it exists as a reusable package: it is
useful to anyone who wants graded interactive manim scenes in a web page.

The question _data model_ is a different animal: `QuestionDefinition` (interactive |
multiple-choice | matching), figures, explanations, the quiz sequencer, and the
markdown/KaTeX prose renderer involve no manim and are this repo's (the host's)
concern.

## Decision

- **A new workspace package, `packages/manim-web-questions`, owns the manim-coupled
  interactive layer**: the scene contract (`SceneApi`, `SceneState`,
  `SceneStateListener`, `GradeResult`, `QuestionMount`), the scene lifecycle factory
  (`interactive-scene.ts`), the vector-plane build-head (`plane-scene.ts`, `plane.ts`),
  the three scene families (`drag-target-scene.ts`, `basis-transform-scene.ts`,
  `polygon-drag-scene.ts`), the interaction kit (`coords`, `snapping`, `grab`, `arrow`,
  `mathtex`, `rails`, `target`, `answer-reveal`, `component-guides`,
  `reference-vector`, `vector-probes`), and the pure helpers they ride on (`grade`,
  `matrix2`, `state`, `epoch`, `theme`). Its only runtime dependency is `manim-web`.
- **`src/lib/` keeps the host-side model**: `question.ts` (the `QuestionDefinition`
  data model, re-exporting the scene contract), `lesson.ts`, `quiz.ts`, `matching.ts`,
  `shuffle.ts`, `text-grade.ts`, `md.ts`, `youtube.ts`.
- **`question.ts` splits at the contract seam.** The scene contract lives in the
  package; the host's `src/lib/question.ts` re-exports it so every existing import
  site — including the published `community-3b1b-quizzes` content package — keeps its
  exact public surface.
- **The package is consumed as `workspace:*` and is not yet published** (it is marked
  `private`). Publishing — under a user-scoped npm name, from its own repository —
  is a later, separate step; this extraction only proves the boundary in-repo while
  behavior stays byte-identical. Until then the package is consumed from source
  (`exports` → `./src/index.ts`); its lib build (`pnpm build:manim-web-questions`,
  exercised in CI) exists so the publish step only has to repoint `exports` at `dist/`.
- **One sanctioned deep import crosses the boundary.** The host's `src/lib/question.ts`
  re-exports the scene contract via a _relative_ path into the package source — not the
  bare specifier — so the content package's emitted declarations stay self-contained
  (the packed artifact carries the contract's `.d.ts` inside its own type tree). An
  ESLint `no-restricted-imports` rule keeps every other file on the bare specifier.
- The content package (`packages/questions`) bundles `manim-web-questions` into its
  build (a devDependency), so its published artifact remains self-contained with
  `manim-web` as its only external.

## Consequences

- The reusable layer now has an explicit, importable API (`manim-web-questions`), and
  its unit tests (coords, snapping, grade, matrix2, rails, state, epoch, target) moved
  with it.
- Questions and the shell import scene machinery from `manim-web-questions` and the
  data model from `@/lib/question`; the seam between "scene" and "question data" is
  enforced by the package boundary plus the lint rule above.
- Hoisting the package into its own repository later requires no further API change —
  only packaging and publishing work (chiefly repointing `exports` at `dist/`).
