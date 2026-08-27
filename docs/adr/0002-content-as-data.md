# ADR 0002 — Content is data; interactivity is the only module-owned code

- Status: accepted
- Date: 2026-08-25
- Deciders: project owner + agent

## Context

ADR-0001 and Chunk 1/2 framed the repo as shipping **interactive scenes only**; question
text, prompts, and a quiz framework were explicitly out of scope. Chapter 1 alone has 5
questions, but only 3 are custom manim interactives — 1 is **multiple-choice** and 1 is
**matching**, and all of them carry prose (markdown, often with LaTeX like `\vec` /
`\begin{bmatrix}`) plus explanations that embed YouTube iframes. The full legacy export
is ~70 questions across 14 chapters, of which **44 are multiple-choice and 10 are
matching** — the text/data forms dominate. Keeping prose duplicated between the shell and
each scene, and refusing to ship text questions, does not scale to that bulk import.

## Decision

- **Question content is plain, portable data.** A question's `QuestionContent` — a
  `prompt` (markdown + LaTeX, carrying no embedded styling such as a `###` header), an
  optional typed `explanation` (**either** `text` prose **or** a `video` with an embed
  URL — never an `<iframe>`), and its answers — is framework-agnostic and
  JSON-serializable. The **host renders the prose and decides the presentation**; any
  downstream (this Vue shell, another framework, a static site, an LMS) renders the same
  question without owning its logic.
- **Interactivity is the only thing a module carries.** `QuestionDefinition` is
  type-discriminated: `interactive | multiple-choice | matching`. Only an `interactive`
  question carries a `mount` (its module-owned renderer / grading logic). Multiple-choice
  and matching are **pure data** — the host renders the widgets and grades against the
  data (`options[].isCorrect`; `matchPairs` _is_ the correct pairing).
- **The shell owns all quiz logic** — sequencing, scoring, verdict presentation, and the
  markdown+math rendering of prose (`src/lib/md.ts`, KaTeX for static math; the scenes'
  lazy MathJax stays separate for in-canvas tex). `GradeResult { ok, correct?, feedback[] }`
  remains the single verdict type (`feedback` was later dropped — see ADR-0006); text
  questions simply don't populate `correct`.
- This **supersedes** the chunk-1/2 posture that omitted question text/prompts from scope.

## Consequences

- A contributor writes a text question as **data only** (no scene); porting the bulk
  chapters becomes a mechanical import.
- Interactives drop duplicate on-canvas prose; the scene keeps only **intrinsic** in-canvas
  labels (axis labels, vector-tip math), and the host renders `prompt`.
- The shell stays swappable: because content is portable data, moving to another framework
  or a static site is possible without touching question modules.
- Matching is **all-or-nothing** per question (as in the original quizzes) for now;
  partial credit is a quiz-UX decision deferred to the quiz-composer chunk.
