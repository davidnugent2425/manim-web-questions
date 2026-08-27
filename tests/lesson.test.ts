// Model test for the lesson-first catalogue (src/catalog.ts + src/lib/lesson.ts).
//
// Seam: the `Lesson` type (counted via typecheck) and the `LESSONS` catalogue. The lesson
// is the first-class nav/quiz unit; `topic` is optional grouping. Every expectation below
// is an independent known-good literal — never re-derived from the module under test.
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/catalog';

describe('lesson catalogue shape', () => {
  it('currently holds the fourteen linear-algebra lessons in order', () => {
    expect(LESSONS).toHaveLength(14);
    expect(LESSONS[0].id).toBe('linear-algebra/lesson-1');
    expect(LESSONS[0].title).toBe('Vectors');
    // lesson-1 belongs to the linear-algebra topic (a solo lesson would omit `topic`).
    expect(LESSONS[0].topic).toBe('linear-algebra');
    expect(LESSONS[1].id).toBe('linear-algebra/lesson-2');
    expect(LESSONS[1].title).toBe('Linear combinations, span, and basis vectors');
    expect(LESSONS[1].topic).toBe('linear-algebra');
    expect(LESSONS[2].id).toBe('linear-algebra/lesson-3');
    expect(LESSONS[2].title).toBe('Linear transformations & matrices');
    expect(LESSONS[2].topic).toBe('linear-algebra');
    expect(LESSONS[3].id).toBe('linear-algebra/lesson-4');
    expect(LESSONS[3].title).toBe('Matrix multiplication as composition');
    expect(LESSONS[3].topic).toBe('linear-algebra');
    expect(LESSONS[4].id).toBe('linear-algebra/lesson-6');
    expect(LESSONS[4].title).toBe('The determinant');
    expect(LESSONS[4].topic).toBe('linear-algebra');
    expect(LESSONS[5].id).toBe('linear-algebra/lesson-7');
    expect(LESSONS[5].title).toBe('Inverse matrices, column space and null space');
    expect(LESSONS[5].topic).toBe('linear-algebra');
    expect(LESSONS[6].id).toBe('linear-algebra/lesson-8');
    expect(LESSONS[6].title).toBe('Nonsquare matrices as transformations between dimensions');
    expect(LESSONS[6].topic).toBe('linear-algebra');
    expect(LESSONS[7].id).toBe('linear-algebra/lesson-9');
    expect(LESSONS[7].title).toBe('Dot products and duality');
    expect(LESSONS[7].topic).toBe('linear-algebra');
    expect(LESSONS[8].id).toBe('linear-algebra/lesson-10');
    expect(LESSONS[8].title).toBe('Cross products');
    expect(LESSONS[8].topic).toBe('linear-algebra');
    expect(LESSONS[9].id).toBe('linear-algebra/lesson-11');
    expect(LESSONS[9].title).toBe('Cross products in the light of 3D transformations');
    expect(LESSONS[9].topic).toBe('linear-algebra');
    // Chapter 12 has no quiz, so the catalogue skips from lesson-11 to lesson-13.
    expect(LESSONS[10].id).toBe('linear-algebra/lesson-13');
    expect(LESSONS[10].title).toBe('Change of basis');
    expect(LESSONS[10].topic).toBe('linear-algebra');
    expect(LESSONS[11].id).toBe('linear-algebra/lesson-14');
    expect(LESSONS[11].title).toBe('Eigenvectors and eigenvalues');
    expect(LESSONS[11].topic).toBe('linear-algebra');
    expect(LESSONS[12].id).toBe('linear-algebra/lesson-15');
    expect(LESSONS[12].title).toBe('A quick trick for computing eigenvalues');
    expect(LESSONS[12].topic).toBe('linear-algebra');
    expect(LESSONS[13].id).toBe('linear-algebra/lesson-16');
    expect(LESSONS[13].title).toBe('Abstract vector spaces');
    expect(LESSONS[13].topic).toBe('linear-algebra');
  });

  it('lesson ids are unique and every lesson carries at least one question', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    for (const lesson of LESSONS) {
      expect(lesson.questions.length).toBeGreaterThan(0);
    }
  });

  it('question ids are globally unique and namespaced under their lesson id', () => {
    const ids = LESSONS.flatMap((l) => l.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const lesson of LESSONS) {
      for (const q of lesson.questions) {
        expect(q.id.startsWith(`${lesson.id}/`)).toBe(true);
      }
    }
  });

  it('lesson-1 wraps the five questions in lesson order', () => {
    expect(LESSONS[0].questions).toHaveLength(5);
    expect(LESSONS[0].questions.map((q) => q.type)).toEqual([
      'interactive',
      'interactive',
      'matching',
      'multiple-choice',
      'interactive',
    ]);
  });

  it('lesson-2 wraps the six questions in lesson order', () => {
    expect(LESSONS[1].questions).toHaveLength(6);
    expect(LESSONS[1].questions.map((q) => q.type)).toEqual([
      'matching',
      'multiple-choice',
      'multiple-choice',
      'interactive',
      'matching',
      'multiple-choice',
    ]);
  });

  it('lesson-3 wraps the six questions in lesson order', () => {
    expect(LESSONS[2].questions).toHaveLength(6);
    expect(LESSONS[2].questions.map((q) => q.type)).toEqual([
      'multiple-choice',
      'interactive',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
    ]);
  });

  it('lesson-4 wraps the four questions in lesson order', () => {
    expect(LESSONS[3].questions).toHaveLength(4);
    expect(LESSONS[3].questions.map((q) => q.type)).toEqual([
      'multiple-choice',
      'multiple-choice',
      'interactive',
      'multiple-choice',
    ]);
  });

  it('lesson-6 wraps the seven questions in source order', () => {
    expect(LESSONS[4].questions).toHaveLength(7);
    expect(LESSONS[4].questions.map((q) => q.type)).toEqual([
      'interactive',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
    ]);
  });

  it('lesson-7 wraps the seven questions in source order', () => {
    expect(LESSONS[5].questions).toHaveLength(7);
    expect(LESSONS[5].questions.map((q) => q.type)).toEqual([
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'interactive',
      'matching',
      'multiple-choice',
      'matching',
    ]);
  });

  it('lesson-8 wraps the four questions in lesson order', () => {
    expect(LESSONS[6].questions).toHaveLength(4);
    expect(LESSONS[6].questions.map((q) => q.type)).toEqual([
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
    ]);
  });

  it('lesson-9 wraps the five questions in source order', () => {
    expect(LESSONS[7].questions).toHaveLength(5);
    expect(LESSONS[7].questions.map((q) => q.type)).toEqual([
      'interactive',
      'interactive',
      'multiple-choice',
      'interactive',
      'multiple-choice',
    ]);
  });
});
