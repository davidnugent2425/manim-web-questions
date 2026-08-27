import { describe, expect, it } from 'vitest';
import {
  LESSONS as packageLessons,
  type InteractiveQuestion,
} from '../packages/questions/src/index';
import { LESSONS } from '../src/catalog';
import { nonsquareMatrices } from '../src/linear-algebra/lessons/nonsquare-matrices';

describe('public lesson modules', () => {
  it('exports nonsquare matrices under its semantic name without duplicating the catalogue', () => {
    expect(nonsquareMatrices).toBe(LESSONS[7]);
    expect(nonsquareMatrices.slug).toBe('nonsquare-matrices');
    expect(nonsquareMatrices.chapter).toBe(8);
    expect(nonsquareMatrices.questions).toHaveLength(4);
  });

  it('exposes the ordered catalogue and public question contracts from the package root', () => {
    expect(packageLessons).toBe(LESSONS);
    expect(packageLessons.some((lesson) => lesson.questions.some(isInteractive))).toBe(true);
  });
});

const isInteractive = (question: { readonly type: string }): question is InteractiveQuestion =>
  question.type === 'interactive';
