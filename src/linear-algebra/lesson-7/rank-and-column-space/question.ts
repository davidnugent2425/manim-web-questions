import { defineQuestion } from '@/lib/question';

const matchPairs = [
  { left: '$\\text{rank}(A) = 0$', right: 'Dot' },
  { left: '$\\text{rank}(B) = 1$', right: 'Line' },
  { left: '$\\text{rank}(C) = 2$', right: 'Plane' },
] as const;

export const rankAndColumnSpace = defineQuestion({
  type: 'matching',
  id: 'linear-algebra/lesson-7/rank-and-column-space',
  title: 'Rank and column space',
  prompt:
    'Use the rank of the transformations shown to match them with what their column space looks like',
  explanation: {
    kind: 'text',
    text: [
      'The rank of a transformation determines the dimension of its column space:',
      'Rank 2: The column space is the entire 2D plane.',
      'Rank 1: The column space is a line through the origin.',
      'Rank 0: The column space is just the origin point (a dot).',
    ].join('\n\n'),
  },
  matchPairs,
});
