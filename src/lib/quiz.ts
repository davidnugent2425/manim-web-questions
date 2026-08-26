// The pure grade/advance/score model behind a lesson's quiz session.
//
// A quiz walks a lesson's questions one at a time. Grading locks the current question
// (records its ok verdict) and the session only advances on an explicit `next()` once the
// current question is graded — there is no skipping and no going back. The session does not
// grade questions itself; the host grades against each question's content/module and passes
// the resulting `ok` in.
//
// Every operation is a pure function over a caller-owned `QuizState`. The host (a quiz
// session component) wraps its own `QuizState` in a reactive layer (Vue `reactive()`) and
// passes that proxy to each operation, so reads are tracked and mutations trigger updates.
import type { QuestionDefinition } from './question';

export interface GradeRecord {
  readonly questionId: string;
  readonly ok: boolean;
}

export interface QuizState {
  index: number;
  results: GradeRecord[];
  complete: boolean;
}

export interface QuizLogic {
  /** The question currently being answered, or null once the quiz is complete. */
  current(state: QuizState): QuestionDefinition | null;
  /** Whether the current question has been graded (its result recorded). */
  isGraded(state: QuizState): boolean;
  /** Lock the current question's verdict (idempotent; does not advance). */
  grade(state: QuizState, ok: boolean): void;
  /** Advance to the next question; a no-op until the current one is graded. */
  next(state: QuizState): void;
  /** Restart from the first question with no results (Retake). */
  reset(state: QuizState): void;
  score(state: QuizState): { correct: number; total: number };
}

/** A fresh, empty quiz state. */
export const createQuizState = (): QuizState => ({ index: 0, results: [], complete: false });

export const createQuizSession = (questions: readonly QuestionDefinition[]): QuizLogic => {
  const current = (state: QuizState): QuestionDefinition | null =>
    state.complete ? null : (questions[state.index] ?? null);

  const isGraded = (state: QuizState): boolean => {
    const q = current(state);
    return q ? state.results.some((r) => r.questionId === q.id) : false;
  };

  const grade = (state: QuizState, ok: boolean): void => {
    const q = current(state);
    if (!q) return;
    if (state.results.some((r) => r.questionId === q.id)) return; // already graded/locked
    state.results = [...state.results, { questionId: q.id, ok }];
  };

  const next = (state: QuizState): void => {
    if (state.complete || !isGraded(state)) return;
    if (state.index < questions.length - 1) {
      state.index += 1;
    } else {
      state.complete = true;
    }
  };

  const reset = (state: QuizState): void => {
    state.index = 0;
    state.results = [];
    state.complete = false;
  };

  return {
    current,
    isGraded,
    grade,
    next,
    reset,
    score: (state) => ({
      correct: state.results.filter((r) => r.ok).length,
      total: questions.length,
    }),
  };
};
