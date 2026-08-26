import { defineQuestion } from '@/lib/question';

const matchPairs = [
  { left: '$\\det(A) \\neq 0$', right: '$1$' },
  { left: '$\\det(A) = 0$', right: '$\\infty$' },
] as const;

export const determinantAndNullSpace = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-7/determinant-and-null-space',
  title: 'Determinant and null space',
  prompt:
    'Match the determinant of a transformation $A$ with the number of vectors in its null space',
  explanation: {
    kind: 'text',
    text: [
      'When $\\det(A) \\neq 0$, the transformation is invertible. Its null space contains only the zero vector.',
      'When $\\det(A) = 0$, the transformation is not invertible. Its null space contains infinitely many vectors.',
    ].join('\n\n'),
  },
  matchPairs,
});
