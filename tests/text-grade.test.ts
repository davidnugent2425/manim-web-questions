// Unit tests for the pure text-question grading (src/lib/text-grade.ts).
// Seam: `(selection, data) -> GradeResult`, the same verdict shape the interactive
// scenes emit. All expectations use independent known-good literals (correct/wrong
// answers), not values re-derived from the code under test.
import { describe, expect, it } from 'vitest';
import { gradeMatching, gradeMultipleChoice, gradeMultiSelect } from '../src/lib/text-grade';

const OPTIONS = [
  { text: '$\\begin{bmatrix} 6 \\\\ 2 \\end{bmatrix}$', isCorrect: true },
  { text: '$\\begin{bmatrix} 7 \\\\ 1 \\end{bmatrix}$', isCorrect: false },
] as const;

const PAIRS = [
  { left: 'Physics student', right: 'Arrows in space' },
  { left: 'Mathematician', right: 'Anything apt for vector math' },
] as const;

describe('gradeMultipleChoice', () => {
  it('accepts the correct option', () => {
    const result = gradeMultipleChoice(0, OPTIONS);
    expect(result.ok).toBe(true);
    expect(result.feedback).toEqual(['Correct!']);
  });

  it('rejects a wrong option', () => {
    expect(gradeMultipleChoice(1, OPTIONS).ok).toBe(false);
  });

  it('rejects an unanswered question', () => {
    expect(gradeMultipleChoice(null, OPTIONS).ok).toBe(false);
  });

  it('never discloses `correct` for a text question (interactive-only)', () => {
    expect('correct' in gradeMultipleChoice(0, OPTIONS)).toBe(false);
  });
});

describe('gradeMultiSelect', () => {
  // A "select all that apply" item: two of the three options are correct.
  const MULTI = [
    { text: '$a\\vec{v} + b\\vec{w}$', isCorrect: true },
    { text: '$\\vec{v} + \\vec{w}$', isCorrect: true },
    { text: '$a\\vec{v} \\times b\\vec{w}$', isCorrect: false },
  ] as const;

  it('accepts exactly the set of correct options, in any click order', () => {
    const result = gradeMultiSelect([1, 0], MULTI);
    expect(result.ok).toBe(true);
    expect(result.feedback).toEqual(['Correct!']);
  });

  it('rejects a partial selection (a correct option left unselected)', () => {
    const result = gradeMultiSelect([0], MULTI);
    expect(result.ok).toBe(false);
    expect(result.feedback[0]).toBe('Not quite.');
  });

  it('rejects a selection that includes a wrong option', () => {
    expect(gradeMultiSelect([0, 1, 2], MULTI).ok).toBe(false);
  });

  it('rejects an empty selection', () => {
    expect(gradeMultiSelect([], MULTI).ok).toBe(false);
  });

  it('never discloses `correct` for a text question (interactive-only)', () => {
    expect('correct' in gradeMultiSelect([0, 1], MULTI)).toBe(false);
  });
});

describe('gradeMatching', () => {
  it('is all-or-nothing: ok only when every pair matches', () => {
    const result = gradeMatching(
      { 0: 'Arrows in space', 1: 'Anything apt for vector math' },
      PAIRS,
    );
    expect(result.ok).toBe(true);
    expect(result.feedback).toEqual(['Correct!']);
  });

  it('is bad when any single pair is wrong', () => {
    const result = gradeMatching(
      { 0: 'Anything apt for vector math', 1: 'Arrows in space' },
      PAIRS,
    );
    expect(result.ok).toBe(false);
    expect(result.feedback[0]).toBe('Not quite.');
  });

  it('is bad when a pair is left unmatched', () => {
    expect(gradeMatching({ 0: 'Arrows in space' }, PAIRS).ok).toBe(false);
  });
});
