// The catalogue's first-class navigation/quiz unit: a fillable container of questions.
//
// 3b1b's output is organized as lessons (video lessons today). Lessons may be grouped
// under a topic (linear algebra, essence of calculus, …) or stand alone with no topic at
// all. "Lesson" is deliberately content-agnostic (it does not presuppose a video-only
// delivery). A question module stays framework-agnostic (ADR-0001/0002); `Lesson` only
// *wraps* them so the host can navigate and quiz a lesson's questions as a sequence.
import type { QuestionDefinition } from './question';

export interface Lesson {
  /** Stable identity, e.g. 'linear-algebra/lesson-1'; question ids are namespaced under it. */
  readonly id: string;
  /** Short nav label, e.g. 'Lesson 1 — Vectors'. */
  readonly title: string;
  /** Optional grouping label; a solo lesson omits it (never a structural requirement). */
  readonly topic?: string;
  /** The lesson's questions, in quiz order. */
  readonly questions: readonly QuestionDefinition[];
}

/** Convenience wrapper so the catalogue reads declaratively. */
export const defineLesson = <L extends Lesson>(lesson: L): L => lesson;
