// Model test for the type-discriminated QuestionDefinition and the lesson-1 questions.
//
// Seam: the discriminated `QuestionDefinition` union in src/lib/question.ts (counted
// via typecheck) and the catalog in src/catalog.ts. Every content expectation below is
// an independent known-good literal transcribed from the source question data — never
// re-derived from the module under test.
import { describe, expect, it } from 'vitest';
import { LESSONS } from '../src/catalog';
import { renderMarkdown } from '../src/lib/md';
import type {
  InteractiveQuestion,
  MatchingQuestion,
  MultipleChoiceQuestion,
} from '../src/lib/question';

const questions = LESSONS[0].questions;
const questionById = (id: string) => {
  const question = questions.find((candidate) => candidate.id === id);
  if (!question) throw new Error(`Missing question: ${id}`);
  return question;
};

describe('interactive questions', () => {
  it('narrows drag-vector to an interactive with a mount and prose content', () => {
    const q = questionById('linear-algebra/lesson-1/drag-vector') as InteractiveQuestion;
    expect(q.id).toBe('linear-algebra/lesson-1/drag-vector');
    expect(q.type).toBe('interactive');
    expect(typeof q.mount).toBe('function');
    // The prompt is now content data (markdown), sourced from the original question.
    // It carries no header formatting like `###` — that is the shell's styling concern.
    expect(q.prompt).toBe('Drag the vector into the correct position to match its label');
  });

  it('narrows add-vectors to an interactive with prose content', () => {
    const q = questionById('linear-algebra/lesson-1/add-vectors') as InteractiveQuestion;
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
    const q = questionById('linear-algebra/lesson-1/scaled-vector') as InteractiveQuestion;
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

describe('matching question (lesson-1 characters)', () => {
  it('is a discriminated matching question with three correct pairs as data', () => {
    const q = questionById('linear-algebra/lesson-1/matching') as MatchingQuestion;
    expect(q.type).toBe('matching');
    expect(q.id).toBe('linear-algebra/lesson-1/matching');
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

describe('multiple-choice question (lesson-1 vector addition)', () => {
  it('is a discriminated multiple-choice question whose options carry isCorrect', () => {
    const q = questionById('linear-algebra/lesson-1/vector-addition') as MultipleChoiceQuestion;
    expect(q.type).toBe('multiple-choice');
    expect(q.id).toBe('linear-algebra/lesson-1/vector-addition');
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

describe('lesson-6 figure question', () => {
  it('carries the scaled-area figure and source answer data', () => {
    const q = LESSONS[5].questions[2] as MultipleChoiceQuestion;
    expect(q.id).toBe('linear-algebra/lesson-6/scaled-area');
    expect(q.title).toBe('Area after a transformation');
    expect(q.figure).toMatchObject({
      kind: 'image',
      alt: 'A parallelogram spanned by the unit vertical vector and a vector with vertical component y',
    });
    expect(q.options[0]).toEqual({ text: '$3x$', isCorrect: true });
    expect(q.options[1]).toEqual({ text: '$-3x$', isCorrect: false });
  });
});

describe('lesson-6 parallelogram interactive', () => {
  it('carries the corrected construction explanation as one list block', () => {
    const q = LESSONS[5].questions[0] as InteractiveQuestion;
    expect(q.id).toBe('linear-algebra/lesson-6/parallelogram-area');
    expect(q.title).toBe('A parallelogram with area y');
    expect(q.prompt).toBe(
      'Drag the corners of the polygon to make a parallelogram which has area equal to $y$',
    );
    expect(q.explanation?.kind).toBe('text');
    if (q.explanation?.kind !== 'text') return;
    const html = renderMarkdown(q.explanation.text);
    expect(html.match(/<ul>/g)).toHaveLength(1);
    expect(html.match(/<li>/g)).toHaveLength(4);
    expect(q.explanation.text).toContain('bottom movable corner');
    expect(q.explanation.text).toContain('\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}');
  });
});

describe('lesson-7 matching question', () => {
  it('carries rank-to-column-space pairs as data', () => {
    const q = LESSONS[6].questions[4] as MatchingQuestion;
    expect(q.id).toBe('linear-algebra/lesson-7/rank-and-column-space');
    expect(q.matchPairs).toEqual([
      { left: '$\\text{rank}(A) = 0$', right: 'Dot' },
      { left: '$\\text{rank}(B) = 1$', right: 'Line' },
      { left: '$\\text{rank}(C) = 2$', right: 'Plane' },
    ]);
  });
});

describe('lesson-7 list explanation', () => {
  it('keeps the system-equation steps in one ordered list', () => {
    const explanation = LESSONS[6].questions[0].explanation;
    expect(explanation?.kind).toBe('text');
    if (explanation?.kind !== 'text') return;
    const html = renderMarkdown(explanation.text);
    expect(html.match(/<ol>/g)).toHaveLength(1);
    expect(html.match(/<li>/g)).toHaveLength(3);
  });
});

describe('lesson-9 content', () => {
  it('carries the dot-product matrix equivalent and video explanation', () => {
    const q = LESSONS[8].questions[4] as MultipleChoiceQuestion;
    expect(q.id).toBe('linear-algebra/lesson-9/dot-product-as-matrix-product');
    expect(q.options[0]).toEqual({
      text: '$\\begin{bmatrix} 2 \\\\ 3 \\end{bmatrix} \\cdot \\begin{bmatrix} 5 \\\\ 4 \\end{bmatrix}$',
      isCorrect: true,
    });
    expect(q.explanation).toEqual({
      kind: 'video',
      videoUrl: 'https://www.youtube.com/embed/LyGKycYT2v0?start=709&end=727',
      label: 'The video will begin at the section relevant to the answer:',
    });
  });
});
