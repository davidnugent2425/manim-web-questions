// Model test for the lesson-first catalogue (src/catalog.ts + src/lib/lesson.ts).
//
// Seam: the `Lesson` type (counted via typecheck) and the `LESSONS` catalogue. The lesson
// is the first-class nav/quiz unit; `topic` is optional grouping. Every expectation below
// is an independent known-good literal — never re-derived from the module under test.
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/catalog';
import { groupLessonsByTopic } from '../src/lib/lesson';

describe('lesson catalogue shape', () => {
  it('currently holds the sixteen linear-algebra chapters in order', () => {
    expect(LESSONS).toHaveLength(16);
    expect(LESSONS[0].id).toBe('linear-algebra/lesson-1');
    expect(LESSONS[0].title).toBe('Vectors');
    expect(LESSONS[0].chapter).toBe(1);
    expect(LESSONS[0].video?.youtubeId).toBe('fNk_zzaMoSs');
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
    expect(LESSONS.map((lesson) => lesson.chapter)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,
    ]);
    expect(LESSONS[4].id).toBe('linear-algebra/lesson-5');
    expect(LESSONS[4].title).toBe('Three-dimensional linear transformations');
    expect(LESSONS[4].questions).toHaveLength(0);
    expect(LESSONS[4].video?.youtubeId).toBe('rHLEWRxRGiM');
    expect(LESSONS[11].id).toBe('linear-algebra/lesson-12');
    expect(LESSONS[11].title).toBe("Cramer's rule, explained geometrically");
    expect(LESSONS[11].questions).toHaveLength(0);
    expect(LESSONS[11].video?.youtubeId).toBe('jBsC34PxzoM');
    expect(LESSONS[15].id).toBe('linear-algebra/lesson-16');
    expect(LESSONS[15].title).toBe('Abstract vector spaces');
    expect(LESSONS[15].topic).toBe('linear-algebra');
  });

  it('lesson ids are unique and uncovered chapters carry no questions', () => {
    expect(new Set(LESSONS.map((l) => l.id)).size).toBe(LESSONS.length);
    expect(
      LESSONS.filter((lesson) => lesson.questions.length === 0).map((lesson) => lesson.chapter),
    ).toEqual([5, 12]);
  });

  it('lessons expose stable semantic slugs while chapter metadata preserves order', () => {
    expect(LESSONS.map((lesson) => lesson.slug)).toEqual([
      'vectors',
      'linear-combinations-span-and-basis',
      'linear-transformations-and-matrices',
      'matrix-multiplication-as-composition',
      'three-dimensional-linear-transformations',
      'determinant',
      'inverse-matrices-column-space-and-null-space',
      'nonsquare-matrices',
      'dot-products-and-duality',
      'cross-products',
      'cross-products-in-3d',
      'cramers-rule',
      'change-of-basis',
      'eigenvectors-and-eigenvalues',
      'computing-eigenvalues',
      'abstract-vector-spaces',
    ]);
    expect(LESSONS.map((lesson) => lesson.chapter)).toEqual([
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16,
    ]);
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
    expect(LESSONS[0].questions.map((q) => q.id)).toEqual([
      'linear-algebra/lesson-1/matching',
      'linear-algebra/lesson-1/drag-vector',
      'linear-algebra/lesson-1/vector-addition',
      'linear-algebra/lesson-1/add-vectors',
      'linear-algebra/lesson-1/scaled-vector',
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
    expect(LESSONS[5].questions).toHaveLength(7);
    expect(LESSONS[5].questions.map((q) => q.type)).toEqual([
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
    expect(LESSONS[6].questions).toHaveLength(7);
    expect(LESSONS[6].questions.map((q) => q.type)).toEqual([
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
    expect(LESSONS[7].questions).toHaveLength(4);
    expect(LESSONS[7].questions.map((q) => q.type)).toEqual([
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
      'multiple-choice',
    ]);
  });

  it('lesson-9 wraps the five questions in source order', () => {
    expect(LESSONS[8].questions).toHaveLength(5);
    expect(LESSONS[8].questions.map((q) => q.type)).toEqual([
      'interactive',
      'interactive',
      'multiple-choice',
      'interactive',
      'multiple-choice',
    ]);
  });

  it('groups ordered lessons by topic while preserving first appearance', () => {
    const groups = groupLessonsByTopic(
      [
        { id: 'a', slug: 'a', title: 'A', topic: 'linear-algebra', questions: [] },
        { id: 'b', slug: 'b', title: 'B', questions: [] },
        { id: 'c', slug: 'c', title: 'C', topic: 'calculus', questions: [] },
        { id: 'd', slug: 'd', title: 'D', topic: 'linear-algebra', questions: [] },
        { id: 'e', slug: 'e', title: 'E', topic: 'geometry', questions: [] },
        { id: 'f', slug: 'f', title: 'F', questions: [] },
      ],
      { 'linear-algebra': 'Linear Algebra', calculus: 'Calculus' },
    );

    expect(groups.map(({ topic, title }) => ({ topic, title }))).toEqual([
      { topic: 'linear-algebra', title: 'Linear Algebra' },
      { topic: undefined, title: undefined },
      { topic: 'calculus', title: 'Calculus' },
      { topic: 'geometry', title: 'geometry' },
    ]);
    expect(groups[0].lessons.map((lesson) => lesson.id)).toEqual(['a', 'd']);
    expect(groups[1].lessons.map((lesson) => lesson.id)).toEqual(['b', 'f']);
  });
});
