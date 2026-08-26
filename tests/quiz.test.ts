// Unit tests for the quiz sequencer (src/lib/quiz.ts) — the pure grade/advance/score
// model behind a lesson's quiz session. Expected values are independent known-good
// literals; the fixture questions are trivial placeholders chosen purely to exercise the
// sequencer, never recomputed the same way the code does.
import { describe, expect, it } from 'vitest';
import type { MultipleChoiceQuestion } from '../src/lib/question';
import { createQuizSession, createQuizState } from '../src/lib/quiz';

const mq = (id: string): MultipleChoiceQuestion => ({
  type: 'multiple-choice',
  id,
  title: id,
  prompt: '',
  options: [{ text: 'x', isCorrect: false }],
});
const questions = [mq('q1'), mq('q2'), mq('q3')];
const session = createQuizSession(questions);

describe('initial state', () => {
  it('starts on the first question, ungraded, not complete, zero score', () => {
    const s = createQuizState();
    expect(s.index).toBe(0);
    expect(s.complete).toBe(false);
    expect(s.results).toEqual([]);
    expect(session.current(s)?.id).toBe('q1');
    expect(session.isGraded(s)).toBe(false);
    expect(session.score(s)).toEqual({ correct: 0, total: 3 });
  });
});

describe('grading', () => {
  it('never advances before grading: next stays put until the current is graded', () => {
    const s = createQuizState();
    session.next(s);
    expect(s.index).toBe(0);
    expect(session.current(s)?.id).toBe('q1');
  });

  it('records a grade for the current question and does not advance by itself', () => {
    const s = createQuizState();
    session.grade(s, true);
    expect(s.results).toEqual([{ questionId: 'q1', ok: true }]);
    expect(s.index).toBe(0); // grade locks, does not advance
    expect(session.isGraded(s)).toBe(true);
  });

  it('is idempotent: a question cannot be re-graded once locked', () => {
    const s = createQuizState();
    session.grade(s, true);
    session.grade(s, false);
    expect(s.results).toEqual([{ questionId: 'q1', ok: true }]);
  });

  it('advances after grading, and only then', () => {
    const s = createQuizState();
    session.grade(s, false);
    session.next(s);
    expect(s.index).toBe(1);
    expect(session.current(s)?.id).toBe('q2');
  });
});

describe('score', () => {
  it('counts only correct answers across a full run', () => {
    const s = createQuizState();
    session.grade(s, true); // q1 correct
    session.next(s);
    session.grade(s, false); // q2 wrong
    session.next(s);
    session.grade(s, true); // q3 correct
    expect(session.score(s)).toEqual({ correct: 2, total: 3 });
  });
});

describe('completion and reset', () => {
  it('marks complete after grading + advancing past the final question', () => {
    const s = createQuizState();
    for (let i = 0; i < questions.length; i += 1) {
      session.grade(s, true);
      session.next(s);
    }
    expect(s.complete).toBe(true);
    expect(session.current(s)).toBeNull();
    // Completion is terminal: further grading/advancing are no-ops.
    session.grade(s, true);
    session.next(s);
    expect(s.results).toHaveLength(3);
    expect(s.complete).toBe(true);
  });

  it('reset restarts from the first question with no results (Retake)', () => {
    const s = createQuizState();
    session.grade(s, true);
    session.next(s);
    session.grade(s, false);
    session.reset(s);
    expect(s.index).toBe(0);
    expect(s.results).toEqual([]);
    expect(s.complete).toBe(false);
    expect(session.score(s)).toEqual({ correct: 0, total: 3 });
  });
});
