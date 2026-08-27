# ADR 0006 — Verdicts carry correctness only; the host words them

- Status: accepted
- Date: 2026-08-27
- Deciders: project owner + agent

## Context

`GradeResult` carried a `feedback: string[]` of display lines: interactive questions each
supplied a `wrongFeedback` array whose first entry was the literal string `'Not quite.'`,
repeated in all sixteen of them, while multiple-choice and matching had the same wording
generated for them by the host's `text-grade.ts`. So the verdict wording lived in two
places, and in content for one of the three question forms.

Content is rendered as markdown + LaTeX by the host (ADR 0002), but feedback lines were the
one piece of prose the host rendered as plain text, since they are a verdict rather than
question prose. Three questions had written `$…$` math into their hint line, which
therefore reached the DOM literally (`$\vec{v}$`), and any downstream host that _did_ run
feedback through a math renderer would have to decide how to treat lines that mix a fixed
verdict with question-authored prose.

The hint lines themselves duplicated the question's `explanation`, which every host already
renders after grading.

## Decision

This **amends** ADR-0001 (the `SceneApi` contract), ADR-0002 (the single verdict type) and
ADR-0005 (the reveal as wrong-answer feedback); those records keep their original text.

- `GradeResult` is `{ ok, correct? }`. There is no `feedback`.
- The wording shown for a right or wrong answer is the **host's** choice; this shell renders
  "Correct!" / "Not quite." in `QuestionPanel.vue`.
- Prose a learner reads after grading is the question's `explanation` — the single place
  content explains an answer.
- Scene specifications (`drag-target-scene`, `basis-transform-scene`, `polygon-drag-scene`)
  no longer take `wrongFeedback`. The visual reveal (green answer arrows, dashed component
  guides, the green example polygon) remains the scene's own wrong-answer feedback.
- Wording about a widget's affordances rather than about an answer ("Select every correct
  option, and no others.") is host UI text, so it moves into the shell's verdict rendering
  next to "Not quite." instead of being generated with a grade.
- "Graded before the async scene finished building" is a `SceneState` kind (`not-ready`),
  not a failing `GradeResult`: `grade`/`checkAnswer` return `null` there, so nothing is
  recorded as an answer and the host says the scene is still loading.

## Consequences

- Content carries no display strings for verdicts, so nothing in a question can break a
  host's math rendering or presume its wording, in this shell or downstream.
- A host that wants to gloss its reveal in prose does so in the question's `explanation`.
- A host must handle `checkAnswer()` returning `null` (and the `not-ready` state) to keep
  its loading notice; the previous `NOT_BUILT` verdict constant is gone.
