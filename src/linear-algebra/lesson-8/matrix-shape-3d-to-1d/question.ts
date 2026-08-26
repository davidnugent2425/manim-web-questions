import { defineQuestion } from '@/lib/question';

const options = [
  { text: '$3 \\times 3$', isCorrect: false },
  { text: '$1 \\times 3$', isCorrect: true },
  { text: '$3 \\times 1$', isCorrect: false },
] as const;

export const matrixShape3dTo1d = defineQuestion({
  type: 'multiple-choice',
  id: 'linear-algebra/lesson-8/matrix-shape-3d-to-1d',
  title: 'The shape of a 3D to 1D transformation',
  prompt:
    'A transformation converts a 3D space into a 1D space. What shape is the transformation matrix?',
  explanation: {
    kind: 'text',
    text: [
      'For a transformation from 3D to 1D, we need a matrix with:',
      ['- 1 row (to produce 1D output)', '- 3 columns (to accept 3D input)'].join('\n'),
      'This gives us a 1x3 matrix.',
    ].join('\n\n'),
  },
  options,
});
