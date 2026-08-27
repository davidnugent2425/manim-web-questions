# ADR 0005 — Predicate-graded interactives support open-ended answers

- Status: accepted
- Date: 2026-08-26
- Deciders: project owner + agent

## Context

Some interactive questions have many valid answers. A single target point or matrix can
illustrate one answer, but it cannot express conditions such as a negative dot product or
a rank-1 transformation. Treating the illustration target as the only correct answer would
reject valid responses.

## Decision

- Interactive scene specifications may provide an `accept` predicate for open-ended answers.
  When present, grading calls the predicate instead of comparing the answer to `target`.
- `target` remains a required example answer used for the reveal when a response is wrong.
  When a predicate response is correct, the user's own answer is revealed instead.
- `GradeResult.correct` reports the revealed answer and therefore no longer necessarily
  means there is one unique right answer.
- Interactive questions without an `accept` predicate retain exact-target grading and reveal
  behavior.

## Consequences

- Questions can express geometric and algebraic conditions without hiding a single answer
  inside the scene implementation.
- Every predicate-graded question still has a stable example for wrong-answer feedback and
  visual explanation (the `feedback` lines were later dropped and the reveal is that
  feedback — see ADR-0006).
- Hosts must treat `correct` as the answer revealed by the scene, not as a universal canonical
  answer shared by every valid response.
