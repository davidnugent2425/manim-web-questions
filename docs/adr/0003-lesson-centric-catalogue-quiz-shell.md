# ADR 0003 — Lesson-centric catalogue; quiz shell

- Status: accepted
- Date: 2026-08-25
- Deciders: project owner + agent

## Context

ADR-0002 established that question content is portable data the host renders. The
remaining structural question is how the host organises and presents questions. 3Blue1Brown's
catalogue is a set of **lessons** (video lessons today); some form a **topic** (linear
algebra, essence of calculus, …) while others are standalone. On release we intend to open
the repo to the whole catalogue, so the model must generalise — a standalone lesson must fit
as naturally as one inside a series. We also want to move the shell from a free-form
question picker to a **quiz**: a lesson's questions asked one after another with a final
score, no per-question reset.

The initial catalogue (ADR-0001/0002) used a flat `CATALOG` and a `chapter-1` vocabulary that
implied a book/partition hierarchy — the wrong mental model for solo videos, and a name at
odds with the general "lesson" unit.

## Decision

- **The `Lesson` is the first-class navigation/quiz unit.** `Lesson { id, title, topic?,
questions[] }` wraps one video's worth of questions in quiz order. `topic` is **optional
  display-grade metadata** (grouping label), never a structural requirement — a solo lesson
  omits it. The word is deliberately content-agnostic (a lesson need not be a video).
- **The catalogue is an array of lessons** (`LESSONS` in `src/catalog.ts`), not a flat
  question list. The shell's first page lists lessons; picking one starts its quiz.
- **Quiz sequencing and scoring live in the shell** behind a pure, unit-tested sequencer
  (`src/lib/quiz.ts`): grade → lock, an explicit **Next** (never backwards, no skipping, no
  per-question reset), and a final **score (X of N)** + per-question results + **Retake** (the
  only reset, available on the results screen). One point per correctly-graded question;
  matching stays all-or-nothing per ADR-0002.
- **Dev-only manual affordances.** A "browse a single question" control (pick any question,
  Reset it) is gated on `import.meta.env.DEV` and stripped from production builds. Production
  shows only lessons → quiz. This preserves the manual/e2e path without leaking it to users.
- **Vocabulary migration** of the existing content: `chapter-1` → `lesson-1` (directory +
  question-id segment), so no stale vocabulary leaks into the model.

## Consequences

- **Adding content is data-only**: a new lesson is an entry in `LESSONS` listing its
  (already content-as-data) question modules; a solo lesson simply has no `topic`. Adding a
  topic/multi-topic navigation wrapper UI is deferred until a second lesson exists.
- The shell stays thin: `App.vue` is a mode hub (lesson list / quiz session / dev browse),
  with `LessonList`, `QuizSession`, and `QuestionPanel` components; trivia like two-column
  matching tiles binds the pure matching engine (`src/lib/matching.ts`).
- The scene-scaffold duplication (drag-vector / add-vectors / scaled-vector) was extracted
  into a shared factory (`src/lib/interactive-scene.ts` + `src/lib/plane-scene.ts`); scenes
  now supply only per-question build/grade/dev-probes — behavior-identical (parity e2e are the
  contract).
- Users cannot re-answer a question for a better score mid-quiz (anti-cheat); Retake is the
  only reset. No per-question partial credit mid-run.
