// Model test for the lesson-first catalogue (src/catalog.ts + src/lib/lesson.ts).
//
// Seam: the `Lesson` type (counted via typecheck) and the `LESSONS` catalogue. The lesson
// is the first-class nav/quiz unit; `topic` is optional grouping. Every expectation below
// is an independent known-good literal — never re-derived from the module under test.
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/catalog';

describe('lesson catalogue shape', () => {
  it('currently holds the single linear-algebra lesson-1', () => {
    expect(LESSONS).toHaveLength(1);
    expect(LESSONS[0].id).toBe('linear-algebra/lesson-1');
    expect(LESSONS[0].title).toBe('Vectors');
    // lesson-1 belongs to the linear-algebra topic (a solo lesson would omit `topic`).
    expect(LESSONS[0].topic).toBe('linear-algebra');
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
});
