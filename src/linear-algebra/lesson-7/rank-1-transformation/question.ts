import { createBasisTransformScene } from '@/lib/basis-transform-scene';
import { rank, type Matrix2 } from '@/lib/matrix2';
import { defineQuestion } from '@/lib/question';

const TARGET: Matrix2 = [
  [1, 2],
  [1, 2],
];

const createRankOneTransformation = createBasisTransformScene({
  question: 'rank-1-transformation',
  target: TARGET,
  accept: (m) => rank(m, 1e-6) === 1,
  wrongFeedback: [
    'Not quite.',
    'The green arrows show one rank-1 answer: î and ĵ on the same line, so the whole plane lands on it.',
  ],
});

export const rankOneTransformation = defineQuestion({
  type: 'interactive',
  id: 'linear-algebra/lesson-7/rank-1-transformation',
  title: 'Build a rank-1 transformation',
  prompt:
    'Move the $\\hat{\\imath}$ and $\\hat{\\jmath}$ vectors to make a transformation on the grid which has a rank of $1$',
  explanation: {
    kind: 'text',
    text: [
      'A transformation with rank 1 maps the 2D space onto a line.',
      'To achieve this, move the $\\hat{\\imath}$ and $\\hat{\\jmath}$ vectors so they point in the same or opposite directions.',
      'This ensures that the transformation collapses the 2D space onto a single line, which is characteristic of a rank 1 transformation in 2D.',
    ].join('\n\n'),
  },
  mount: createRankOneTransformation,
});
