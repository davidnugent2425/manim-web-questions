# CONTEXT — shared vocabulary

## What this repo is

An open-source home for comprehension questions tied to 3Blue1Brown's catalogue. Seeded
with the linear-algebra Lesson-1 questions, it is structured so contributors can add
questions for any **lesson** / **topic** across the catalogue (a lesson is one video's worth
of questions; a standalone lesson carries no topic).

Under the content-as-data model (ADR-0002), a question's **content** (prompt, explanation,
answers) is plain, portable data that the host renders. Only a custom **interactive**
additionally carries a module-owned renderer; **multiple-choice** and **matching** questions
are pure data the shell renders and grades. Under ADR-0003, the shell is **lesson-first**: a
quiz runs a lesson's questions one after another with a final score, and a dev-only mode
lets you browse a single question.

## Key terms

- **Content** — the portable `QuestionContent` data a question carries: a markdown + LaTeX
  `prompt` (with no embedded styling such as a `###` header), an optional **typed**
  `explanation` (**either** `text` prose **or** a `video` with an embed URL — never an
  `<iframe>`), an optional **typed** `figure`, and (for text questions) the answers. It is
  plain and JSON-serializable; the host renders it. This is what keeps a question
  framework-agnostic.
- **Figure** — a question's illustration, carried as typed data rather than markup
  (`{ kind: 'image' | 'video', src, alt }`; ADR-0004, ADR-0007). The asset is committed under
  `src/assets/figures/` — a WebP still or, where the source question showed a pre-rendered
  animation, a silent MP4 the shell loops — and the host renders it between prompt and answer
  widget. A figure is presentational only: it never takes part in grading. This is the
  pre-rendered counterpart to an **interactive** the user manipulates.
- **Lesson** — the first-class navigation/quiz unit (≈ one 3Blue1Brown video's worth of
  questions). `Lesson { id, title, topic?, questions[] }` wraps questions in quiz order.
  `topic` is **optional, display-grade metadata** — a solo lesson omits it. The word is
  deliberately content-agnostic (a lesson need not be a video). A question id is namespaced
  under its lesson id (e.g. `linear-algebra/lesson-1/matching`).
- **Topic** — an optional grouping label on a lesson (e.g. `linear-algebra`). Not a
  structural hierarchy; ADR-0003.
- **Quiz / quiz session** — a lesson's questions served one at a time: grading locks each
  question, an explicit **Next** advances (never backward, no skipping, no per-question
  reset), and the run ends with a **score (X of N)**, a per-question ✓/✗ list, and a
  **Retake** (the only reset, available only on the results screen). Driven by the pure
  sequencer `src/lib/quiz.ts`.
- **Dev manual mode** — a dev-server-only (`import.meta.env.DEV`) single-question browser:
  pick any question in isolation and **Reset** it. Stripped from production builds; the
  production shell is lessons → quiz only.
- **Interactive / scene** — a framework-agnostic in-browser manim widget (renders to a
  `<canvas>` via maloyan/manim-web) that the user manipulates (drag, click) to answer.
  Written in plain TypeScript with **no UI-framework dependency**, composed from the shared
  scene factory (`interactive-scene.ts` in the **manim-web-questions** package).
- **Interactor** — the module-owned renderer/grading logic (`mount`), present **only** on an
  `interactive` question. Text (multiple-choice / matching) questions carry no interactor;
  the host renders and grades them against their data.
- **Question** — a directory under `src/<topic>/<lesson>/<question>/` (a solo lesson has no
  `<topic>` segment) ending in a `question.ts` that exports one type-discriminated
  `QuestionDefinition` (`interactive | multiple-choice | matching`).
- **manim-web-questions** — the workspace package (`packages/manim-web-questions/`) that
  owns the manim-coupled interactive layer (ADR-0008): the scene contract (`SceneApi`,
  `SceneState`, `GradeResult`, `QuestionMount`), the scene factory and vector-plane
  build-head (`interactive-scene.ts`, `plane-scene.ts`, `plane.ts`), the three scene
  families (`drag-target-scene.ts`, `basis-transform-scene.ts`, `polygon-drag-scene.ts`),
  the interaction kit (theme, coords, snapping, grab, arrow, mathtex, rails, target,
  answer-reveal, component-guides, reference-vector, vector-probes), and the pure helpers
  (`grade.ts`, `matrix2.ts`, `state.ts`, `epoch.ts`). Its only dependency is `manim-web`.
  Extract a fine-grained duplicate into it the moment a second question needs it.
- **SceneApi** — the typed contract an interactive exposes to a host:
  `mount(container) → { checkAnswer(): GradeResult | null, reset(), dispose(), getState(), onState(cb) }`.
  The host renders UI from emitted state; the scene never touches host DOM directly.
- **GradeResult** — a structured verdict `{ ok: boolean, correct? }`, carrying correctness
  only: the wording shown for a right or wrong answer is the host's choice (ADR-0006), and
  the prose a learner reads afterwards is the question's `explanation`. `correct` is an
  interactive-only disclosure; text questions read correctness from their content directly.
- **Host prose rendering** — the shell's job: render `prompt` (markdown + LaTeX via
  `src/lib/md.ts` + KaTeX), present a typed `explanation` (prose via `md.ts`, or a `video`
  as an embed the shell builds), and render the MCQ / matching widgets. Keeping every
  renderer/presentational choice in the host is what lets content stay portable.
- **Shell** — the (Vue 3) display app. It's lesson-first (ADR-0003): the lesson list is the
  first page; picking a lesson runs its **quiz** (`QuizSession`), rendering each question in
  a shared `QuestionPanel`; a dev-only `SingleQuestionBrowser` provides manual single-question
  browsing + Reset. `App.vue` is a thin mode hub over these components.
- **lib kit (`src/lib/`)** — the host-side building blocks: the question data model
  (`question.ts`, re-exporting the scene contract from manim-web-questions), the
  markdown+KaTeX renderer (`md.ts`), pure text-question grading (`text-grade.ts`), the
  quiz sequencer (`quiz.ts`), the matching engine + shuffle (`matching.ts`,
  `shuffle.ts`), and the lesson type (`lesson.ts`). The three scene families the shipped
  interactives use (`drag-target-scene.ts` for dragging one vector onto a target,
  `basis-transform-scene.ts` for dragging î and ĵ to perform a transformation — with
  opt-in labels, span parallelogram, carried vector and no live grid — and
  `polygon-drag-scene.ts` for dragging polygon corners, freely or along an L-shaped rail,
  to a target with per-corner margin grading) live in the manim-web-questions package.

## Conventions

- Dev server binds `localhost:8080` by default; `pnpm dev:host` binds `0.0.0.0` when it
  must be reachable from outside this machine. Canvas is mobile-first and resizes to its
  container.
- Palette, fonts, and arrow sizing are the faithful 3b1b/manim constants in
  `packages/manim-web-questions/src/theme.ts`.
- A dev-only test hook is exposed for e2e but never shipped in production builds.
