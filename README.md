# community-3b1b-quizzes

Comprehension questions for 3Blue1Brown's catalogue, running in the browser. A question is
a self-contained, framework-agnostic module; a thin **Vue 3** shell hosts it. Under the
**content-as-data** model (see [ADR-0002](docs/adr/0002-content-as-data.md)), question prose
is plain portable data the shell renders, and only a custom interactive scene carries its own
renderer. The shell is **lesson-first** (see [ADR-0003](docs/adr/0003-lesson-centric-catalogue-quiz-shell.md)):
the first page lists **lessons**, picking one runs its **quiz**, and a dev-only mode lets you
browse a single question. The repo is structured so contributors can add questions for any
lesson / topic.

## What's here

- **The interactive scene layer** in `packages/manim-web-questions/` (a workspace
  package; see [ADR-0008](docs/adr/0008-extract-manim-web-questions.md)) — the
  manim-coupled building blocks that keep every interactive question small: the typed
  `SceneApi` contract, the shared scene factory (`interactive-scene.ts` +
  `plane-scene.ts` + `drag-target-scene.ts` + `basis-transform-scene.ts` +
  `polygon-drag-scene.ts`), theme (the faithful 3b1b/manim palette + fonts), numberplane
  factory, axis labels, snap-on-release, world↔screen coordinate math, MathTex async
  helper, grab forgiveness, arrow follower, grading helpers, the dashed component-guide
  reveal (`component-guides.ts`), and pure 2x2 matrix math and rail projection
  (`matrix2.ts` + `rails.ts`). Its only dependency is `manim-web`.
- **The host kit** in `src/lib/` — the question **data model** (`question.ts`: the
  `QuestionDefinition` contract), a **markdown + LaTeX (KaTeX) renderer** (`md.ts`) for
  host prose, pure text-question grading (`text-grade.ts`), the pure quiz sequencer
  (`quiz.ts`), the matching engine (`matching.ts` + `shuffle.ts`), and the lesson type
  (`lesson.ts`).
- **Fourteen lessons, seventy questions** — the shipped catalogue covers Linear Algebra
  Lessons 1–4, 6–11 and 13–16 (chapter 12 has no quiz). It includes multiple-choice and
  matching questions plus interactive
  scenes for dragging vectors, transforming basis vectors, and dragging polygon corners;
  every non-interactive question is pure data the shell renders and grades. The
  `drag-target-scene.ts` and `basis-transform-scene.ts` families support predicate grading
  for open-ended answers (see
  [ADR-0005](docs/adr/0005-predicate-graded-interactives.md)).
- **A lesson-first quiz shell** (Vue 3) — the first page (`/`) lists the shipped lessons
  (`LessonList`); picking one starts a **quiz** (`QuizSession`): questions are asked one at a
  time, grading locks each, an explicit **Next** advances (never backward, no per-question
  reset), and the run ends with a score + per-question results + **Retake**. Matching is two
  shuffled tile columns paired left-then-right. A **dev-only** "browse a single question"
  control (`SingleQuestionBrowser`, stripped from production builds) keeps the classic
  picker + per-question Reset for manual exploration.
- **Unit tests** (Vitest) for the pure logic + **browser parity e2e** (Playwright) that
  prove the scenes, the data questions, and the quiz flow really render and grade in
  Chromium.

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
packages/
  manim-web-questions/              the interactive scene layer (workspace package)
    src/
      question.ts                   the SceneApi / GradeResult scene contract
      interactive-scene.ts          shared scene factory (lifecycle + dev hook)
      plane-scene.ts plane.ts       shared vector-plane scene build-head + numberplane
      drag-target-scene.ts          shared "drag a vector onto a target" scene
      basis-transform-scene.ts      shared "drag î and ĵ to transform the grid" scene
      polygon-drag-scene.ts         draggable-corner polygon scene with margin grading
      theme.ts coords.ts            palette + fonts, world↔screen coordinate math
      snapping.ts mathtex.ts grab.ts  snap-on-release, async text, grab forgiveness
      arrow.ts grade.ts state.ts    arrow follower, grading, state emitter
      answer-reveal.ts              the reveal gestures the scene families share
      component-guides.ts           the dashed component-guide reveal
      matrix2.ts rails.ts           pure 2x2 matrix / basis math, L-shaped rail projection
    tests/                          unit tests for the scene layer's pure logic
  questions/                        the publishable content package (lessons as data)
src/
  lib/                              host kit (data model + text questions + prose)
    question.ts                     the QuestionDefinition data model
    md.ts                           markdown + LaTeX (KaTeX) host prose renderer
    text-grade.ts                   pure MCQ / matching grading
    quiz.ts                         pure quiz sequencer (grade -> next -> score)
    matching.ts shuffle.ts          matching engine + shuffle (two-column tiles)
    lesson.ts                       the Lesson type (nav/quiz unit)
  catalog.ts                        the lesson catalogue (LESSONS)
  components/
    LessonList.vue                  first page: the shipped lessons
    QuizSession.vue                 a lesson's quiz (progress, Next, results, Retake)
    QuestionPanel.vue               one question: interactive/MCQ/matching + verdict
    MatchingWidget.vue              two-column matching tiles
    SingleQuestionBrowser.vue       dev-only single-question browse + Reset
  linear-algebra/
    lesson-1/
      drag-vector/                  interactive: drag the vector to its label
      add-vectors/                  interactive: drag the sum vector
      scaled-vector/                interactive: drag the scaled vector -2.5v
      matching/                     data: match the character to their view of vectors
      vector-addition/              data: multiple-choice vector addition
    lesson-2/
      key-terms/                    data: match span / basis / scalar / linear combination
      unit-vector-combination/      data: multiple-choice combination of î and ĵ
      linear-combinations/          data: multiple-choice, select all that apply
      drag-linear-combination/      interactive: drag the combination -v - 2w
      span-shapes/                  data: match vector pairs to their span's shape
      linear-independence/          data: multiple-choice linear independence
    lesson-3/
      transform-matrix/             data: multiple-choice, figure: which matrix is this
      transform-i-and-j/            interactive: drag î and ĵ to perform a transformation
      non-linear-transformation/    data: multiple-choice, figure: why is this not linear
      transformed-vector/           data: multiple-choice, video explanation
      matrix-vector-product/        data: multiple-choice matrix-vector product
      collapse-to-a-line/           data: multiple-choice, select all that apply
    lesson-4/
      composition-order/            data: multiple-choice, video explanation
      composition-animation/        data: multiple-choice, figure: which composition
      rotate-and-scale/             interactive: drag î and ĵ to compose two transformations
      rightmost-column/             data: multiple-choice, video explanation
    lesson-6/
      parallelogram-area/           interactive: drag two railed corners to match the target
      determinant-formula/          data: multiple-choice determinant of a 2x2 matrix
      scaled-area/                  data: multiple-choice, figure: area after a transform
      original-y-component/         data: multiple-choice, figure: recover the input
      parallelogram-as-determinant/ data: multiple-choice, figure: which determinant
      signed-area/                  data: multiple-choice, figure: negative determinant
      cramer-x-component/           data: multiple-choice, figure: Cramer's rule
    lesson-7/
      system-as-matrix-equation/    data: multiple-choice
      identity-transformation/      data: multiple-choice
      has-an-inverse/               data: multiple-choice, figure: which has an inverse
      rank-1-transformation/        interactive: drag î and ĵ to any rank-1 transformation
      rank-and-column-space/        data: match rank to its column space
      full-rank-animation/          data: multiple-choice, figure: is this full rank
      determinant-and-null-space/   data: match determinant to its null space
    lesson-8/
      dimension-change-of-a-matrix/ data: multiple-choice
      dimension-change-of-a-column-vector/
                                    data: multiple-choice
      matrix-shape-2d-to-3d/        data: multiple-choice
      matrix-shape-3d-to-1d/        data: multiple-choice
    lesson-9/
      negative-dot-product/         interactive: drag a vector with predicate grading
      zero-dot-product/             interactive: drag a vector with predicate grading
      geometric-dot-product/        data: multiple-choice
      calculate-dot-product/        interactive: drag the dot product onto the x axis
      dot-product-as-matrix-product/
                                    data: multiple-choice
    lesson-10/
      parallelogram-for-cross-product/
                                    interactive: drag the free corner to close the parallelogram
      what-is-cross-product/        data: multiple-choice, figure: the cross product's value
      cross-product-of-three/       interactive: place two vectors spanning a given area
      cross-product-direction/      data: multiple-choice, figure + video: which direction
    lesson-11/
      dot-product-geometric-calculation/
                                    data: multiple-choice
      cross-product-orientation/    data: multiple-choice
      cross-product-length/         data: multiple-choice
      parallelepiped-volume/        data: multiple-choice
      parallelepiped-volume-methods/
                                    data: match the volume terms, figure: a parallelepiped
    lesson-13/
      basis-to-standard/            data: multiple-choice, video explanation
      standard-to-basis/            data: multiple-choice
      change-of-basis/              interactive: drag î and ĵ, carrying a vector along
      conjugated-transformation/    data: multiple-choice
    lesson-14/
      which-are-eigenvectors/       data: multiple-choice, select all, figure: an animation
      what-are-eigenvalues/         data: match eigenvector to eigenvalue, figure
      other-eigenvectors/           data: multiple-choice, select all, figure
      eigenvector-equation-components/
                                    data: match the equation's symbols to their names
      rewrite-lambda-i-v/           data: multiple-choice
      eigenvector-equation-rearranged/
                                    data: multiple-choice
      eigenvalue-determinant/       data: multiple-choice
      j-as-eigenvector/             interactive: any transformation with ĵ as an eigenvector
    lesson-15/
      eigenvalue-trick-terms/       data: match the trick's terms to their formulas
      mean-of-eigenvalues/          data: multiple-choice
      product-of-eigenvalues/       data: multiple-choice
    lesson-16/
      vector-space-rules/           data: match the eight vector-space rules to their names
      function-to-vector/           interactive: drag a polynomial's coefficients as a vector
  App.vue                           the Vue 3 shell (mode hub: lessons / quiz / dev browse)
tests/                              unit tests
e2e/                                browser parity tests
```

## How questions work

Every question is a **type-discriminated `QuestionDefinition`** (see
`src/lib/question.ts` and `CONTEXT.md`):

- **`interactive`** — a framework-agnostic manim scene exposing a small typed contract, the
  `SceneApi`:

  ```ts
  interface SceneApi {
    checkAnswer(): GradeResult | null; // grade + lock interaction (null while still building)
    reset(): void; // fresh, un-graded scene (no page reload)
    dispose(): void; // tear down listeners + DOM
    getState(): SceneState; // idle | not-ready | graded
    onState(listener): () => void; // subscribe; the shell renders from these events
  }
  ```

  The shell mounts `api = question.mount(container)`, renders UI purely from
  `SceneState`/`GradeResult`, and never pokes at the scene's canvas internals. The contract
  and all scene machinery live in the `manim-web-questions` workspace package
  (`packages/manim-web-questions/`); scenes are built through its shared factory
  (`interactive-scene.ts`), so a contributor writes only the per-question build / grade /
  dev probes. The shipped interactives come in three families, each with its own layer on
  top of that factory:

  - `drag-target-scene.ts` — drag **one** vector onto a target. It owns the draggable
    dot, the trailing arrow, the hugging label, snap-on-release, the margin check, and the
    reveal choreography (consume or recolor the answer, draw the green target arrow, migrate
    the label), leaving each question only its parameters plus a `decorate` hook (fixed
    inputs) and a `reveal` hook (its own hints).
  - `basis-transform-scene.ts` — drag **both basis vectors** to perform a
    transformation. It owns the static reference grid, the live transformed grid, the two
    draggable basis vectors with their arrows and labels, snap-on-release, per-column
    grading against the target matrix, and the reveal; a question supplies its target
    matrix (from `matrix2.ts`), plus opt-in extras: renamed labels, no live grid, the shaded
    parallelogram the pair spans, and a fixed vector carried through the user's
    transformation.
  - `polygon-drag-scene.ts` — drag polygon corners to a target polygon. It owns the
    rail guides, draggable dots, polygon synchronization, snap-on-release, per-corner target
    grading with a legacy-matched margin, and green example reveal; a question supplies its
    corners in drawing order — fixed, or draggable with a start and target, and a `pin` when
    the corner rides an L-shaped rail rather than dragging freely — plus reference arrows.

- **`multiple-choice` / `matching`** — pure data: `prompt`/`explanation` and the answers
  (`options[].isCorrect`; `matchPairs` as the correct pairing). A multiple-choice question
  with `selection: 'multiple'` is a "select all that apply" item, graded against the whole
  set of correct options. The host renders the widgets and grades against the data; no
  renderer lives in the module.

For every question the shell renders `prompt` as markdown + LaTeX from content (`md.ts`),
shows the optional typed `figure` (a committed asset — a still image, or a silent looping
video where the illustration animates — described by `alt`), and presents
a typed `explanation` (prose, or a `video` embed the shell builds), so question prose and
markup never live in a question module. See `docs/adr/` for the architecture decisions,
`CONTEXT.md` for the shared vocabulary, and [CONTRIBUTING.md](CONTRIBUTING.md) for how to add
a question or a lesson.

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
