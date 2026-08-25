# CONTEXT — shared vocabulary

## What this repo is

An open-source home for comprehension questions tied to 3blue1brown's video series.
Seeded with the linear-algebra Chapter-1 questions, it is structured so contributors can
add questions for any series / chapter.

Under the content-as-data model (ADR-0002), a question's **content** (prompt,
explanation, answers) is plain, portable data that the host renders. Only a custom
**interactive** additionally carries a module-owned renderer; **multiple-choice** and
**matching** questions are pure data the shell renders and grades.

## Key terms

- **Content** — the portable `QuestionContent` data a question carries: a markdown+LaTeX
  `prompt` (with no embedded styling such as a `###` header), an optional **typed**
  `explanation` (**either** `text` prose **or** a `video` with an embed URL — never an
  `<iframe>`), and (for text questions) the answers. It is plain and JSON-serializable;
  the host renders it. This is what keeps a question framework-agnostic.
- **Interactive / scene** — a framework-agnostic in-browser manim widget (renders to a
  `<canvas>` via maloyan/manim-web) that the user manipulates (drag, click) to answer.
  Written in plain TypeScript with **no UI-framework dependency**.
- **Interactor** — the module-owned renderer/grading logic (`mount`), present **only** on
  an `interactive` question. Text (multiple-choice / matching) questions carry no
  interactor; the host renders and grades them against their data.
- **Question** — a directory under `src/<series>/<chapter>/<question>/` ending in a
  `question.ts` that exports one type-discriminated `QuestionDefinition`
  (`interactive | multiple-choice | matching`).
- **SceneApi** — the typed contract an interactive exposes to a host:
  `mount(container) → { checkAnswer(): GradeResult, reset(), dispose(), getState(), onState(cb) }`.
  The host renders UI from emitted state; the scene never touches host DOM directly.
- **GradeResult** — a structured verdict `{ ok: boolean, correct?, feedback[] }`,
  not free-form text. `correct` is an interactive-only disclosure; text questions read
  correctness from their content directly.
- **Host prose rendering** — the shell's job: render `prompt` (markdown + LaTeX via
  `src/lib/md.ts` + KaTeX), present a typed `explanation` (prose via `md.ts`, or a `video`
  as an embed the shell builds), and render the MCQ/matching widgets. Keeping every
  renderer/presentational choice in the host is what lets content stay portable.
- **Shell** — the (Vue 3) display app that hosts questions: renders prose from content,
  renders multiple-choice options and matching pair-pickers, mounts interactives via
  `SceneApi`, grades text questions against the data, and shows the verdict / Rewatch.
- **lib kit (`src/lib/`)** — shared building blocks reused across many questions: theme,
  plane factory, axis labels, snap-on-release, world↔screen mapping, MathTex async
  helper, grab forgiveness, arrow follower, grade helpers, the markdown+KaTeX renderer
  (`md.ts`), pure text-question grading (`text-grade.ts`), and the state emitter.
  Extract a fine-grained duplicate here the moment a second question needs it.

## Conventions

- Dev server binds `localhost:8080` by default; `pnpm dev:host` binds `0.0.0.0` when it
  must be reachable from outside this machine. Canvas is mobile-first and resizes to its
  container.
- Palette, fonts, and arrow sizing are the faithful 3b1b/manim constants in
  `src/lib/theme.ts`.
- A dev-only test hook is exposed for e2e but never shipped in production builds.
