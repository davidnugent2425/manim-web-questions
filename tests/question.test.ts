// Model test for the type-discriminated QuestionDefinition and the chapter-1 catalog.
//
// Seam: the discriminated `QuestionDefinition` union in src/lib/question.ts (counted
// via typecheck) and the catalog in src/catalog.ts. Every content expectation below is
// an independent known-good literal transcribed from the source question data — never
// re-derived from the module under test.
import { describe, expect, it } from 'vitest';
import { CATALOG } from '../src/catalog';
import type {
  InteractiveQuestion,
  MatchingQuestion,
  MultipleChoiceQuestion,
} from '../src/lib/question';

describe('catalog shape', () => {
  it('contains the five chapter-1 questions', () => {
    expect(CATALOG).toHaveLength(5);
    expect(CATALOG.map((q) => q.type)).toEqual([
      'interactive',
      'interactive',
      'matching',
      'multiple-choice',
      'interactive',
    ]);
  });

  it('keeps drag-vector first (the default page and the backward-compat default)', () => {
    expect(CATALOG[0].id).toBe('linear-algebra/chapter-1/drag-vector');
  });
});

describe('interactive questions', () => {
  it('narrows drag-vector to an interactive with a mount and prose content', () => {
    const q = CATALOG[0] as InteractiveQuestion;
    expect(q.id).toBe('linear-algebra/chapter-1/drag-vector');
    expect(q.type).toBe('interactive');
    expect(typeof q.mount).toBe('function');
    // The prompt is now content data (markdown), sourced from the original question.
    // It carries no header formatting like `###` — that is the shell's styling concern.
    expect(q.prompt).toBe('Drag the vector into the correct position to match its label');
  });

  it('narrows add-vectors to an interactive with prose content', () => {
    const q = CATALOG[1] as InteractiveQuestion;
    expect(q.type).toBe('interactive');
    expect(q.prompt).toBe('Drag the blue sum vector to the correct position');
    expect(typeof q.mount).toBe('function');
    // The explanation is a typed video (not an embedded <iframe>): the shell embeds it.
    expect(q.explanation).toEqual({
      kind: 'video',
      videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?start=287&end=311',
      label: 'The video will begin at the section relevant to the answer:',
    });
  });

  it('narrows scaled-vector to an interactive with prose content', () => {
    const q = CATALOG[4] as InteractiveQuestion;
    expect(q.type).toBe('interactive');
    // The prompt carries the -2.5·v maths as data text, with no `###` header marker.
    expect(q.prompt).toBe('Drag the blue vector $-2.5 \\vec{v}$ into the correct position');
    expect(typeof q.mount).toBe('function');
    expect(q.explanation).toMatchObject({
      kind: 'video',
      videoUrl: expect.stringContaining('youtube.com/embed'),
    });
  });
});

describe('matching question (chapter-1 characters)', () => {
  it('is a discriminated matching question with three correct pairs as data', () => {
    const q = CATALOG[2] as MatchingQuestion;
    expect(q.type).toBe('matching');
    expect(q.id).toBe('linear-algebra/chapter-1/matching');
    expect(q.matchPairs).toHaveLength(3);
    // `matchPairs` IS the correct pairing (left -> right), read from data.
    expect(q.matchPairs[0]).toEqual({
      left: 'Physics student',
      right: 'Arrows in space, defined by length and direction',
    });
    expect(q.matchPairs[1]).toEqual({
      left: 'Computer science student',
      right: 'Ordered lists of numbers',
    });
    expect(q.matchPairs[2]).toEqual({
      left: 'Mathematician',
      right: 'Anything that is apt for vector addition and multiplication',
    });
    expect(q.prompt).toContain('three hypothetical characters');
  });
});

describe('multiple-choice question (chapter-1 vector addition)', () => {
  it('is a discriminated multiple-choice question whose options carry isCorrect', () => {
    const q = CATALOG[3] as MultipleChoiceQuestion;
    expect(q.type).toBe('multiple-choice');
    expect(q.id).toBe('linear-algebra/chapter-1/vector-addition');
    // The prompt mixes prose with LaTeX maths (vec + bmatrix) as data.
    expect(q.prompt).toContain('\\vec{a} = \\begin{bmatrix} 2 \\\\ 3 \\end{bmatrix}');

    expect(q.options).toHaveLength(2);
    // The correct answer (from source data) is the sum [6; 2]; the other is a distractor.
    expect(q.options.find((o) => o.isCorrect)?.text).toBe(
      '$\\begin{bmatrix} 6 \\\\ 2 \\end{bmatrix}$',
    );
    const wrong = q.options.filter((o) => !o.isCorrect);
    expect(wrong).toHaveLength(1);
    expect(wrong[0].text).toBe('$\\begin{bmatrix} 7 \\\\ 1 \\end{bmatrix}$');
    // The explanation is a typed video the shell embeds (no raw-HTML iframe in data).
    expect(q.explanation).toEqual({
      kind: 'video',
      videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?start=363&end=415',
      label: 'The video will begin at the section relevant to the answer:',
    });
  });
});
