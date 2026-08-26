# ADR 0004 — A question may carry a typed, non-interactive figure

- Status: accepted
- Date: 2026-08-26
- Deciders: project owner + agent

## Context

Several questions ask about "the transformation shown in the animation": the prompt only
makes sense next to an illustration. In the legacy export that illustration is a markdown
`![](…)` image pointing at a remotely hosted GIF of a rendered manim animation. Neither
existing path fits: `src/lib/md.ts` deliberately has no raw-HTML or image passthrough
(ADR-0002 keeps presentation markup out of content), and ADR-0002 reserves module-owned
renderers for `interactive` questions, which these are not — nothing about the animation is
draggable or graded. Re-implementing them as live manim-web scenes would make a
multiple-choice question own a renderer for a picture.

## Decision

- **A question's content may carry one typed `figure`**, alongside its `prompt` and
  `explanation`. The initial (only) form is `{ kind: 'image', src, alt }`; `src` is a
  bundler-resolved URL for an asset committed under `src/assets/figures/`, and `alt`
  describes what it shows.
- A figure is **data, not markup** — content still carries no `<img>`/`<iframe>` — and the
  **host decides how to present it** (this shell renders it between the prompt and the
  answer widget). This keeps the ADR-0002 posture: the figure is portable and any host can
  render the same content.
- A figure is **presentational only**: it never participates in grading, and it does not
  make its question `interactive`. Any question type may carry one.
- Figure assets are **committed to this repo** rather than hot-linked from the legacy CDN,
  so shipped questions have no runtime dependency on third-party hosting.

## Consequences

- "Which matrix represents the animation?" ports as pure data, keeping module-owned
  renderers reserved for genuinely interactive questions.
- Animation assets live in version control, so the repo carries their weight (a few MB per
  lesson) in exchange for not breaking when an external host goes away.
- If a future question needs a _live_ animated illustration (parameterised, or matched to
  the reader's answer), `QuestionFigure` is a union ready for a second variant rather than
  a new question type.
